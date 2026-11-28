import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import type { DeliveryLocationPickerProps } from '@/ui/checkout/DeliveryLocationPicker';
import { api, unwrap } from '@/features/api/client';
import { fromGeocode, fromPlace, loadGoogleMaps, MAPS_MAP_ID, readLatLng, type GMap, type GMarker, type GOverlay, type GSuggestion, type LatLngLiteral, type MapsLibs, type ResolvedAddress } from '@/features/maps/googleMaps';
import { areaProblem, type DeliveryArea } from './deliveryArea';

export type LocationSource = 'gps' | 'search' | 'pin';
/** The exact point the customer chose. THIS is the delivery location; the address text only describes it. */
export type PickedLocation = LatLngLiteral & { source: LocationSource; formattedAddress?: string; placeId?: string };

type PlacePrediction = NonNullable<GSuggestion['placePrediction']>;

const INDIA_CENTER: LatLngLiteral = { lat: 20.5937, lng: 78.9629 };
const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

function geoMessage(code: number): string {
  if (typeof window !== 'undefined' && !window.isSecureContext) return 'Your location only works on a secure (https) page. Search for your address instead.';
  if (code === 1) return 'Location access is blocked. Allow it in your browser settings, or search for your address.';
  if (code === 3) return 'Finding your location took too long. Try again, or search for your address.';
  return 'Could not find your location. Search for your address, or tap the map.';
}

type Options = {
  /** true while "Delivery" is selected. Maps load lazily, only then. */
  enabled: boolean;
  /** Called with Google's address for a new point. The caller decides what to prefill. */
  onResolved: (a: ResolvedAddress) => void;
};

export function useDeliveryLocation({ enabled, onResolved }: Options) {
  const [libs, setLibs] = useState<MapsLibs>();
  const [mapsError, setMapsError] = useState<string>();
  const [area, setArea] = useState<DeliveryArea>();
  const [location, setLocation] = useState<PickedLocation>();
  const [accuracy, setAccuracy] = useState<number>();
  const [isLocating, setLocating] = useState(false);
  const [isResolving, setResolving] = useState(false);
  const [geoError, setGeoError] = useState<string>();
  const [note, setNote] = useState<string>();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<{ id: string; main: string; secondary: string }[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isFocused, setFocused] = useState(false);
  const [isSearching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string>();

  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GMap | null>(null);
  const markerRef = useRef<GMarker | null>(null);
  const overlayRef = useRef<GOverlay | null>(null);
  const [mapVersion, setMapVersion] = useState(0); // bumps whenever a fresh map is built (pickup <-> delivery remounts the div)

  const predictions = useRef(new Map<string, PlacePrediction>());
  const tokenRef = useRef<unknown>(undefined);
  const skipSearch = useRef(false);
  const searchSeq = useRef(0);
  const resolveSeq = useRef(0);

  const libsRef = useRef<MapsLibs | undefined>(undefined);
  libsRef.current = libs;
  const locationRef = useRef<PickedLocation | undefined>(undefined);
  locationRef.current = location;
  const onResolvedRef = useRef(onResolved);
  onResolvedRef.current = onResolved;

  // ---- load Maps (lazily) and the delivery area ----
  useEffect(() => {
    if (!enabled || libs) return;
    let cancelled = false;
    loadGoogleMaps().then((l) => !cancelled && (setLibs(l), setMapsError(undefined))).catch((e: Error) => !cancelled && setMapsError(e.message));
    return () => { cancelled = true; };
  }, [enabled, libs]);

  useEffect(() => {
    if (!enabled || area) return;
    let cancelled = false;
    unwrap(api.GET('/api/delivery/area')).then((a) => !cancelled && setArea(a)).catch(() => {}); // the server re-checks on order, so a failed fetch only loses the early warning
    return () => { cancelled = true; };
  }, [enabled, area]);

  // ---- choose a point (the one entry for GPS, search and dragging) ----
  const choose = useCallback(async (raw: LatLngLiteral, source: LocationSource, known?: ResolvedAddress) => {
    const p = { lat: round6(raw.lat), lng: round6(raw.lng) };
    const id = ++resolveSeq.current;
    setLocation({ ...p, source, ...(known ? { formattedAddress: known.formattedAddress, ...(known.placeId ? { placeId: known.placeId } : {}) } : {}) });
    setNote(undefined);
    if (known) {
      onResolvedRef.current(known);
      return;
    }
    const l = libsRef.current;
    if (!l) return;
    setResolving(true);
    try {
      const { results } = await new l.Geocoder().geocode({ location: p });
      if (id !== resolveSeq.current) return; // the pin moved again while we were asking
      const r = results[0];
      if (!r) {
        setNote('We could not name this spot. Type the address below; your pin is still saved.');
        return;
      }
      const a = fromGeocode(r);
      setLocation((cur) => (cur && cur.lat === p.lat && cur.lng === p.lng ? { ...cur, formattedAddress: a.formattedAddress } : cur));
      onResolvedRef.current(a);
    } catch {
      if (id === resolveSeq.current) setNote('Could not look up the address for this spot. Type it below; your pin is still saved.');
    } finally {
      if (id === resolveSeq.current) setResolving(false);
    }
  }, []);
  const chooseRef = useRef(choose);
  chooseRef.current = choose;

  // ---- the map ----
  useEffect(() => {
    const el = mapEl.current;
    if (!enabled || !libs || !el) return;
    const start = locationRef.current ?? area?.center ?? INDIA_CENTER;
    const map = new libs.Map(el, {
      center: start,
      zoom: locationRef.current ? 17 : area?.center ? 13 : 5,
      mapId: MAPS_MAP_ID,
      disableDefaultUI: true,
      zoomControl: true,
      gestureHandling: 'greedy',
      clickableIcons: false,
    });
    mapRef.current = map;

    if (area?.isRestricted && area.center) {
      const style = { map, clickable: false, strokeColor: '#F26B1D', strokeOpacity: 0.9, strokeWeight: 2, fillColor: '#F26B1D', fillOpacity: 0.07 };
      const poly = area.polygon && area.polygon.length >= 3 ? area.polygon : undefined;
      const overlay = poly ? new libs.Polygon({ ...style, paths: poly }) : new libs.Circle({ ...style, center: area.center, radius: area.radiusMeters });
      overlayRef.current = overlay;
      if (!locationRef.current) {
        if (poly) {
          const b = new libs.LatLngBounds();
          poly.forEach((q) => b.extend(q));
          map.fitBounds(b, 24);
        } else {
          const b = overlay.getBounds?.();
          if (b) map.fitBounds(b, 24);
        }
      }
    }

    map.addListener('click', (e) => {
      if (e.latLng) void chooseRef.current({ lat: e.latLng.lat(), lng: e.latLng.lng() }, 'pin');
    });
    setMapVersion((v) => v + 1);

    return () => {
      libs.clearListeners(map);
      if (markerRef.current) {
        libs.clearListeners(markerRef.current);
        markerRef.current.map = null;
      }
      overlayRef.current?.setMap(null);
      mapRef.current = markerRef.current = overlayRef.current = null;
    };
  }, [enabled, libs, area]);

  // keep the draggable marker on the chosen point
  useEffect(() => {
    const map = mapRef.current;
    const l = libsRef.current;
    if (!map || !l || !location) return;
    let m = markerRef.current;
    if (!m) {
      m = new l.AdvancedMarkerElement({ map, position: location, gmpDraggable: true, title: 'Delivery location. Drag to adjust.' });
      m.addListener('dragend', () => {
        const p = readLatLng(m?.position);
        if (p) void chooseRef.current(p, 'pin');
      });
      markerRef.current = m;
    } else {
      m.position = { lat: location.lat, lng: location.lng };
    }
    if (location.source !== 'pin') {
      map.setCenter({ lat: location.lat, lng: location.lng });
      map.setZoom(17);
    }
  }, [location, mapVersion]);

  // ---- current location ----
  const locate = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeoError('This browser cannot share your location. Search for your address instead.');
      return;
    }
    setLocating(true);
    setGeoError(undefined);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setAccuracy(pos.coords.accuracy);
        void chooseRef.current({ lat: pos.coords.latitude, lng: pos.coords.longitude }, 'gps');
      },
      (err) => {
        setLocating(false);
        setGeoError(geoMessage(err.code));
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 0 },
    );
  }, []);

  // ---- address search (Places Autocomplete) ----
  useEffect(() => {
    if (!libs) return;
    if (skipSearch.current) {
      skipSearch.current = false;
      return;
    }
    const q = query.trim();
    const id = ++searchSeq.current;
    if (q.length < 3) {
      setSuggestions([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        tokenRef.current ??= new libs.AutocompleteSessionToken();
        const { suggestions: found } = await libs.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: q,
          sessionToken: tokenRef.current,
          includedRegionCodes: ['in'],
          ...(area?.center ? { locationBias: { center: area.center, radius: Math.min(50_000, (area.radiusMeters ?? 5000) * 2) } } : {}),
        });
        if (id !== searchSeq.current) return;
        predictions.current.clear();
        const list = found.flatMap((s) => (s.placePrediction ? [s.placePrediction] : [])).slice(0, 6);
        list.forEach((p) => predictions.current.set(p.placeId, p));
        setSuggestions(list.map((p) => ({ id: p.placeId, main: (p.mainText ?? p.text).toString(), secondary: p.secondaryText?.toString() ?? '' })));
        setActiveIndex(-1);
        setSearchError(undefined);
      } catch {
        if (id === searchSeq.current) setSearchError('Address search is not available right now. Use your location or tap the map instead.');
      } finally {
        if (id === searchSeq.current) setSearching(false);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [query, libs, area]);

  const pick = useCallback(
    async (id: string) => {
      const prediction = predictions.current.get(id);
      if (!prediction) return;
      const label = suggestions.find((s) => s.id === id);
      setSuggestions([]);
      setSearching(true);
      try {
        const place = prediction.toPlace();
        await place.fetchFields({ fields: ['location', 'formattedAddress', 'addressComponents'] });
        const at = readLatLng(place.location);
        if (!at) throw new Error('no location');
        skipSearch.current = true;
        setQuery(label ? [label.main, label.secondary].filter(Boolean).join(', ') : '');
        tokenRef.current = undefined; // a session ends once a place is chosen
        setSearchError(undefined);
        await chooseRef.current(at, 'search', fromPlace(place));
      } catch {
        setSearchError('Could not open that place. Try another result, or tap the map.');
      } finally {
        setSearching(false);
      }
    },
    [suggestions],
  );

  const isOpen = isFocused && suggestions.length > 0;
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp' && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter' && isOpen) {
      e.preventDefault(); // never submit the page while choosing a result
      const s = suggestions[activeIndex >= 0 ? activeIndex : 0];
      if (s) void pick(s.id);
    } else if (e.key === 'Escape') {
      setSuggestions([]);
    }
  };

  const areaError = location ? areaProblem(location, area) : undefined;
  const approx = accuracy !== undefined && accuracy > 100 && location?.source === 'gps' ? `Your device located you to within about ${Math.round(accuracy)} m. Drag the pin onto your door to be exact.` : undefined;

  const picker = (isDisabled: boolean): Omit<DeliveryLocationPickerProps, 'errorMessage'> => ({
    mapRef: mapEl as RefObject<HTMLDivElement | null>,
    mapsError,
    isDisabled,
    search: {
      value: query,
      onChange: (v) => { skipSearch.current = false; setQuery(v); setSearchError(undefined); },
      onKeyDown,
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
      suggestions,
      activeIndex,
      isOpen,
      isLoading: isSearching,
      error: searchError,
      onPick: (id) => void pick(id),
    },
    locate: { onClick: locate, isLoading: isLocating, error: geoError },
    selected: location
      ? {
          addressText: location.formattedAddress,
          coordsText: `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`,
          sourceText: location.source === 'gps' ? 'from your device' : location.source === 'search' ? 'from your search' : 'set on the map',
          isResolving,
          note: note ?? approx,
        }
      : undefined,
    areaError,
    areaNote: area?.isRestricted && !area.polygon && area.radiusMeters ? `We deliver within ${(area.radiusMeters / 1000).toFixed(1)} km of the shop (orange area).` : area?.isRestricted ? 'We deliver inside the orange area.' : undefined,
  });

  return { location, areaError, isResolving, picker };
}

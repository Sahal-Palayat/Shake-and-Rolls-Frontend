/**
 * Loads the Google Maps JS API once and hands back the few libraries checkout needs.
 *
 * Needs, in the Google Cloud project behind the key: Maps JavaScript API, Places API (New), Geocoding API,
 * and (rider map road route) Routes API.
 * Types are declared here (only what we touch) so the project needs no extra @types package.
 */

export const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
/** Advanced markers need a Map ID. "DEMO_MAP_ID" works for development; create a real one for production. */
export const MAPS_MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID';

export type LatLngLiteral = { lat: number; lng: number };
type LatLngLike = LatLngLiteral | { lat(): number; lng(): number };

export type GMapEvent = { latLng?: { lat(): number; lng(): number } | null };
export type GListener = { remove(): void };

export interface GMap {
  setCenter(c: LatLngLiteral): void;
  setZoom(z: number): void;
  panTo(c: LatLngLiteral): void;
  fitBounds(b: unknown, padding?: number): void;
  addListener(name: 'click' | 'dragstart', cb: (e: GMapEvent) => void): GListener;
}
export interface GMarker {
  position: LatLngLike | null | undefined;
  map: GMap | null;
  gmpDraggable: boolean;
  addListener(name: 'dragend', cb: () => void): GListener;
}
export interface GOverlay {
  setMap(m: GMap | null): void;
  getBounds?(): unknown;
}
export interface GPolyline {
  setMap(m: GMap | null): void;
  setPath(p: LatLngLiteral[]): void;
  setOptions(o: Record<string, unknown>): void;
}
export interface GCircle extends GOverlay {
  setCenter(c: LatLngLiteral): void;
  setRadius(r: number): void;
}
export type GRoute = { path?: LatLngLike[]; distanceMeters?: number; durationMillis?: number };
export interface GSuggestion {
  placePrediction: {
    placeId: string;
    mainText?: { toString(): string };
    secondaryText?: { toString(): string };
    text: { toString(): string };
    toPlace(): GPlace;
  } | null;
}
export interface GAddressComponent { longText: string | null; shortText: string | null; types: string[] }
export interface GPlace {
  id?: string;
  location?: { lat(): number; lng(): number } | null;
  formattedAddress?: string | null;
  addressComponents?: GAddressComponent[] | null;
  fetchFields(o: { fields: string[] }): Promise<unknown>;
}
export interface GGeocodeResult {
  formatted_address: string;
  place_id?: string;
  address_components: { long_name: string; short_name: string; types: string[] }[];
}

export type MapsLibs = {
  Map: new (el: HTMLElement, o: Record<string, unknown>) => GMap;
  AdvancedMarkerElement: new (o: { map?: GMap; position: LatLngLiteral; gmpDraggable?: boolean; title?: string; content?: HTMLElement; zIndex?: number }) => GMarker;
  Circle: new (o: Record<string, unknown>) => GCircle;
  Polyline: new (o: Record<string, unknown>) => GPolyline;
  /** Routes library. Undefined when this Maps build does not offer it: callers fall back to a straight line. */
  Route?: { computeRoutes(r: Record<string, unknown>): Promise<{ routes?: GRoute[] }> };
  Polygon: new (o: Record<string, unknown>) => GOverlay;
  LatLngBounds: new () => { extend(p: LatLngLiteral): void };
  Geocoder: new () => { geocode(r: { location: LatLngLiteral }): Promise<{ results: GGeocodeResult[] }> };
  AutocompleteSuggestion: { fetchAutocompleteSuggestions(r: Record<string, unknown>): Promise<{ suggestions: GSuggestion[] }> };
  AutocompleteSessionToken: new () => unknown;
  clearListeners(target: unknown): void;
};

type GoogleNs = {
  maps: {
    importLibrary(name: string): Promise<Record<string, unknown>>;
    event: { clearInstanceListeners(t: unknown): void };
  };
};

declare global {
  interface Window {
    google?: GoogleNs;
    __gmapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}

export const readLatLng = (p: LatLngLike | null | undefined): LatLngLiteral | undefined => {
  if (!p) return undefined;
  const lat = typeof p.lat === 'function' ? p.lat() : p.lat;
  const lng = typeof p.lng === 'function' ? p.lng() : p.lng;
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined;
};

let libsPromise: Promise<MapsLibs> | undefined;

function injectScript(): Promise<GoogleNs> {
  return new Promise((resolve, reject) => {
    if (window.google?.maps?.importLibrary) return resolve(window.google);
    window.__gmapsReady = () => (window.google ? resolve(window.google) : reject(new Error('Google Maps did not initialise')));
    // Bad / restricted key: Google calls this instead of failing the script load.
    window.gm_authFailure = () => reject(new Error('Google Maps rejected the API key. Check the key, its allowed websites and that billing is on.'));
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(MAPS_API_KEY)}&v=weekly&loading=async&language=en&region=IN&callback=__gmapsReady`;
    s.onerror = () => reject(new Error('Could not load Google Maps. Check your connection.'));
    document.head.appendChild(s);
  });
}

export function loadGoogleMaps(): Promise<MapsLibs> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Maps only load in the browser'));
  if (!MAPS_API_KEY) return Promise.reject(new Error('Maps are not set up yet (missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY).'));
  libsPromise ??= injectScript()
    .then(async (g) => {
      const [maps, marker, places, geocoding, routes] = await Promise.all([
        g.maps.importLibrary('maps'),
        g.maps.importLibrary('marker'),
        g.maps.importLibrary('places'),
        g.maps.importLibrary('geocoding'),
        g.maps.importLibrary('routes').catch(() => undefined), // optional: only the rider map draws roads
      ]);
      return {
        Map: maps.Map,
        Circle: maps.Circle,
        Polygon: maps.Polygon,
        Polyline: maps.Polyline,
        Route: routes?.Route,
        LatLngBounds: (await g.maps.importLibrary('core')).LatLngBounds,
        AdvancedMarkerElement: marker.AdvancedMarkerElement,
        Geocoder: geocoding.Geocoder,
        AutocompleteSuggestion: places.AutocompleteSuggestion,
        AutocompleteSessionToken: places.AutocompleteSessionToken,
        clearListeners: (t: unknown) => g.maps.event.clearInstanceListeners(t),
      } as MapsLibs;
    })
    .catch((e) => {
      libsPromise = undefined; // allow a retry after a failure
      throw e;
    });
  return libsPromise;
}

/** What we keep from a Google address: enough to prefill the form. */
export type ResolvedAddress = { formattedAddress: string; line1: string; area: string; pincode: string; placeId?: string };

type Comp = { types: string[]; text: string };

export function addressFromComponents(formattedAddress: string, comps: Comp[], placeId?: string): ResolvedAddress {
  const pick = (...types: string[]) => {
    for (const t of types) {
      const c = comps.find((x) => x.types.includes(t));
      if (c?.text) return c.text;
    }
    return '';
  };
  const street = [pick('street_number'), pick('route')].filter(Boolean).join(' ');
  const locality = pick('sublocality_level_1', 'sublocality', 'neighborhood', 'locality');
  const line1 = [pick('premise'), street].filter(Boolean).join(', ') || formattedAddress.split(',').slice(0, 2).join(',').trim();
  const pincode = pick('postal_code');
  return { formattedAddress, line1: line1.slice(0, 200), area: locality.slice(0, 100), pincode: /^\d{6}$/.test(pincode) ? pincode : '', ...(placeId ? { placeId } : {}) };
}

export const fromGeocode = (r: GGeocodeResult): ResolvedAddress =>
  addressFromComponents(r.formatted_address, r.address_components.map((c) => ({ types: c.types, text: c.long_name })), r.place_id);

export const fromPlace = (p: GPlace): ResolvedAddress =>
  addressFromComponents(p.formattedAddress ?? '', (p.addressComponents ?? []).map((c) => ({ types: c.types, text: c.longText ?? '' })), p.id);

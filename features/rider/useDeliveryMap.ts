import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { DeliveryMapProps } from '@/ui/rider/DeliveryMap';
import { distanceMeters } from '@/features/checkout/deliveryArea';
import { loadGoogleMaps, MAPS_MAP_ID, readLatLng, type GCircle, type GMap, type GMarker, type GPolyline, type LatLngLiteral, type MapsLibs } from '@/features/maps/googleMaps';
import { estimateStraight, shouldReroute, summaryText, type RouteSummary } from './route';
import { locationText, useRiderLocation } from './useRiderLocation';

type Options = {
  /** The customer's pin. Undefined = no map for this order (pickup, or an order from before pins existed). */
  destination?: LatLngLiteral;
  /** true while the delivery is in progress: show the rider, draw the route. Off for finished orders. */
  isTracking: boolean;
  addressLabel: string;
};

const ROUTE_BLUE = '#1A73E8';

/** The blue "you are here" dot. */
function riderDot(): HTMLElement {
  const d = document.createElement('div');
  d.style.cssText = `width:20px;height:20px;border-radius:50%;background:${ROUTE_BLUE};border:3px solid #fff;box-shadow:0 0 0 2px rgba(26,115,232,.35),0 1px 4px rgba(0,0,0,.45)`;
  return d;
}

/**
 * Embedded delivery map: the customer's pin, the rider's live position and the route between them.
 * Navigation itself is NOT done here: the Navigate button opens Google Maps for turn-by-turn voice guidance.
 */
export function useDeliveryMap({ destination, isTracking, addressLabel }: Options): DeliveryMapProps | undefined {
  const [libs, setLibs] = useState<MapsLibs>();
  const [mapsError, setMapsError] = useState<string>();
  const [summary, setSummary] = useState<RouteSummary>();
  const [mapVersion, setMapVersion] = useState(0);
  const { fix, state, retry } = useRiderLocation(isTracking && !!destination);

  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GMap | null>(null);
  const destMarker = useRef<GMarker | null>(null);
  const riderMarker = useRef<GMarker | null>(null);
  const accuracyRing = useRef<GCircle | null>(null);
  const line = useRef<GPolyline | null>(null);
  const lastRoute = useRef<{ at: LatLngLiteral; time: number } | undefined>(undefined);
  const routeSeq = useRef(0);
  const fitted = useRef(false);

  const destLat = destination?.lat;
  const destLng = destination?.lng;
  const hasDestination = destLat !== undefined && destLng !== undefined;

  // load Maps only when this order has a map
  useEffect(() => {
    if (!hasDestination || libs) return;
    let cancelled = false;
    loadGoogleMaps().then((l) => !cancelled && (setLibs(l), setMapsError(undefined))).catch((e: Error) => !cancelled && setMapsError(e.message));
    return () => { cancelled = true; };
  }, [hasDestination, libs]);

  // build the map + destination pin
  useEffect(() => {
    const el = mapEl.current;
    if (!libs || !el || destLat === undefined || destLng === undefined) return;
    const dest = { lat: destLat, lng: destLng };
    const map = new libs.Map(el, { center: dest, zoom: 16, mapId: MAPS_MAP_ID, disableDefaultUI: true, zoomControl: true, gestureHandling: 'greedy', clickableIcons: false });
    mapRef.current = map;
    destMarker.current = new libs.AdvancedMarkerElement({ map, position: dest, title: `Customer: ${addressLabel}`, zIndex: 2 });
    fitted.current = false;
    lastRoute.current = undefined;
    setMapVersion((v) => v + 1);
    return () => {
      routeSeq.current++; // drop any route still in flight
      libs.clearListeners(map);
      for (const m of [destMarker.current, riderMarker.current]) if (m) m.map = null;
      accuracyRing.current?.setMap(null);
      line.current?.setMap(null);
      mapRef.current = destMarker.current = riderMarker.current = accuracyRing.current = line.current = null;
    };
    // addressLabel only feeds the marker title; rebuilding the map for it would be wasteful
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [libs, destLat, destLng]);

  // a finished delivery shows only the customer's pin: take the rider's dot and the route off the map
  useEffect(() => {
    if (isTracking) return;
    routeSeq.current++;
    if (riderMarker.current) riderMarker.current.map = null;
    riderMarker.current = null;
    accuracyRing.current?.setMap(null);
    accuracyRing.current = null;
    line.current?.setMap(null);
    line.current = null;
    setSummary(undefined);
  }, [isTracking]);

  // the rider's marker + accuracy ring follow the GPS
  useEffect(() => {
    const map = mapRef.current;
    if (!libs || !map || !fix || !isTracking) return;
    const p = { lat: fix.lat, lng: fix.lng };
    if (!riderMarker.current) riderMarker.current = new libs.AdvancedMarkerElement({ map, position: p, title: 'You', content: riderDot(), zIndex: 3 });
    else riderMarker.current.position = p;
    if (!accuracyRing.current) accuracyRing.current = new libs.Circle({ map, center: p, radius: fix.accuracyMeters, clickable: false, strokeOpacity: 0, fillColor: ROUTE_BLUE, fillOpacity: 0.12 });
    else {
      accuracyRing.current.setCenter(p);
      accuracyRing.current.setRadius(fix.accuracyMeters);
    }
  }, [libs, fix, isTracking, mapVersion]);

  const fitBoth = useCallback(() => {
    const map = mapRef.current;
    const l = libs;
    if (!map || !l || destLat === undefined || destLng === undefined) return;
    if (!fix) {
      map.setCenter({ lat: destLat, lng: destLng });
      map.setZoom(16);
      return;
    }
    const b = new l.LatLngBounds();
    b.extend({ lat: destLat, lng: destLng });
    b.extend({ lat: fix.lat, lng: fix.lng });
    map.fitBounds(b, 56);
  }, [libs, fix, destLat, destLng]);

  // show both points once, the first time the rider's position is known (after that the rider's own pan/zoom is respected)
  useEffect(() => {
    if (fix && mapRef.current && !fitted.current) {
      fitted.current = true;
      fitBoth();
    }
  }, [fix, fitBoth, mapVersion]);

  // route: rider -> customer. Re-asked only after real movement (see shouldReroute).
  useEffect(() => {
    const map = mapRef.current;
    if (!libs || !map || !fix || !isTracking || destLat === undefined || destLng === undefined) return;
    const from = { lat: fix.lat, lng: fix.lng };
    const to = { lat: destLat, lng: destLng };
    const now = Date.now();
    if (!shouldReroute(lastRoute.current, from, now)) {
      // no new route, but keep the "x km left" figure honest as the rider moves
      setSummary((s) => (s && s.kind === 'straight' ? estimateStraight(from, to) : s));
      return;
    }
    lastRoute.current = { at: from, time: now };
    const id = ++routeSeq.current;

    const draw = (path: LatLngLiteral[], kind: RouteSummary['kind']) => {
      if (!line.current) line.current = new libs.Polyline({ map, path, geodesic: kind === 'straight', strokeColor: ROUTE_BLUE, strokeWeight: 5 });
      line.current.setPath(path);
      line.current.setOptions(
        kind === 'road'
          ? { strokeOpacity: 0.9, icons: [] }
          : { strokeOpacity: 0, icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.9, strokeColor: ROUTE_BLUE, scale: 3 }, offset: '0', repeat: '14px' }] },
      );
    };
    const straight = () => {
      if (id !== routeSeq.current) return;
      draw([from, to], 'straight');
      setSummary(estimateStraight(from, to));
    };

    if (!libs.Route) return straight();
    libs.Route.computeRoutes({ origin: from, destination: to, travelMode: 'DRIVING', fields: ['path', 'distanceMeters', 'durationMillis'] })
      .then(({ routes }) => {
        if (id !== routeSeq.current) return; // a newer request, or the map was torn down
        const r = routes?.[0];
        const path = (r?.path ?? []).map((p) => readLatLng(p)).filter((p): p is LatLngLiteral => !!p);
        if (!r || path.length < 2 || r.distanceMeters === undefined || r.durationMillis === undefined) return straight();
        draw(path, 'road');
        setSummary({ distanceMeters: r.distanceMeters, durationMillis: r.durationMillis, kind: 'road' });
      })
      .catch(straight); // Routes API not enabled / quota / offline: still show something useful
  }, [libs, fix, isTracking, destLat, destLng, mapVersion]);

  if (!hasDestination) return undefined;

  const loc = isTracking ? locationText(state, fix) : { text: '', kind: 'idle' as const };
  const crow = fix && destination ? distanceMeters(fix, destination) : undefined;
  return {
    mapRef: mapEl as RefObject<HTMLDivElement | null>,
    title: 'Delivery map',
    mapsError,
    destinationLabel: addressLabel,
    summary: isTracking && summary ? { text: summaryText(summary), isEstimate: summary.kind === 'straight' } : undefined,
    awayText: isTracking && crow !== undefined && crow < 60 ? 'You are at the delivery location.' : undefined,
    riderStatus: loc,
    onRetryLocation: state === 'denied' || state === 'unavailable' ? retry : undefined,
    legend: isTracking ? [{ label: 'You', color: ROUTE_BLUE }, { label: 'Customer', color: '#EA4335' }] : [{ label: 'Customer', color: '#EA4335' }],
    recenter: { label: 'Show both', onClick: fitBoth, isDisabled: !fix },
  };
}

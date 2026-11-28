import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { TrackingMapProps } from '@/ui/orders/TrackingMap';
import { distanceMeters } from '@/features/checkout/deliveryArea';
import { loadGoogleMaps, MAPS_MAP_ID, readLatLng, type GMap, type GMarker, type GPolyline, type LatLngLiteral, type MapsLibs } from '@/features/maps/googleMaps';
import { estimateStraight, formatDistance, formatDuration, shouldReroute } from '@/features/rider/route';
import { ageText, clockText, headingToShow, isStale, lerpPoint, shortestAngle, type RiderLocationEvent } from '@/features/tracking/tracking';

type Options = {
  /** The customer's pin. Undefined = no map (pickup, or an order from before pins existed). */
  destination?: LatLngLiteral;
  /** The latest rider position the server pushed. */
  location?: RiderLocationEvent;
  /** The rider is on this delivery right now (accepted .. out for delivery). Off = no map at all. */
  isActive: boolean;
  statusLabel: string;
  addressLabel: string;
};

const RIDER_BLUE = '#1A73E8';
const HOME_RED = '#EA4335';
const MOVE_MS = 1_000; // glide the marker to each new fix instead of jumping

type Eta = { etaAt: number; distanceMeters: number; kind: 'road' | 'straight' };

/** Rider marker: blue dot, plus a small arrow that points the way the rider is heading once the device reports a heading. */
function riderElement() {
  const root = document.createElement('div');
  root.style.cssText = 'position:relative;width:22px;height:22px';
  const arrow = document.createElement('div');
  arrow.style.cssText = 'position:absolute;inset:-9px;display:none;transform-origin:50% 50%;transition:none';
  arrow.innerHTML = `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M20 1 L27 12 L13 12 Z" fill="${RIDER_BLUE}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const dot = document.createElement('div');
  dot.style.cssText = `position:absolute;inset:0;border-radius:50%;background:${RIDER_BLUE};border:3px solid #fff;box-shadow:0 0 0 2px rgba(26,115,232,.35),0 1px 4px rgba(0,0,0,.45)`;
  root.append(arrow, dot);
  return { root, arrow };
}

/**
 * The customer's live map: their delivery pin, the rider's marker gliding toward it as updates arrive, the route,
 * and the facts around it (status, ETA, how fresh the last position is). Pure display: the position arrives
 * through `location` (Socket.IO, handled in useOrderTracking). No page refresh is ever needed.
 */
export function useTrackingMap({ destination, location, isActive, statusLabel, addressLabel }: Options): TrackingMapProps | undefined {
  const [libs, setLibs] = useState<MapsLibs>();
  const [mapsError, setMapsError] = useState<string>();
  const [eta, setEta] = useState<Eta>();
  const [now, setNow] = useState(() => Date.now());
  const [mapVersion, setMapVersion] = useState(0);

  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<GMap | null>(null);
  const homeMarker = useRef<GMarker | null>(null);
  const riderMarker = useRef<GMarker | null>(null);
  const riderEl = useRef<ReturnType<typeof riderElement> | null>(null);
  const line = useRef<GPolyline | null>(null);
  const shown = useRef<LatLngLiteral | undefined>(undefined); // where the marker is drawn right now
  const heading = useRef<{ target: number | null; drawn: number }>({ target: null, drawn: 0 });
  const raf = useRef(0);
  const lastRoute = useRef<{ at: LatLngLiteral; time: number } | undefined>(undefined);
  const routeSeq = useRef(0);
  const userMoved = useRef(false); // once the customer drags the map we stop re-framing it for them
  const framedFirst = useRef(false);

  const destLat = destination?.lat;
  const destLng = destination?.lng;
  const hasDestination = destLat !== undefined && destLng !== undefined;
  const showMap = isActive && hasDestination;

  useEffect(() => {
    if (!showMap || libs) return;
    let cancelled = false;
    loadGoogleMaps().then((l) => !cancelled && (setLibs(l), setMapsError(undefined))).catch((e: Error) => !cancelled && setMapsError(e.message));
    return () => { cancelled = true; };
  }, [showMap, libs]);

  // a clock for "updated 12 s ago" and the ETA countdown
  useEffect(() => {
    if (!showMap) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [showMap]);

  // build the map + the customer's pin (and tear it all down when the delivery ends)
  useEffect(() => {
    const el = mapEl.current;
    if (!libs || !el || !showMap || destLat === undefined || destLng === undefined) return;
    const dest = { lat: destLat, lng: destLng };
    const map = new libs.Map(el, { center: dest, zoom: 16, mapId: MAPS_MAP_ID, disableDefaultUI: true, zoomControl: true, gestureHandling: 'greedy', clickableIcons: false });
    mapRef.current = map;
    homeMarker.current = new libs.AdvancedMarkerElement({ map, position: dest, title: `Delivery to ${addressLabel}`, zIndex: 2 });
    map.addListener('dragstart', () => { userMoved.current = true; });
    userMoved.current = false;
    framedFirst.current = false;
    shown.current = undefined;
    lastRoute.current = undefined;
    setMapVersion((v) => v + 1);
    return () => {
      cancelAnimationFrame(raf.current);
      routeSeq.current++;
      libs.clearListeners(map);
      for (const m of [homeMarker.current, riderMarker.current]) if (m) m.map = null;
      line.current?.setMap(null);
      mapRef.current = homeMarker.current = riderMarker.current = line.current = null;
      riderEl.current = null;
    };
    // addressLabel only feeds the marker title
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [libs, showMap, destLat, destLng]);

  const frame = useCallback(
    (rider?: LatLngLiteral) => {
      const map = mapRef.current;
      if (!map || !libs || destLat === undefined || destLng === undefined) return;
      if (!rider) {
        map.setCenter({ lat: destLat, lng: destLng });
        map.setZoom(16);
        return;
      }
      const b = new libs.LatLngBounds();
      b.extend({ lat: destLat, lng: destLng });
      b.extend(rider);
      map.fitBounds(b, 64);
    },
    [libs, destLat, destLng],
  );

  // the rider's marker: created at the first fix, then glides to every new one
  useEffect(() => {
    const map = mapRef.current;
    if (!libs || !map || !location) return;
    const to = { lat: location.latitude, lng: location.longitude };
    heading.current.target = headingToShow(heading.current.target, location.heading);

    if (!riderMarker.current) {
      riderEl.current = riderElement();
      riderMarker.current = new libs.AdvancedMarkerElement({ map, position: to, title: 'Your rider', content: riderEl.current.root, zIndex: 3 });
      shown.current = to;
    }
    const from = shown.current ?? to;
    const turnFrom = heading.current.drawn;
    const turnTo = heading.current.target === null ? turnFrom : shortestAngle(turnFrom, heading.current.target);
    const start = performance.now();
    cancelAnimationFrame(raf.current);
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / MOVE_MS);
      const p = lerpPoint(from, to, k);
      shown.current = p;
      if (riderMarker.current) riderMarker.current.position = p;
      const a = riderEl.current?.arrow;
      if (a && heading.current.target !== null) {
        const deg = turnFrom + (turnTo - turnFrom) * k;
        heading.current.drawn = deg;
        a.style.display = 'block';
        a.style.transform = `rotate(${deg}deg)`;
      }
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);

    if (!framedFirst.current || !userMoved.current) {
      framedFirst.current = true;
      frame(to);
    }
    return () => cancelAnimationFrame(raf.current);
  }, [libs, location, frame, mapVersion]);

  // route + ETA: rider -> customer. Asked again only after real movement (same rule the rider's map uses).
  useEffect(() => {
    const map = mapRef.current;
    if (!libs || !map || !location || destLat === undefined || destLng === undefined) return;
    const from = { lat: location.latitude, lng: location.longitude };
    const to = { lat: destLat, lng: destLng };
    const t = Date.now();
    if (!shouldReroute(lastRoute.current, from, t)) {
      setEta((e) => (e && e.kind === 'straight' ? { ...e, distanceMeters: estimateStraight(from, to).distanceMeters } : e)); // keep "x m away" honest
      return;
    }
    lastRoute.current = { at: from, time: t };
    const id = ++routeSeq.current;

    const draw = (path: LatLngLiteral[], kind: Eta['kind']) => {
      if (!line.current) line.current = new libs.Polyline({ map, path, geodesic: kind === 'straight', strokeColor: RIDER_BLUE, strokeWeight: 5 });
      line.current.setPath(path);
      line.current.setOptions(
        kind === 'road'
          ? { strokeOpacity: 0.85, icons: [] }
          : { strokeOpacity: 0, icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 0.85, strokeColor: RIDER_BLUE, scale: 3 }, offset: '0', repeat: '14px' }] },
      );
    };
    const straight = () => {
      if (id !== routeSeq.current) return;
      const s = estimateStraight(from, to);
      draw([from, to], 'straight');
      setEta({ etaAt: Date.now() + s.durationMillis, distanceMeters: s.distanceMeters, kind: 'straight' });
    };
    if (!libs.Route) return straight();
    libs.Route.computeRoutes({ origin: from, destination: to, travelMode: 'DRIVING', fields: ['path', 'distanceMeters', 'durationMillis'] })
      .then(({ routes }) => {
        if (id !== routeSeq.current) return;
        const r = routes?.[0];
        const path = (r?.path ?? []).map((p) => readLatLng(p)).filter((p): p is LatLngLiteral => !!p);
        if (!r || path.length < 2 || r.distanceMeters === undefined || r.durationMillis === undefined) return straight();
        draw(path, 'road');
        setEta({ etaAt: Date.now() + r.durationMillis, distanceMeters: r.distanceMeters, kind: 'road' });
      })
      .catch(straight); // Routes API off / quota / offline: still give an honest estimate
  }, [libs, location, destLat, destLng, mapVersion]);

  // the delivery is over / not started: forget the route and ETA
  useEffect(() => {
    if (showMap) return;
    setEta(undefined);
  }, [showMap]);

  if (!showMap) return undefined;

  const crow = location && destination ? distanceMeters({ lat: location.latitude, lng: location.longitude }, destination) : undefined;
  const stale = location ? isStale(location.timestamp, now) : false;
  let etaProp: TrackingMapProps['eta'];
  if (crow !== undefined && crow < 100) etaProp = { text: 'Your rider is almost there', isEstimate: false };
  else if (eta) {
    const remaining = Math.max(0, eta.etaAt - now);
    etaProp = {
      text: remaining < 60_000 ? 'Arriving in under a minute' : `Arriving in about ${formatDuration(remaining)}`,
      arrivalLabel: `around ${clockText(eta.etaAt)} · ${formatDistance(eta.distanceMeters)} away`,
      isEstimate: eta.kind === 'straight',
    };
  }

  return {
    mapRef: mapEl as RefObject<HTMLDivElement | null>,
    title: 'Live delivery map',
    mapsError,
    destinationLabel: addressLabel,
    statusLabel,
    eta: stale ? undefined : etaProp, // an ETA built on an old position would be a guess pretending to be a fact
    lastUpdate: location ? { text: `Rider location updated ${ageText(location.timestamp, now)}`, isStale: stale } : undefined,
    staleText: stale ? 'We have not heard from your rider’s phone for a little while. The marker shows where they were last seen.' : undefined,
    waitingText: location ? undefined : 'Waiting for your rider’s location…',
    legend: [{ label: 'Your rider', color: RIDER_BLUE }, { label: 'Delivery address', color: HOME_RED }],
    recenter: { label: 'Show rider and home', onClick: () => { userMoved.current = false; frame(shown.current); }, isDisabled: !location },
  };
}

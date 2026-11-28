/** Pure helpers for the rider's map: distances, ETA text, and when to ask Google for a new route. */
import { distanceMeters, type LatLng } from '@/features/checkout/deliveryArea';

export const REROUTE_AFTER_METERS = 150;
export const REROUTE_MIN_INTERVAL_MS = 20_000;
/** Road distance is longer than the straight line. Used only for the offline estimate. */
const ROAD_FACTOR = 1.3;
const ESTIMATE_KMH = 25;

export type RouteSummary = {
  distanceMeters: number;
  durationMillis: number;
  /** road = Google's route; straight = our own estimate when Google's routing was unavailable. */
  kind: 'road' | 'straight';
};

export function formatDistance(m: number): string {
  if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toFixed(1)} km`;
}

export function formatDuration(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

/** Straight-line fallback: clearly labelled as an estimate in the UI. */
export function estimateStraight(from: LatLng, to: LatLng): RouteSummary {
  const d = distanceMeters(from, to) * ROAD_FACTOR;
  return { distanceMeters: d, durationMillis: (d / 1000 / ESTIMATE_KMH) * 3_600_000, kind: 'straight' };
}

/** Ask for a new route only after the rider has really moved, and not more often than the interval (keeps Google calls low). */
export function shouldReroute(last: { at: LatLng; time: number } | undefined, now: LatLng, nowMs: number): boolean {
  if (!last) return true;
  if (nowMs - last.time < REROUTE_MIN_INTERVAL_MS) return false;
  return distanceMeters(last.at, now) >= REROUTE_AFTER_METERS;
}

/** "You are about 2.3 km away" style line. */
export function summaryText(s: RouteSummary): string {
  const base = `${formatDistance(s.distanceMeters)} · about ${formatDuration(s.durationMillis)}`;
  return s.kind === 'straight' ? `${base} (estimate)` : base;
}

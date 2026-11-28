/**
 * Live rider tracking: shared types and pure helpers (no React, no browser APIs), so they are unit tested.
 * Mirror of backend/src/realtime/location.ts. Change both together.
 */
import { OrderStatus } from '@/types/enums';

/** Rider -> server. */
export type RiderLocationInput = {
  orderId: string;
  latitude: number;
  longitude: number;
  /** Degrees clockwise from north. null when the device cannot tell (standing still, no compass). */
  heading: number | null;
  /** Metres. */
  accuracy: number;
  /** When the device took the fix, epoch ms. */
  timestamp: number;
};

/** Server -> the order's room. Same shape; `timestamp` is the fix time. */
export type RiderLocationEvent = RiderLocationInput;

export type RiderLocationAck = { ok: true } | { ok: false; error: 'forbidden' | 'invalid_payload' | 'not_active' | 'rate_limited' | 'invalid_order_id' | 'not_found' | 'too_many_rooms' };

/** The rider app sends this often (spec: every 5-10 s). */
export const SEND_INTERVAL_MS = 7_000;
/** Do not send a fix older than this: it would show the rider where they were, not where they are. */
export const MAX_SEND_FIX_AGE_MS = 60_000;
/** A customer is told the position is stale when nothing arrived for this long. */
export const STALE_AFTER_MS = 45_000;
/** The rider is told sharing has stalled when no send was acknowledged for this long. */
export const SEND_STALLED_AFTER_MS = 25_000;

/** Statuses in which the rider shares and the customer sees the rider. Mirror of the backend's TRACKABLE_STATUSES. */
export const TRACKABLE_STATUSES: OrderStatus[] = [OrderStatus.RiderAccepted, OrderStatus.PickedUp, OrderStatus.OutForDelivery];
export const isTrackable = (status: string): boolean => (TRACKABLE_STATUSES as string[]).includes(status);

/** "just now", "12 s ago", "3 min ago". Never negative (phone clock a little ahead of ours). */
export function ageText(timestamp: number, now: number): string {
  const s = Math.max(0, Math.round((now - timestamp) / 1000));
  if (s < 5) return 'just now';
  if (s < 60) return `${s} s ago`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ago`;
}

export const isStale = (timestamp: number, now: number): boolean => now - timestamp > STALE_AFTER_MS;

const clock = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
/** "7:42 pm" */
export const clockText = (ms: number): string => clock.format(new Date(ms)).toLowerCase();

/** Keep the newest of two fixes: packets can arrive out of order after a reconnect. */
export function newest(prev: RiderLocationEvent | undefined, next: RiderLocationEvent): RiderLocationEvent {
  return prev && prev.timestamp > next.timestamp ? prev : next;
}

/** Compass heading to show: the new one when the device gave one, else keep the last (a stopped rider has no heading). */
export const headingToShow = (last: number | null, next: number | null): number | null => (next === null || !Number.isFinite(next) ? last : next);

/** Shortest-way rotation so the arrow does not spin 350 degrees when turning from 5 to 355. */
export function shortestAngle(from: number, to: number): number {
  const d = ((((to - from) % 360) + 540) % 360) - 180;
  return from + d;
}

/** Position part-way between two points for smooth marker movement. t in [0,1]. Straight line: fine at street scale. */
export function lerpPoint(a: { lat: number; lng: number }, b: { lat: number; lng: number }, t: number): { lat: number; lng: number } {
  const k = Math.min(1, Math.max(0, t));
  return { lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k };
}

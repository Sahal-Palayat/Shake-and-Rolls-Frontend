/**
 * The anonymous tracking page: types and pure helpers (no React, no browser APIs), so they are unit tested.
 * Mirrors backend/src/tracking (dto/tracking.dto.ts, tracking.mapper.ts). Change both together.
 */
import type { components } from '@/types/api';
import { Fulfillment, OrderStatus } from '@/types/enums';

export type PublicOrder = components['schemas']['PublicTrackingOrderDto'];
export type TrackingSnapshot = components['schemas']['TrackingSnapshotDto'];
export type ReviewState = components['schemas']['ReviewStateDto'];

/** Pushed by the server to a tracking socket: rider fix WITHOUT an order id. */
export type PublicLocation = { latitude: number; longitude: number; heading: number | null; accuracy: number; timestamp: number };

/** Socket events for tracking sessions. Mirror of backend/src/realtime/realtime.events.ts. */
export const TrackingEvent = {
  Status: 'track:status',
  Location: 'track:rider_location',
  Revoked: 'track:revoked',
  Expired: 'track:expired',
} as const;

export type EndState = { kind: 'invalid' | 'expired' | 'revoked' | 'cancelled' | 'network'; text: string; reviewAvailable: boolean };

const END_TEXT: Record<EndState['kind'], string> = {
  invalid: 'This tracking link is not valid. Please check the link you were sent.',
  expired: 'This tracking link has expired. Tracking links work for 24 hours after they are sent.',
  revoked: 'This tracking link is no longer active.',
  cancelled: 'This order was cancelled, so there is nothing to track.',
  network: 'We could not reach the server. Check your connection and try again.',
};

/** Turns the 404 / 410 body (or a network failure) into what the page shows. Our own words win over the server text only when it sends none. */
export function endStateFrom(status: number, body: unknown): EndState {
  const b = (body ?? {}) as { code?: string; message?: string; reviewAvailable?: boolean };
  if (status === 0) return { kind: 'network', text: END_TEXT.network, reviewAvailable: false };
  const kind: EndState['kind'] = b.code === 'expired' || b.code === 'revoked' || b.code === 'cancelled' ? b.code : 'invalid';
  const text = typeof b.message === 'string' && b.message ? b.message : END_TEXT[kind];
  return { kind, text, reviewAvailable: kind === 'expired' && b.reviewAvailable === true };
}

/** The shape stepsFor / headlineFor expect, built from the public timeline (no actors, no reasons). */
export function statusInput(o: Pick<PublicOrder, 'status' | 'timeline'>) {
  return {
    status: o.status,
    fulfillment: Fulfillment.Delivery as 'delivery',
    statusLog: o.timeline.map((t) => ({ from: null, to: t.status, byRole: 'customer' as const, at: t.at })),
  };
}

export const isDelivered = (status: string): boolean => status === OrderStatus.Delivered;

/** Latest of the pushed rider fix and nothing older: same rule as the signed-in page. */
export const STAR_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'] as const;

export function reviewProblem(rating: number): string | undefined {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5 ? undefined : 'Tap a star to rate your delivery.';
}

export const MAX_COMMENT = 500;

/** Error codes the review endpoints answer with that mean "stop, nothing more to do here". */
export function reviewErrorKind(status: number, body: unknown): 'already' | 'not_delivered' | 'closed' | 'retry_token' | 'other' {
  const code = (body as { code?: string } | undefined)?.code;
  if (status === 409 && code === 'already_reviewed') return 'already';
  if (status === 409 && code === 'not_delivered') return 'not_delivered';
  if (status === 410 && code === 'review_closed') return 'closed';
  if ((status === 410 && (code === 'revoked' || code === 'expired')) || (status === 404 && code === 'invalid')) return 'retry_token';
  return 'other';
}

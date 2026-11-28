import { SEND_STALLED_AFTER_MS, ageText } from '@/features/tracking/tracking';
import type { LocationState } from './useRiderLocation';

export type RiderTrackingView = { text: string; kind: 'ok' | 'warn' | 'idle'; hint: string; canRetry: boolean };

type Input = {
  /** Deliveries whose position is being shared right now. 0 = nothing to show. */
  count: number;
  gps: LocationState;
  /** Socket to the server is up. */
  connected: boolean;
  /** When the server last acknowledged a position. */
  lastAckAt?: number;
  now: number;
};

const HINT = 'Keep this screen open and on while you deliver. Updates can pause when the phone is locked or another app is in front.';

/** What the rider is told about location sharing, from the facts. Pure, so the wording is tested. */
export function trackingView(i: Input): RiderTrackingView | undefined {
  if (i.count <= 0) return undefined;
  const who = i.count === 1 ? 'the customer' : `${i.count} customers`;
  switch (i.gps) {
    case 'denied':
      return { text: `Location is blocked, so ${who} cannot see you. Allow location for this site in your browser settings.`, kind: 'warn', hint: HINT, canRetry: true };
    case 'unavailable':
      return { text: 'Could not get your location. Check that GPS is on.', kind: 'warn', hint: HINT, canRetry: true };
    case 'unsupported':
      return { text: 'This browser cannot share your location.', kind: 'warn', hint: 'Open the rider app in Chrome.', canRetry: false };
    case 'locating':
    case 'off':
      return { text: 'Finding your location…', kind: 'idle', hint: HINT, canRetry: false };
    default:
  }
  if (!i.connected) return { text: 'Reconnecting. Your location is not being shared right now.', kind: 'warn', hint: HINT, canRetry: false };
  if (i.lastAckAt === undefined) return { text: `Starting to share your location with ${who}…`, kind: 'idle', hint: HINT, canRetry: false };
  if (i.now - i.lastAckAt > SEND_STALLED_AFTER_MS) return { text: `Location sharing paused (last sent ${ageText(i.lastAckAt, i.now)}). Bring this screen to the front.`, kind: 'warn', hint: HINT, canRetry: false };
  return { text: `Sharing your live location with ${who} · sent ${ageText(i.lastAckAt, i.now)}`, kind: 'ok', hint: HINT, canRetry: false };
}

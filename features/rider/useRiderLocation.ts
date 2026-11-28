import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import type { LatLngLiteral } from '@/features/maps/googleMaps';
import { distanceMeters } from '@/features/checkout/deliveryArea';

export type RiderFix = LatLngLiteral & { accuracyMeters: number; at: number; /** degrees clockwise from north; null when the device cannot tell */ heading: number | null };
export type LocationState = 'off' | 'locating' | 'live' | 'denied' | 'unavailable' | 'unsupported';

/** Ignore jitter: a new fix must move at least this far (or be clearly more accurate) to cause a re-render. */
const MIN_MOVE_M = 5;

function stateFor(code: number): LocationState {
  return code === 1 ? 'denied' : 'unavailable';
}

/**
 * Watches the rider's device position while `enabled` (an active delivery is open). Stops the moment it is not,
 * so a finished order never keeps the GPS on. This hook sends nothing: useRiderTracker does the sending.
 *
 * `fix` is de-jittered for drawing (a standing rider causes no re-renders). `latestRef` is every raw reading, so a
 * sender can still report "still here" with a fresh timestamp.
 */
export function useRiderLocation(enabled: boolean): { fix: RiderFix | undefined; state: LocationState; retry: () => void; latestRef: MutableRefObject<RiderFix | undefined> } {
  const latestRef = useRef<RiderFix | undefined>(undefined);
  const [fix, setFix] = useState<RiderFix | undefined>();
  const [state, setState] = useState<LocationState>('off');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setState('off');
      latestRef.current = undefined;
      return;
    }
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setState('unsupported');
      return;
    }
    setState((s) => (s === 'live' ? s : 'locating'));
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const h = pos.coords.heading;
        const next: RiderFix = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracyMeters: pos.coords.accuracy, at: pos.timestamp, heading: typeof h === 'number' && Number.isFinite(h) ? h : null };
        latestRef.current = next;
        setState('live');
        setFix((prev) => (prev && distanceMeters(prev, next) < MIN_MOVE_M && Math.abs(prev.accuracyMeters - next.accuracyMeters) < 20 ? prev : next));
      },
      (err) => setState(stateFor(err.code)),
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 20_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [enabled, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { fix, state, retry, latestRef };
}

export function locationText(state: LocationState, fix: RiderFix | undefined): { text: string; kind: 'ok' | 'warn' | 'idle' } {
  switch (state) {
    case 'live':
      return { text: fix ? `Your location is live (accurate to about ${Math.max(5, Math.round(fix.accuracyMeters))} m).` : 'Your location is live.', kind: 'ok' };
    case 'locating':
      return { text: 'Finding your location…', kind: 'idle' };
    case 'denied':
      return { text: 'Location is blocked, so we cannot show where you are. Allow location for this site in your browser settings.', kind: 'warn' };
    case 'unavailable':
      return { text: 'Could not get your location. Check that GPS is on, then try again.', kind: 'warn' };
    case 'unsupported':
      return { text: 'This browser cannot share your location.', kind: 'warn' };
    default:
      return { text: '', kind: 'idle' };
  }
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { RiderTrackingProps } from '@/ui/rider/RiderShell';
import { API_ORIGIN, api, unwrap } from '@/features/api/client';
import { Fulfillment } from '@/types/enums';
import { ClientEvent, ServerEvent } from '@/features/kitchen/events';
import { MAX_SEND_FIX_AGE_MS, SEND_INTERVAL_MS, TRACKABLE_STATUSES, type RiderLocationAck, type RiderLocationInput } from '@/features/tracking/tracking';
import { trackingView } from './trackingStatus';
import { useRiderLocation, type RiderFix } from './useRiderLocation';

/** Fire this (window event) right after the rider changes an order's status, so sharing starts/stops without waiting for the poll. */
export const RIDER_ORDERS_CHANGED = 'sr:rider-orders-changed';

const POLL_MS = 30_000;
const ACK_TIMEOUT_MS = 5_000;

function toInput(orderId: string, f: RiderFix): RiderLocationInput {
  return { orderId, latitude: f.lat, longitude: f.lng, heading: f.heading, accuracy: Math.round(f.accuracyMeters * 10) / 10, timestamp: f.at };
}

/**
 * Shares the rider's GPS with the server for every delivery they have accepted and not yet finished.
 * Lives in the rider shell, so it keeps working while the rider moves between the list and an order page.
 *
 *   1. Finds the rider's trackable orders (accepted / picked up / out for delivery). None = GPS stays OFF.
 *   2. The first one switches the GPS on: this is where the browser asks for location permission.
 *   3. Every SEND_INTERVAL_MS the latest fix goes to the server as 'rider:location', one message per order.
 *   4. The server validates rider + order and answers; 'not_active' means that order is over, so we stop sending it.
 *
 * Browser limit (see the project notes): a PWA is throttled or frozen when the screen is locked or the app is in the
 * background. We hold a screen wake lock while sharing, resume the moment the app is visible again and tell the rider
 * plainly when sharing has stalled. Reliable background GPS needs a native rider app.
 */
export function useRiderTracker(token: string | undefined): RiderTrackingProps | undefined {
  const [orderIds, setOrderIds] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);
  const [lastAckAt, setLastAckAt] = useState<number | undefined>();
  const [now, setNow] = useState(() => Date.now());
  const active = orderIds.length > 0;

  const socketRef = useRef<Socket | null>(null);
  const idsRef = useRef<string[]>([]);
  idsRef.current = orderIds;
  const { fix, state: gps, retry, latestRef } = useRiderLocation(active);

  // ---- which orders are being shared ----
  const refresh = useCallback(async () => {
    try {
      const list = await unwrap(api.GET('/api/orders', { params: { query: { statuses: TRACKABLE_STATUSES, limit: 50 } } }));
      const ids = list.filter((o) => o.fulfillment !== Fulfillment.Pickup).map((o) => o.id);
      setOrderIds((prev) => (prev.length === ids.length && prev.every((id, i) => id === ids[i]) ? prev : ids));
    } catch {
      /* keep what we had: a failed refresh must not switch sharing off mid-delivery. The next poll retries. */
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setOrderIds([]);
      return;
    }
    void refresh();
    const socket = io(API_ORIGIN, { auth: { token }, reconnectionDelayMax: 10_000 });
    socketRef.current = socket;
    socket.on('connect', () => {
      setConnected(true);
      void refresh();
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));
    socket.on(ServerEvent.OrderStatusChanged, () => void refresh());
    socket.on(ServerEvent.OrderCreated, () => void refresh());
    const poll = setInterval(() => !document.hidden && void refresh(), POLL_MS);
    const onVisible = () => !document.hidden && void refresh();
    const onChanged = () => void refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener(RIDER_ORDERS_CHANGED, onChanged);
    return () => {
      clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener(RIDER_ORDERS_CHANGED, onChanged);
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
      setLastAckAt(undefined);
    };
  }, [token, refresh]);

  // ---- send ----
  const send = useCallback(() => {
    const socket = socketRef.current;
    const f = latestRef.current;
    if (!socket?.connected || !f) return;
    if (Date.now() - f.at > MAX_SEND_FIX_AGE_MS) return; // no fresh GPS: say nothing rather than report an old place
    for (const id of idsRef.current) {
      socket.timeout(ACK_TIMEOUT_MS).emit(ClientEvent.RiderLocation, toInput(id, f), (err: Error | null, ack?: RiderLocationAck) => {
        if (err || !ack) return; // timed out: the status line goes amber by itself when acks stop
        if (ack.ok) return setLastAckAt(Date.now());
        if (ack.error === 'not_active') {
          setOrderIds((prev) => prev.filter((x) => x !== id)); // that delivery is over: stop sending it
          void refresh();
        }
        // rate_limited: we were a touch early, harmless. invalid_payload: a bad reading, the next one will be fine.
      });
    }
  }, [latestRef, refresh]);

  const firstFixAt = fix?.at;
  useEffect(() => {
    if (!active) return;
    if (firstFixAt !== undefined) send(); // as soon as there is a fix (and again when the app comes back to the front)
    const t = setInterval(send, SEND_INTERVAL_MS);
    const onVisible = () => !document.hidden && send();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVisible);
    };
    // firstFixAt only matters for its undefined -> value change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, firstFixAt === undefined, connected, send]);

  // ---- keep the screen on while sharing: the single biggest help a PWA has against being frozen ----
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      if (document.hidden || lock) return;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (cancelled) return void l.release().catch(() => undefined);
        lock = l;
        l.addEventListener('release', () => {
          if (lock === l) lock = null;
        });
      } catch {
        /* denied (battery saver) or unsupported: tracking still works while the screen stays on */
      }
    };
    void acquire();
    const onVisible = () => void acquire(); // the browser releases the lock when the page is hidden
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => undefined);
      lock = null;
    };
  }, [active]);

  // ---- a clock for "sent 5 s ago" ----
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);

  // a finished delivery must not leave a stale "last sent" behind for the next one
  useEffect(() => {
    if (!active) setLastAckAt(undefined);
  }, [active]);

  const view = trackingView({ count: orderIds.length, gps, connected, lastAckAt, now });
  return view ? { text: view.text, kind: view.kind, hint: view.hint, retry: view.canRetry ? { label: 'Try again', onClick: retry } : undefined } : undefined;
}

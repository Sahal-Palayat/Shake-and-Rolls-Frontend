import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { API_ORIGIN } from '@/features/api/client';
import { formatDateTime } from '@/features/common/format';
import { headlineFor, isTerminal, statusLabel, statusTone, stepsFor } from '@/features/orders/status';
import { useTrackingMap } from '@/features/orders/useTrackingMap';
import { isTrackable, newest, type RiderLocationEvent } from '@/features/tracking/tracking';
import type { PublicTrackerProps } from '@/ui/tracking/PublicTracker';
import { endStateFrom, reviewErrorKind, TrackingEvent, statusInput, type EndState, type PublicLocation, type TrackingSnapshot } from './publicTracking';
import { fetchSnapshot, mintReviewToken, submitReviewWithToken } from './trackingApi';
import { useReviewForm, type ReviewSubmitResult } from './useReviewForm';

const POLL_MS = 10_000;

/** The anonymous page opened from a WhatsApp / SMS link. The token in the URL is the only credential. */
export function usePublicTracking(token: string): PublicTrackerProps {
  const [snapshot, setSnapshot] = useState<TrackingSnapshot | undefined>();
  const [end, setEnd] = useState<EndState | undefined>();
  const [isLoading, setLoading] = useState(true);
  const [isLive, setLive] = useState(false);
  const [riderLocation, setRiderLocation] = useState<RiderLocationEvent | undefined>();
  const doneRef = useRef(false);
  const hasSnapshot = useRef(false);
  const reviewTokenRef = useRef<string | undefined>(undefined);

  const load = useCallback(async () => {
    const r = await fetchSnapshot(token);
    if (r.ok) {
      hasSnapshot.current = true;
      setSnapshot(r.data);
      setEnd(undefined);
      doneRef.current = isTerminal(r.data.order.status);
    } else if (r.status === 0 && hasSnapshot.current) {
      // offline blip: keep showing the last good page
    } else {
      const e = endStateFrom(r.status, r.body);
      setEnd(e);
      setSnapshot(undefined);
      hasSnapshot.current = false;
      doneRef.current = e.kind !== 'network'; // a dead link will not come back: stop polling and close the socket
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    doneRef.current = false;
    hasSnapshot.current = false;
    reviewTokenRef.current = undefined;
    setLoading(true);
    void load();

    // Live: the server pushes a redacted snapshot and rider fixes. It puts this socket in THIS order's room itself.
    const socket = io(API_ORIGIN, { auth: { trackingToken: token }, reconnectionDelayMax: 10_000 });
    socket.on('connect', () => {
      setLive(true);
      void load();
    });
    socket.on('disconnect', () => setLive(false));
    // 'unauthorized' = expired / revoked / cancelled: ask the REST endpoint which one, to show the right message.
    socket.on('connect_error', () => {
      setLive(false);
      void load();
    });
    socket.on(TrackingEvent.Status, (p: { order?: TrackingSnapshot['order'] }) => {
      if (!p?.order) return;
      setSnapshot((prev) => (prev ? { ...prev, order: p.order! } : prev));
      void load(); // also refreshes the review state when the order was just delivered
    });
    socket.on(TrackingEvent.Location, (p: PublicLocation) => {
      if (Number.isFinite(p?.latitude) && Number.isFinite(p?.longitude)) setRiderLocation((prev) => newest(prev, { ...p, orderId: '' }));
    });
    const onEnded = () => {
      void load();
    };
    socket.on(TrackingEvent.Revoked, onEnded);
    socket.on(TrackingEvent.Expired, onEnded);

    const poll = setInterval(() => {
      if (!doneRef.current && document.visibilityState === 'visible') void load();
    }, POLL_MS);
    const onVisible = () => document.visibilityState === 'visible' && !doneRef.current && void load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      socket.removeAllListeners();
      socket.disconnect();
      setLive(false);
    };
  }, [token, load]);

  const order = snapshot?.order;
  const map = useTrackingMap({
    destination: order?.destination ? { lat: order.destination.latitude, lng: order.destination.longitude } : undefined,
    location: order && isTrackable(order.status) ? riderLocation : undefined,
    isActive: !!order && isTrackable(order.status),
    statusLabel: order ? statusLabel({ status: order.status, fulfillment: 'delivery' }) : '',
    addressLabel: 'your location',
  });

  // ---- review: gets its own credential (a review token) the first time it is needed, so the 24 h link expiry never blocks it
  const sendReview = useCallback(
    async (rating: number, comment: string): Promise<ReviewSubmitResult> => {
      const body = { rating, ...(comment.trim() ? { comment: comment.trim() } : {}) };
      const ensureToken = async (): Promise<ReviewSubmitResult | string> => {
        if (reviewTokenRef.current) return reviewTokenRef.current;
        const m = await mintReviewToken(token);
        if (m.ok) return (reviewTokenRef.current = m.data.reviewToken);
        const k = reviewErrorKind(m.status, m.body);
        return k === 'already' || k === 'not_delivered' || k === 'closed' ? { ok: false, kind: k } : { ok: false, kind: 'other', text: 'We could not open the review form. Please try again.' };
      };
      for (let attempt = 0; attempt < 2; attempt++) {
        const t = await ensureToken();
        if (typeof t !== 'string') return t;
        const r = await submitReviewWithToken(t, body);
        if (r.ok) return { ok: true };
        const k = reviewErrorKind(r.status, r.body);
        if (k === 'retry_token' && attempt === 0) {
          reviewTokenRef.current = undefined; // replaced by a newer one (another tab): get a fresh one once
          continue;
        }
        if (k === 'already' || k === 'not_delivered' || k === 'closed') return { ok: false, kind: k };
        return { ok: false, kind: 'other', text: r.status === 0 ? 'Cannot reach the server. Check your connection.' : 'We could not save your review. Please try again.' };
      }
      return { ok: false, kind: 'other' };
    },
    [token],
  );
  // Expired link but the order was delivered: the page says so AND still offers the review.
  const reviewState = snapshot?.review ?? (end?.reviewAvailable ? ({ state: 'available' } as const) : undefined);
  const review = useReviewForm({ idPrefix: 'track', review: reviewState, submit: sendReview });

  const base: PublicTrackerProps = { brand: 'Shakes & Rolls', isLoading, loadingLabel: 'Loading your delivery', review };
  if (end) {
    return {
      ...base,
      end: {
        title: end.kind === 'expired' ? 'This link has expired' : end.kind === 'cancelled' ? 'Order cancelled' : end.kind === 'network' ? 'You seem to be offline' : end.kind === 'revoked' ? 'Link no longer active' : 'Link not valid',
        text: end.text,
        actionLabel: end.kind === 'network' ? 'Try again' : undefined,
        onAction: end.kind === 'network' ? () => void load() : undefined,
      },
    };
  }
  if (!order) return base;

  const input = statusInput(order);
  const { headline, detail } = headlineFor(input);
  const done = isTerminal(order.status);
  return {
    ...base,
    live: done ? undefined : isLive ? { label: 'Live', isLive: true } : { label: 'Updating every few seconds', isLive: false },
    order: {
      title: `Order ${order.orderNumber}`,
      badge: { label: statusLabel(input), tone: statusTone(order.status) },
      headline,
      detail,
      map,
      stepsLabel: 'Delivery progress',
      steps: stepsFor(input).map((s) => ({ id: s.status, label: s.label, timeLabel: s.at ? formatDateTime(s.at) : undefined, state: s.state, stateLabel: s.state === 'done' ? 'done' : s.state === 'current' ? 'now' : 'to do' })),
      itemsTitle: 'Your order',
      items: order.items.map((i, n) => ({ id: `${n}`, text: `${i.quantity} × ${i.name}` })),
      expiresText: `Live tracking link valid until ${formatDateTime(snapshot!.expiresAt)}.`,
    },
  };
}

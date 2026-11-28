import type { components } from '@/types/api';
import { OrderStatus, PaymentStatus } from '@/types/enums';
import { addressText } from '@/features/common/address';

export type Order = components['schemas']['OrderDto'];

/** What a rider works on. Everything else is either not theirs yet (ready) or finished. */
export const ACTIVE_STATUSES: OrderStatus[] = [OrderStatus.Assigned, OrderStatus.RiderAccepted, OrderStatus.PickedUp, OrderStatus.OutForDelivery];

export type RiderAction = { to: OrderStatus; label: string; needsCash: boolean };

/**
 * DISPLAY HINT ONLY: which button the rider sees. The API decides what is legal (409/403) and what the cash must be.
 * One step at a time: assigned -> accepted -> picked up -> out for delivery -> delivered.
 * Delivering a COD order that has not been settled asks for the cash first.
 */
export function riderAction(o: Pick<Order, 'status' | 'paymentMethod' | 'paymentStatus'>): RiderAction | undefined {
  switch (o.status) {
    case OrderStatus.Assigned:
      return { to: OrderStatus.RiderAccepted, label: 'Accept delivery', needsCash: false };
    case OrderStatus.RiderAccepted:
      return { to: OrderStatus.PickedUp, label: 'Picked up', needsCash: false };
    case OrderStatus.PickedUp:
      return { to: OrderStatus.OutForDelivery, label: 'Out for delivery', needsCash: false };
    case OrderStatus.OutForDelivery: {
      const cashDue = o.paymentMethod === 'cod' && o.paymentStatus !== PaymentStatus.CodCollected;
      return { to: OrderStatus.Delivered, label: 'Delivered', needsCash: cashDue };
    }
    default:
      return undefined;
  }
}

/** The toast after a successful step. */
export function doneText(orderNumber: string, to: OrderStatus): string {
  switch (to) {
    case OrderStatus.RiderAccepted:
      return `${orderNumber} accepted. Head to the shop.`;
    case OrderStatus.PickedUp:
      return `${orderNumber} picked up. Tap "Out for delivery" when you set off.`;
    case OrderStatus.OutForDelivery:
      return `${orderNumber} is out for delivery. Safe ride!`;
    case OrderStatus.Delivered:
      return `${orderNumber} delivered. Well done!`;
    default:
      return `${orderNumber} updated.`;
  }
}

const HAND_RANK: Partial<Record<OrderStatus, number>> = { [OrderStatus.OutForDelivery]: 0, [OrderStatus.PickedUp]: 1, [OrderStatus.RiderAccepted]: 2, [OrderStatus.Assigned]: 3 };

/** Food already in the rider's hands first, then accepted ones, then new assignments; oldest first within each. */
export function sortActive(list: Order[]): Order[] {
  const rank = (o: Order) => HAND_RANK[o.status as OrderStatus] ?? 9;
  return [...list].sort((a, b) => rank(a) - rank(b) || a.createdAt.localeCompare(b.createdAt));
}

export type RiderStep = { status: OrderStatus; label: string; state: 'done' | 'current' | 'todo'; at?: string };

const RIDER_STEPS: { status: OrderStatus; label: string }[] = [
  { status: OrderStatus.Assigned, label: 'Assigned' },
  { status: OrderStatus.RiderAccepted, label: 'Accepted' },
  { status: OrderStatus.PickedUp, label: 'Picked up' },
  { status: OrderStatus.OutForDelivery, label: 'Out for delivery' },
  { status: OrderStatus.Delivered, label: 'Delivered' },
];

/** The rider's progress strip. Empty for orders that are not on the rider leg (cancelled, still in the kitchen). A skipped step shows as done without a time. */
export function riderSteps(o: Pick<Order, 'status' | 'statusLog'>): RiderStep[] {
  const idx = RIDER_STEPS.findIndex((s) => s.status === o.status);
  if (idx < 0) return [];
  return RIDER_STEPS.map((s, i) => ({
    status: s.status,
    label: s.label,
    state: o.status === OrderStatus.Delivered || i < idx ? 'done' : i === idx ? 'current' : 'todo',
    at: i <= idx ? o.statusLog.find((l) => l.to === s.status)?.at : undefined,
  }));
}

/** tel: link, or undefined when there is no usable number. */
export function telHref(phone: string | undefined): string | undefined {
  const digits = (phone ?? '').replace(/[^\d+]/g, '');
  return digits.replace(/\D/g, '').length >= 7 ? `tel:${digits}` : undefined;
}

/**
 * Opens Google Maps (app on a phone) and starts turn-by-turn navigation to the customer's pin, outside this site,
 * so voice guidance and rerouting come from Google Maps itself. The start point is the rider's live position.
 * The pinned GPS point wins: it is exact. Orders from before pinning existed fall back to searching the address text.
 */
export function mapsHref(o: Pick<Order, 'fulfillment' | 'deliveryAddress'>): string | undefined {
  const a = o.deliveryAddress;
  if (o.fulfillment !== 'pickup' && a && typeof a.latitude === 'number' && typeof a.longitude === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${a.latitude},${a.longitude}&travelmode=driving&dir_action=navigate`;
  }
  const text = addressText(o, true);
  return text ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}` : undefined;
}

/** "230", "230.5", "₹1,230.50" -> paise. null when it is not a plain amount with at most 2 decimals. No float maths. */
export function parseRupees(input: string): number | null {
  const t = input.replace(/[₹,\s]/g, '');
  const m = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(t);
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
}

/** Local hint before we call the API. The server has the final say. */
export function cashProblem(input: string, totalPaise: number, fmt: (paise: number) => string): string | undefined {
  if (!input.trim()) return 'Enter the amount you collected.';
  const paise = parseRupees(input);
  if (paise === null) return 'Enter an amount like 230 or 230.50.';
  if (paise !== totalPaise) return `Amount due is ${fmt(totalPaise)}. Collect exactly that.`;
  return undefined;
}

/** `next` after login: only paths inside the rider app, never another site. */
export function safeRiderNext(next: string | null | undefined): string {
  if (next && (next === '/rider' || next.startsWith('/rider/')) && !next.startsWith('/rider/login')) return next;
  return '/rider';
}

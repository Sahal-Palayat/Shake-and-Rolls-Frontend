/** Client-side mirror of backend/src/orders/delivery-area.ts. Only for instant feedback: POST /orders re-checks on the server. */
import type { components } from '@/types/api';

export type DeliveryArea = components['schemas']['DeliveryAreaDto'];
export type LatLng = { lat: number; lng: number };

const rad = (d: number) => (d * Math.PI) / 180;

export function distanceMeters(a: LatLng, b: LatLng): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function pointInPolygon(p: LatLng, poly: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.lat > p.lat !== b.lat > p.lat && p.lng < ((b.lng - a.lng) * (p.lat - a.lat)) / (b.lat - a.lat) + a.lng) inside = !inside;
  }
  return inside;
}

const km = (m: number) => `${(m / 1000).toFixed(1)} km`;

/** undefined = fine (inside, or the shop set no area). Otherwise the message to show the customer. */
export function areaProblem(p: LatLng, area: DeliveryArea | undefined): string | undefined {
  if (!area?.isRestricted || !area.center) return undefined;
  const d = distanceMeters(p, area.center);
  const poly = area.polygon && area.polygon.length >= 3 ? area.polygon : undefined;
  const inside = poly ? pointInPolygon(p, poly) : d <= (area.radiusMeters ?? 0);
  if (inside) return undefined;
  const reach = !poly && area.radiusMeters ? ` We deliver within ${km(area.radiusMeters)} of the shop.` : '';
  return `This location is outside our delivery area (${km(d)} from the shop).${reach} Move the pin closer, or choose pickup.`;
}

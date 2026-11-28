import { describe, expect, it } from 'vitest';
import { areaProblem, distanceMeters } from './deliveryArea';

const shop = { lat: 11.8745, lng: 75.3704 };
const radius = { isRestricted: true, center: shop, radiusMeters: 5000 };

describe('areaProblem', () => {
  it('no area configured = never a problem', () => {
    expect(areaProblem({ lat: 28.6, lng: 77.2 }, { isRestricted: false })).toBeUndefined();
    expect(areaProblem({ lat: 28.6, lng: 77.2 }, undefined)).toBeUndefined();
  });
  it('inside the radius is fine', () => expect(areaProblem({ lat: shop.lat + 0.01, lng: shop.lng }, radius)).toBeUndefined());
  it('outside the radius says how far and how far we go', () => {
    const m = areaProblem({ lat: shop.lat + 0.1, lng: shop.lng }, radius)!;
    expect(m).toMatch(/outside our delivery area \(11\.1 km/);
    expect(m).toMatch(/within 5\.0 km/);
  });
  it('a polygon replaces the radius', () => {
    const polygon = [{ lat: 11.8, lng: 75.3 }, { lat: 11.8, lng: 75.4 }, { lat: 11.9, lng: 75.4 }, { lat: 11.9, lng: 75.3 }];
    const a = { isRestricted: true, center: shop, radiusMeters: 100, polygon };
    expect(areaProblem({ lat: 11.82, lng: 75.32 }, a)).toBeUndefined();
    expect(areaProblem({ lat: 12.5, lng: 75.32 }, a)).toMatch(/outside/);
  });
  it('distance sanity', () => expect(distanceMeters(shop, shop)).toBeCloseTo(0, 3));
});

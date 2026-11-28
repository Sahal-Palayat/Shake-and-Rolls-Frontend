import { describe, expect, it } from 'vitest';
import { OrderStatus } from '@/types/enums';
import { ageText, headingToShow, isStale, isTrackable, lerpPoint, newest, shortestAngle, STALE_AFTER_MS, type RiderLocationEvent } from './tracking';

const ev = (timestamp: number, latitude = 11): RiderLocationEvent => ({ orderId: 'o', latitude, longitude: 75, heading: null, accuracy: 5, timestamp });

describe('isTrackable', () => {
  it('matches the backend: rider_accepted, picked_up, out_for_delivery only', () => {
    const yes = [OrderStatus.RiderAccepted, OrderStatus.PickedUp, OrderStatus.OutForDelivery] as string[];
    for (const s of Object.values(OrderStatus)) expect(isTrackable(s)).toBe(yes.includes(s));
  });
});

describe('ageText', () => {
  it('reads naturally and never goes negative', () => {
    expect(ageText(1000, 1000)).toBe('just now');
    expect(ageText(5000, 1000)).toBe('just now'); // our clock behind theirs
    expect(ageText(0, 4_000)).toBe('just now');
    expect(ageText(0, 12_000)).toBe('12 s ago');
    expect(ageText(0, 59_000)).toBe('59 s ago');
    expect(ageText(0, 60_000)).toBe('1 min ago');
    expect(ageText(0, 5 * 60_000)).toBe('5 min ago');
    expect(ageText(0, 2 * 3_600_000)).toBe('2 h ago');
  });
});

describe('isStale', () => {
  it('flips after STALE_AFTER_MS', () => {
    expect(isStale(0, STALE_AFTER_MS)).toBe(false);
    expect(isStale(0, STALE_AFTER_MS + 1)).toBe(true);
  });
});

describe('newest', () => {
  it('keeps the later fix when packets arrive out of order', () => {
    expect(newest(ev(2000, 1), ev(1000, 2)).latitude).toBe(1);
    expect(newest(ev(1000, 1), ev(2000, 2)).latitude).toBe(2);
    expect(newest(undefined, ev(1000, 3)).latitude).toBe(3);
  });
});

describe('headingToShow', () => {
  it('keeps the last heading when the device reports none', () => {
    expect(headingToShow(90, null)).toBe(90);
    expect(headingToShow(null, null)).toBeNull();
    expect(headingToShow(90, 180)).toBe(180);
    expect(headingToShow(90, NaN)).toBe(90);
    expect(headingToShow(90, 0)).toBe(0); // 0 (north) is a real heading
  });
});

describe('shortestAngle', () => {
  it('turns the short way round', () => {
    expect(shortestAngle(5, 355)).toBe(-5);
    expect(shortestAngle(355, 5)).toBe(365);
    expect(shortestAngle(90, 180)).toBe(180);
    expect(shortestAngle(0, 0)).toBe(0);
  });
});

describe('lerpPoint', () => {
  it('moves part-way and clamps', () => {
    const a = { lat: 10, lng: 70 };
    const b = { lat: 12, lng: 74 };
    expect(lerpPoint(a, b, 0.5)).toEqual({ lat: 11, lng: 72 });
    expect(lerpPoint(a, b, -1)).toEqual(a);
    expect(lerpPoint(a, b, 5)).toEqual(b);
  });
});

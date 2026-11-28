import { describe, expect, it } from 'vitest';
import { estimateStraight, formatDistance, formatDuration, shouldReroute, summaryText } from './route';

const a = { lat: 11.6855917, lng: 75.6553899 };

describe('formatting', () => {
  it('distance: metres under 1 km (rounded to 10), km above', () => {
    expect(formatDistance(4)).toBe('10 m');
    expect(formatDistance(347)).toBe('350 m');
    expect(formatDistance(2345)).toBe('2.3 km');
  });
  it('duration: at least 1 min, then h + min', () => {
    expect(formatDuration(10_000)).toBe('1 min');
    expect(formatDuration(8 * 60_000)).toBe('8 min');
    expect(formatDuration(60 * 60_000)).toBe('1 h');
    expect(formatDuration(95 * 60_000)).toBe('1 h 35 min');
  });
});

describe('shouldReroute', () => {
  it('first fix always routes', () => expect(shouldReroute(undefined, a, 0)).toBe(true));
  it('not before 20 s, even if the rider moved far', () => {
    expect(shouldReroute({ at: a, time: 0 }, { lat: a.lat + 0.01, lng: a.lng }, 10_000)).toBe(false);
  });
  it('not when the rider has hardly moved', () => {
    expect(shouldReroute({ at: a, time: 0 }, { lat: a.lat + 0.0005, lng: a.lng }, 60_000)).toBe(false); // ~55 m
  });
  it('yes after 20 s and 150 m+', () => {
    expect(shouldReroute({ at: a, time: 0 }, { lat: a.lat + 0.002, lng: a.lng }, 60_000)).toBe(true); // ~222 m
  });
});

describe('estimateStraight', () => {
  it('is longer than the straight line and flagged as an estimate', () => {
    const e = estimateStraight(a, { lat: a.lat + 0.01, lng: a.lng }); // ~1.11 km straight
    expect(e.kind).toBe('straight');
    expect(e.distanceMeters).toBeGreaterThan(1400);
    expect(e.distanceMeters).toBeLessThan(1500);
    expect(summaryText(e)).toMatch(/\(estimate\)$/);
  });
  it('road routes are not labelled as estimates', () => {
    expect(summaryText({ distanceMeters: 2300, durationMillis: 480_000, kind: 'road' })).toBe('2.3 km · about 8 min');
  });
});

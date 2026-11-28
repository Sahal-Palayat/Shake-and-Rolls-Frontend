import { describe, expect, it } from 'vitest';
import { trackingView } from './trackingStatus';

const base = { count: 1, gps: 'live' as const, connected: true, lastAckAt: 100_000, now: 103_000 };

describe('trackingView', () => {
  it('shows nothing when there is no active delivery', () => {
    expect(trackingView({ ...base, count: 0 })).toBeUndefined();
  });
  it('healthy: ok, says who sees it and how fresh', () => {
    const v = trackingView(base)!;
    expect(v.kind).toBe('ok');
    expect(v.text).toContain('the customer');
    expect(v.text).toContain('just now');
    expect(trackingView({ ...base, count: 3 })!.text).toContain('3 customers');
  });
  it('permission denied / GPS off are warnings with a retry', () => {
    expect(trackingView({ ...base, gps: 'denied' })).toMatchObject({ kind: 'warn', canRetry: true });
    expect(trackingView({ ...base, gps: 'unavailable' })).toMatchObject({ kind: 'warn', canRetry: true });
    expect(trackingView({ ...base, gps: 'unsupported' })).toMatchObject({ kind: 'warn', canRetry: false });
  });
  it('waiting for the first fix is idle, not an error', () => {
    expect(trackingView({ ...base, gps: 'locating' })!.kind).toBe('idle');
  });
  it('socket down: warns that nothing is being shared', () => {
    const v = trackingView({ ...base, connected: false })!;
    expect(v.kind).toBe('warn');
    expect(v.text).toContain('not being shared');
  });
  it('no ack yet is idle; a long gap since the last ack warns (phone locked / app in background)', () => {
    expect(trackingView({ ...base, lastAckAt: undefined })!.kind).toBe('idle');
    const v = trackingView({ ...base, now: 100_000 + 40_000 })!;
    expect(v.kind).toBe('warn');
    expect(v.text).toContain('paused');
  });
});

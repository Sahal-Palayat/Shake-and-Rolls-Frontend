import { describe, expect, it } from 'vitest';
import { OrderStatus } from '@/types/enums';
import { stepsFor } from '@/features/orders/status';
import { endStateFrom, reviewErrorKind, reviewProblem, statusInput } from './publicTracking';

describe('endStateFrom', () => {
  it('expired shows the server message and whether a review is still possible', () => {
    const e = endStateFrom(410, { code: 'expired', message: 'This tracking link has expired.', reviewAvailable: true });
    expect(e).toEqual({ kind: 'expired', text: 'This tracking link has expired.', reviewAvailable: true });
  });
  it('only `expired` can offer a review', () => {
    expect(endStateFrom(410, { code: 'revoked', reviewAvailable: true }).reviewAvailable).toBe(false);
    expect(endStateFrom(410, { code: 'expired' }).reviewAvailable).toBe(false);
  });
  it('maps each code, and anything unknown to `invalid`, with a clear fallback text', () => {
    expect(endStateFrom(410, { code: 'cancelled' }).kind).toBe('cancelled');
    expect(endStateFrom(410, { code: 'revoked' }).text).toMatch(/no longer active/);
    expect(endStateFrom(404, undefined)).toMatchObject({ kind: 'invalid' });
    expect(endStateFrom(500, { code: 'weird' }).kind).toBe('invalid');
    expect(endStateFrom(410, { code: 'expired' }).text).toMatch(/expired/);
  });
  it('status 0 is a network problem, not an expired link', () => {
    expect(endStateFrom(0, undefined).kind).toBe('network');
  });
});

describe('statusInput', () => {
  it('feeds the shared step list from the redacted timeline', () => {
    const steps = stepsFor(statusInput({ status: OrderStatus.OutForDelivery, timeline: [{ status: OrderStatus.Placed, at: '2026-01-01T10:00:00Z' }] }));
    expect(steps.find((s) => s.state === 'current')?.status).toBe(OrderStatus.OutForDelivery);
    expect(steps[0]).toMatchObject({ status: OrderStatus.Placed, state: 'done', at: '2026-01-01T10:00:00Z' });
  });
});

describe('review helpers', () => {
  it('needs a whole rating from 1 to 5', () => {
    for (const bad of [0, 6, 2.5, NaN]) expect(reviewProblem(bad)).toBeTruthy();
    for (const ok of [1, 2, 3, 4, 5]) expect(reviewProblem(ok)).toBeUndefined();
  });
  it('classifies the review errors', () => {
    expect(reviewErrorKind(409, { code: 'already_reviewed' })).toBe('already');
    expect(reviewErrorKind(409, { code: 'not_delivered' })).toBe('not_delivered');
    expect(reviewErrorKind(410, { code: 'review_closed' })).toBe('closed');
    expect(reviewErrorKind(410, { code: 'revoked' })).toBe('retry_token');
    expect(reviewErrorKind(500, undefined)).toBe('other');
  });
});

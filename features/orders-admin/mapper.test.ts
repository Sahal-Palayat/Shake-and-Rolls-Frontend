import { describe, expect, it } from 'vitest';
import { cancelPath, canReject, needsRider, statusTone } from './mapper';

describe('orders admin hints', () => {
  it('cancel path', () => {
    expect(cancelPath('placed')).toBe('normal');
    expect(cancelPath('accepted')).toBe('normal');
    for (const s of ['preparing', 'ready', 'assigned', 'rider_accepted', 'picked_up', 'out_for_delivery']) expect(cancelPath(s)).toBe('override');
    for (const s of ['delivered', 'rejected', 'cancelled']) expect(cancelPath(s)).toBeNull();
  });
  it('reject only while placed; rider needed from assigned on', () => {
    expect(canReject('placed')).toBe(true);
    expect(canReject('accepted')).toBe(false);
    expect(needsRider('assigned')).toBe(true);
    expect(needsRider('rider_accepted')).toBe(true);
    expect(needsRider('out_for_delivery')).toBe(true);
    expect(needsRider('ready')).toBe(false);
  });
  it('tones', () => {
    expect(statusTone('placed')).toBe('new');
    expect(statusTone('delivered')).toBe('closed');
    expect(statusTone('rider_accepted')).toBe('ready');
    expect(statusTone('out_for_delivery')).toBe('ready');
  });
});

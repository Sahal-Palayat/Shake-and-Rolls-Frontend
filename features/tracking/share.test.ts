import { describe, expect, it } from 'vitest';
import { smsHref, trackingMessage, whatsappHref } from './share';

const URL_ = 'https://yourdomain.com/track/AbC_-123';

describe('trackingMessage', () => {
  it('is exactly the agreed wording with the link on its own line', () => {
    expect(trackingMessage(URL_)).toBe(
      'Hi! Your order is on its way.\n\nTrack your delivery live here:\nhttps://yourdomain.com/track/AbC_-123\n\nYou can view the rider’s location and delivery status using this link.\n\nThank you for ordering!',
    );
  });
});

describe('share links', () => {
  it('WhatsApp: wa.me with no number and the encoded message', () => {
    const h = whatsappHref(URL_);
    expect(h.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(h.slice('https://wa.me/?text='.length))).toBe(trackingMessage(URL_));
    expect(h).not.toMatch(/wa\.me\/\d/);
  });
  it('SMS: native composer link with the encoded message', () => {
    const h = smsHref(URL_);
    expect(h.startsWith('sms:?&body=')).toBe(true);
    expect(decodeURIComponent(h.slice('sms:?&body='.length))).toBe(trackingMessage(URL_));
  });
  it('line breaks and the link survive encoding (no raw newline or space in the href)', () => {
    for (const h of [whatsappHref(URL_), smsHref(URL_)]) {
      expect(h).not.toMatch(/[\s]/);
      expect(h).toContain('%0A');
      expect(h).toContain(encodeURIComponent(URL_));
    }
  });
});

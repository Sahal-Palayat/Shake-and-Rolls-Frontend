/**
 * Manual sharing of a tracking link. No WhatsApp API, no SMS gateway: we only build links, the phone's OS opens
 * the app with the message already typed and the person presses Send themselves.
 * Pure (no React, no browser APIs) so it is unit tested.
 */

export function trackingMessage(url: string): string {
  return [
    'Hi! Your order is on its way.',
    '',
    'Track your delivery live here:',
    url,
    '',
    'You can view the rider’s location and delivery status using this link.',
    '',
    'Thank you for ordering!',
  ].join('\n');
}

/** wa.me with no phone number: WhatsApp (or the OS) lets the sender pick the chat. We never try to detect WhatsApp. */
export const whatsappHref = (url: string): string => `https://wa.me/?text=${encodeURIComponent(trackingMessage(url))}`;

/**
 * Opens the device's own SMS composer. `sms:?&body=` is the form that both Android and iOS accept
 * (Android wants `?body=`, older iOS wants `&body=`; this satisfies both).
 */
export const smsHref = (url: string): string => `sms:?&body=${encodeURIComponent(trackingMessage(url))}`;

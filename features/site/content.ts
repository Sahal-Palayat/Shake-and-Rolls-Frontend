import { BRAND } from './brand';

/** Words used by the header, footer and announcement bar. Offers here are editorial copy, not backend data yet:
 *  change them in this file (or wire them to the admin later). */
export const ANNOUNCEMENTS = [
  { id: 'wed', highlight: '₹1', text: 'Wednesday: first 10 orders' },
  { id: 'free', text: 'Free delivery on bigger orders' },
  { id: 'pay', text: 'Pay by UPI, card or cash on delivery' },
  { id: 'fresh', text: 'Made fresh to order' },
] as const;

export const NAV_SECTIONS = [
  { id: 'menu', label: 'Menu' },
  { id: 'offers', label: 'Offers' },
  { id: 'combo', label: 'Combos' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'about', label: 'About' },
] as const;

export const SITE_COPY = {
  announcementsLabel: 'Announcements',
  navLabel: 'Main',
  homeLabel: `${BRAND.name} home`,
  searchLabel: 'Search the menu',
  searchClose: 'Close search',
  searchPlaceholder: 'Search rolls, shakes, fries…',
  searchEmpty: 'No match. Try a shorter word.',
  wishlistLabel: 'Saved items',
  wishlistEmpty: 'Tap the heart on any item to save it',
  accountLabel: 'Your orders',
  cartLabel: 'Open cart',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  mobileMenuLabel: 'Site menu',
  fabAction: 'View cart',
  footerAlertTitle: 'Get the Wednesday alert',
  footerPhoneLabel: 'Mobile number',
  footerPhonePlaceholder: 'Mobile number',
  footerConsent: 'I agree to receive offers on SMS and WhatsApp. I can opt out any time.',
  footerSubmit: 'Notify me',
  footerMenuTitle: 'Menu',
  footerBrandTitle: BRAND.name,
  footerTagline: 'Rolls · Shakes · Loaded Fries · Burgers',
  phoneError: 'Enter a 10-digit mobile number',
  consentError: 'Tick the box to agree to offer messages',
  // Honest until an SMS/WhatsApp provider and a subscribers endpoint exist: the number is checked, not stored.
  alertSaved: 'Noted. Alerts go live with the SMS setup.',
} as const;

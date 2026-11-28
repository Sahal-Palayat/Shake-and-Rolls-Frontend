import type { Metadata } from 'next';
import { BRAND } from './brand';

/** Public origin of the customer site. Set NEXT_PUBLIC_SITE_URL in production (no trailing slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3001').replace(/\/+$/, '');

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Metadata for an indexable page. The root layout supplies the title template, site name and images. */
/** A page's own openGraph/twitter objects replace the root ones, so the shared image is repeated here. */
const SHARE_IMAGE = [{ url: '/opengraph-image.jpg', width: 1200, height: 630, alt: BRAND.name }];

export function pageMetadata(o: { title?: string; absoluteTitle?: string; description?: string; path: string }): Metadata {
  const shown = o.absoluteTitle ?? o.title ?? `${BRAND.name} | ${BRAND.tagline}`;
  const description = o.description ?? BRAND.description;
  return {
    ...(o.absoluteTitle ? { title: { absolute: o.absoluteTitle } } : o.title ? { title: o.title } : {}),
    description,
    alternates: { canonical: o.path },
    openGraph: { type: 'website', url: o.path, siteName: BRAND.name, locale: BRAND.locale, title: shown, description, images: SHARE_IMAGE },
    twitter: { card: 'summary_large_image', title: shown, description, images: ['/twitter-image.jpg'] },
  };
}

/** Metadata for a private page (cart, checkout, orders, staff, rider): not indexed, links not followed. */
export const privateMetadata = (title: string): Metadata => ({ title, robots: { index: false, follow: false } });

/** schema.org description of the shop. Only facts we know; add address, phone and opening hours when they are decided. */
export function shopJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FastFoodRestaurant',
    name: BRAND.name,
    url: SITE_URL,
    description: BRAND.description,
    image: absoluteUrl('/opengraph-image.jpg'),
    logo: absoluteUrl(BRAND.logoSeo),
    servesCuisine: ['Rumali rolls', 'Milkshakes', 'Loaded fries', 'Burgers'],
    paymentAccepted: 'UPI, Credit card, Debit card, Cash on delivery',
    hasMenu: absoluteUrl('/menu'),
    potentialAction: {
      '@type': 'OrderAction',
      target: { '@type': 'EntryPoint', urlTemplate: absoluteUrl('/menu'), actionPlatform: ['http://schema.org/DesktopWebPlatform', 'http://schema.org/MobileWebPlatform'] },
      deliveryMethod: ['http://purl.org/goodrelations/v1#DeliveryModeOwnFleet', 'http://purl.org/goodrelations/v1#DeliveryModePickUp'],
    },
  };
}

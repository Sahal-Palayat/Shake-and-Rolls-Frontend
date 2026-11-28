/**
 * Brand constants. One place to change the name, the logo files and the SEO copy.
 *
 * LOGOS live in /public/brand (optimised from the three artboards in /public/logo):
 *   logo-on-orange(.png|-sm.png)  cream letters, orange outline. For ORANGE backgrounds (header, loader, search, footer).
 *   logo-sticker(.png|-sm.png)    orange letters, cream outline. For LIGHT backgrounds, cards and login screens.
 *   logo-orange(.png|-sm.png)     orange letters, no outline. For compact headers on light backgrounds (staff, rider).
 *   logo-ghost.png                cream hairline outline of the lettering, used as the hero backdrop.
 * "-sm" is 480px wide for small slots, the plain file is 1200px wide for big ones. Width and height are the real pixel
 * sizes so the browser can reserve space before the file arrives.
 */
const logo = (src: string, width: number, height: number) => ({ src, alt: 'Shake & Rolls', width, height });

export const BRAND = {
  name: 'shakesnrolls',
  /** Display name used in headings and alt text. */
  displayName: 'Shake & Rolls',
  tagline: 'Rumali rolls, shakes and loaded fries, delivered',
  description:
    'Order rumali rolls, thick shakes, loaded fries and burgers from shakesnrolls. Made fresh to order and delivered by our own riders. Pay by UPI, card or cash on delivery.',
  keywords: ['shakesnrolls', 'rumali roll', 'milkshake', 'loaded fries', 'burger', 'food delivery', 'order online'],
  /** Header and search overlay (orange background). */
  logo: logo('/brand/logo-on-orange-sm.png', 480, 326),
  /** Loader and footer (orange background, big). */
  logoLarge: logo('/brand/logo-on-orange.png', 1200, 814),
  /** Staff and rider headers (light background, small). */
  logoLight: logo('/brand/logo-orange-sm.png', 480, 315),
  /** Login cards and anywhere the logo sits on a card (light background, big). */
  logoSticker: logo('/brand/logo-sticker.png', 1200, 814),
  /** Hero backdrop outline. Decorative only. */
  logoGhost: { src: '/brand/logo-ghost.png', width: 1600, height: 1049 },
  /** Used for structured data (search engines want a logo on a solid, light background). */
  logoSeo: '/brand/logo-sticker.png',
  themeColor: '#FF5A01',
  backgroundColor: '#FFF6EA',
  locale: 'en_IN',
} as const;

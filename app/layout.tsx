import type { Metadata, Viewport } from 'next';
import '@/ui/theme/tokens.css';
import '@/ui/theme/global.css';
import { fontVariables } from '@/ui/theme/fonts';
import { MotionRoot } from '@/ui/theme/MotionRoot';
import { BRAND } from '@/features/site/brand';
import { SITE_URL } from '@/features/site/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} | ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
  applicationName: BRAND.name,
  keywords: [...BRAND.keywords],
  authors: [{ name: BRAND.name }],
  creator: BRAND.name,
  formatDetection: { telephone: false, address: false, email: false },
  // Pages set their own canonical and Open Graph url. The Open Graph and Twitter images come from app/opengraph-image.jpg and app/twitter-image.jpg.
  openGraph: { type: 'website', siteName: BRAND.name, locale: BRAND.locale, title: `${BRAND.name} | ${BRAND.tagline}`, description: BRAND.description },
  twitter: { card: 'summary_large_image', title: `${BRAND.name} | ${BRAND.tagline}`, description: BRAND.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: BRAND.themeColor,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={fontVariables}>
      <body>
        <MotionRoot>{children}</MotionRoot>
      </body>
    </html>
  );
}

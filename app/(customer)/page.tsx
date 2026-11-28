import type { Metadata } from 'next';
import { HomeContainer } from '@/features/home/HomeContainer';
import { BRAND } from '@/features/site/brand';
import { pageMetadata, shopJsonLd } from '@/features/site/seo';

export const metadata: Metadata = pageMetadata({
  absoluteTitle: `${BRAND.name} | ${BRAND.tagline}`,
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(shopJsonLd()).replace(/</g, '\\u003c') }} />
      <HomeContainer />
    </>
  );
}

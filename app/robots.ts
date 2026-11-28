import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/features/site/seo';

/** Public pages are open; everything personal or internal is not crawled. (Those pages also send noindex.) */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/staff', '/rider', '/track/', '/checkout', '/cart', '/orders', '/api/'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

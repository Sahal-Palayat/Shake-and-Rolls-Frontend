import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/features/site/seo';

/** Only pages worth finding in search. Menu items are loaded live from the backend and have no pages of their own yet. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/menu'), changeFrequency: 'daily', priority: 0.9 },
  ];
}

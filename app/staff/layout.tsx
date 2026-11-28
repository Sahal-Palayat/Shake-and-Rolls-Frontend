import type { Metadata } from 'next';
import { privateMetadata } from '@/features/site/seo';

export const metadata: Metadata = privateMetadata('Staff');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';
import { MenuContainer } from '@/features/menu/MenuContainer';
import { pageMetadata } from '@/features/site/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Menu',
  description: 'Browse the full shakesnrolls menu: rumali rolls, thick shakes, loaded fries and burgers. Search, filter veg and order online for delivery or pickup.',
  path: '/menu',
});

export default function MenuPage() {
  return <MenuContainer />;
}

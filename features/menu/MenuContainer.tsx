'use client';

import { MenuScreen } from '@/ui/menu/MenuScreen';
import { useMenuScreen } from './useMenuScreen';

export function MenuContainer() {
  return <MenuScreen {...useMenuScreen()} />;
}

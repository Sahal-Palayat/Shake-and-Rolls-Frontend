'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { CartDrawer } from '@/ui/cart/CartDrawer';
import { ItemSheet } from '@/ui/cart/ItemSheet';
import type { CartBarProps } from '@/ui/cart/CartBar';
import { useCartDrawer } from '@/features/cart/useCartDrawer';
import { useHydrated } from '@/features/common/useHydrated';
import type { MenuCategory, MenuItem } from '@/features/menu/menu';
import { useItemSheet } from '@/features/menu/useItemSheet';
import { useMenuData } from '@/features/menu/useMenuData';
import { showToast } from '@/features/site/toastStore';

export type Storefront = {
  categories: MenuCategory[];
  /** Everything including categories the menu pages hide (the preview's add-ons). Used by the combo builder. */
  comboCategories: MenuCategory[];
  /** True while the frontend preview menu stands in for the backend. Not orderable. */
  isPreview: boolean;
  items: Map<string, MenuItem>;
  isLoading: boolean;
  error?: string;
  retry: () => void;
  /** Opens the "customise and add" sheet for an item. */
  openItem: (item: MenuItem) => void;
  /** Adds straight away when there is nothing to choose, otherwise opens the sheet. */
  quickAdd: (item: MenuItem) => void;
  cartBar?: CartBarProps;
};

const Ctx = createContext<Storefront | null>(null);

/**
 * Loads the menu once for every customer page and owns the two overlays that any page can open:
 * the item options sheet and the cart drawer. Products always come from the backend (GET /api/menu).
 */
export function StorefrontProvider({ children }: { children: ReactNode }) {
  const menu = useMenuData();
  const hydrated = useHydrated();
  const sheet = useItemSheet(menu.items, (name) => showToast(`${name} added to cart`));
  const { cartBar, drawer } = useCartDrawer(menu.items);
  const value: Storefront = {
    categories: menu.categories,
    comboCategories: menu.allCategories,
    isPreview: menu.isPreview,
    items: menu.items,
    isLoading: menu.isLoading,
    error: menu.error,
    retry: menu.retry,
    openItem: sheet.open,
    quickAdd: sheet.quickAdd,
    cartBar: hydrated ? cartBar : undefined,
  };
  return (
    <Ctx.Provider value={value}>
      {children}
      {sheet.props ? <ItemSheet {...sheet.props} /> : null}
      {hydrated && drawer ? <CartDrawer {...drawer} /> : null}
    </Ctx.Provider>
  );
}

export function useStorefront(): Storefront {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStorefront must be used inside <StorefrontProvider>');
  return v;
}

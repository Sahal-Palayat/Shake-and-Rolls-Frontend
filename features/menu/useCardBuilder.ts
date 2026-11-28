import type { MenuItemCardProps } from '@/ui/menu/MenuItemCard';
import { quantityOfItem } from '@/features/cart/cart';
import { useCartLines } from '@/features/cart/cartStore';
import { formatPaise } from '@/features/common/format';
import { useHydrated } from '@/features/common/useHydrated';
import { useStorefront } from '@/features/storefront/StorefrontProvider';
import { toggleWish, useWishlist } from '@/features/wishlist/wishlistStore';
import type { MenuItem } from './menu';

/** Turns a backend menu item into the props of a product card. Used by the home page and the menu page. */
export function useCardBuilder(): (i: MenuItem) => MenuItemCardProps {
  const store = useStorefront();
  const hydrated = useHydrated();
  const lines = useCartLines();
  const saved = useWishlist();
  return (i) => {
    const inCart = quantityOfItem(lines, i.id);
    const hasOptions = i.optionGroups.length > 0;
    return {
      id: i.id,
      name: i.name,
      description: i.description ?? '',
      priceLabel: hasOptions ? `From ${formatPaise(i.pricePaise)}` : formatPaise(i.pricePaise),
      imageUrl: i.imageUrl,
      imageFallback: i.name.charAt(0).toUpperCase(),
      isVeg: i.isVeg,
      vegLabel: i.isVeg ? 'Veg' : 'Non-veg',
      isAvailable: i.isAvailable,
      soldOutLabel: 'Sold out',
      inCartLabel: hydrated && inCart ? `${inCart} in cart` : undefined,
      addLabel: hasOptions ? 'Customise' : 'Add',
      addAriaLabel: hasOptions ? `Customise ${i.name}` : `Add ${i.name} to cart`,
      onOpen: () => store.openItem(i),
      onAdd: () => store.quickAdd(i),
      save: { isSaved: hydrated && saved.includes(i.id), label: `Save ${i.name}`, onToggle: () => void toggleWish(i.id) },
    };
  };
}

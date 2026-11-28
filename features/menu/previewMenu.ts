import type { MenuCategory, MenuItem } from './menu';

/**
 * PREVIEW MENU. A frontend stand-in for GET /api/menu so every section of the design (rolls, shakes, loaded fries,
 * burgers, the combo builder) is visible before the backend menu is filled in. Products are the ones from the approved HTML.
 *
 * When it is used: only when the backend returns no categories, or cannot be reached. The moment the backend has a menu,
 * the real one replaces this automatically. Set NEXT_PUBLIC_MENU_FALLBACK=off to switch the preview off completely.
 *
 * It is NOT orderable: ids start with "preview-", so the server never sees them. The cart shows them (so the UI can be
 * tried) but checkout stays locked, see useQuote / useCartDrawer.
 */
export const PREVIEW_PREFIX = 'preview-';
export const isPreviewId = (id: string) => id.startsWith(PREVIEW_PREFIX);

/** Shown wherever ordering is blocked because the menu is only a preview. */
export const PREVIEW_ORDER_NOTICE = 'This is a preview menu. Ordering opens soon.';

/** The backend is the source of truth. This only decides whether the preview may stand in for it. */
export const isPreviewEnabled = () => process.env.NEXT_PUBLIC_MENU_FALLBACK !== 'off';

/** The add-ons category exists only to feed the combo builder's last step, so the menu pages hide it. */
export const PREVIEW_ADDONS_ID = `${PREVIEW_PREFIX}cat-addons`;

type Def = { id: string; name: string; desc: string; rupees: number; veg: boolean; image?: string };

const item = (cat: string, order: number, d: Def): MenuItem => ({
  id: `${PREVIEW_PREFIX}${d.id}`,
  categoryId: cat,
  name: d.name,
  description: d.desc,
  pricePaise: d.rupees * 100,
  imageUrl: d.image,
  isVeg: d.veg,
  isAvailable: true,
  sortOrder: order,
  optionGroups: [],
});

const category = (id: string, name: string, order: number, defs: Def[]): MenuCategory => {
  const cid = `${PREVIEW_PREFIX}cat-${id}`;
  return { id: cid, name, sortOrder: order, items: defs.map((d, i) => item(cid, i, d)) };
};

export const PREVIEW_MENU: MenuCategory[] = [
  category('rolls', 'Rumali Rolls', 0, [
    { id: 'chilli-roll', name: 'Rumali Chilli Roll', desc: 'Fiery chilli chicken, onions and mint mayo in rumali.', rupees: 139, veg: false, image: '/images/menu/chilli-roll.jpg' },
    { id: 'tikka-roll', name: 'Chicken Tikka Rumali', desc: 'Charred tikka, pickled onion and green chutney.', rupees: 149, veg: false, image: '/images/menu/tikka-roll.jpg' },
    { id: 'paneer-roll', name: 'Paneer Chilli Rumali', desc: 'Crisp paneer tossed in chilli garlic, rolled tight.', rupees: 129, veg: true, image: '/images/menu/paneer-roll.jpg' },
  ]),
  category('shakes', 'Shakes', 1, [
    { id: 'vanilla-shake', name: 'Classic Vanilla Shake', desc: 'Thick vanilla blended with ice cream.', rupees: 99, veg: true, image: '/images/menu/vanilla-shake.jpg' },
    { id: 'kesar-shake', name: 'Kesar Pista Shake', desc: 'Saffron, pistachio and cold milk.', rupees: 129, veg: true, image: '/images/menu/kesar-shake.jpg' },
    { id: 'choco-shake', name: 'Double Chocolate Shake', desc: 'Cocoa, chocolate sauce, more chocolate.', rupees: 119, veg: true, image: '/images/menu/choco-shake.jpg' },
  ]),
  category('fries', 'Loaded Fries', 2, [
    { id: 'loaded-fries', name: 'Loaded Chicken Fries', desc: 'Fried chicken bites, creamy sauce, herbs.', rupees: 169, veg: false, image: '/images/menu/loaded-fries.jpg' },
    { id: 'peri-fries', name: 'Peri Peri Fries', desc: 'Crisp fries dusted in peri peri spice.', rupees: 89, veg: true, image: '/images/menu/peri-fries.jpg' },
  ]),
  category('burgers', 'Burgers', 3, [
    { id: 'crispy-burger', name: 'Crispy Chicken Burger', desc: 'Crunchy fillet, lettuce and house sauce.', rupees: 149, veg: false, image: '/images/menu/burger.svg' },
    { id: 'smash-burger', name: 'Double Smash Burger', desc: 'Two patties, cheese and caramelised onion.', rupees: 189, veg: false, image: '/images/menu/burger.svg' },
  ]),
];

export const PREVIEW_ADDONS: MenuCategory = {
  id: PREVIEW_ADDONS_ID,
  name: 'Add-ons',
  sortOrder: 4,
  items: [
    item(PREVIEW_ADDONS_ID, 0, { id: 'extra-cheese', name: 'Extra cheese', desc: 'A generous cheese slice or sauce on the side.', rupees: 30, veg: true }),
    item(PREVIEW_ADDONS_ID, 1, { id: 'dip-trio', name: 'Dip trio', desc: 'Three house dips.', rupees: 40, veg: true }),
  ],
};

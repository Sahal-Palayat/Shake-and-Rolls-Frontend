/**
 * Editorial words and pictures for the home page. Products, prices, categories and availability are NOT here:
 * those always come from the backend (GET /api/menu). Everything below is brand copy you can edit freely.
 */

export const HERO = {
  ariaLabel: 'Welcome',
  headline: [['Rolled', 'fresh.'], ['Shaken', 'loud.']],
  lead: 'Rumali rolls wrapped hot, thick shakes, loaded fries and burgers, packed in orange and brought to your door by our own riders.',
  primaryCta: 'Order now',
  secondaryCta: 'Explore the menu',
  perks: [
    { id: 'riders', icon: 'bike', label: 'Our own delivery riders' },
    { id: 'pay', icon: 'card', label: 'UPI, cards & cash on delivery' },
    { id: 'fresh', icon: 'flame', label: 'Made fresh to order' },
  ],
  photoRoll: { src: '/images/home/roll.jpg', width: 1344, height: 752, alt: 'A rumali chilli roll held in a tear-here wrapper' },
  photoShakes: { src: '/images/home/shakes.jpg', width: 1600, height: 892, alt: 'Two milkshakes on an orange tray' },
  sticker: { big: '₹1', small: ['Wednesday', 'special'] },
} as const;

/** Shown in the word marquee until the menu has loaded, or if it is empty. */
export const MARQUEE_FALLBACK = ['Rumali Rolls', 'Shakes', 'Loaded Fries', 'Burgers'];

/**
 * One reel panel per kind of food, always shown. `eyebrow` is used until the backend menu has a category whose name
 * matches `match`; then the category's own name (and its first photo, for panels without one) take over.
 */
export const REEL_PANELS = [
  {
    id: 'rolls',
    eyebrow: 'Rumali Rolls',
    match: /roll|wrap/i,
    title: ['Thin. Hot.', 'Tear here.'],
    text: 'Paper-thin rumali bread rolled tight around spiced fillings, sealed in our tear-here wrapper so it stays hot all the way.',
    image: { src: '/images/home/roll.jpg', width: 1344, height: 752, alt: 'Rumali chilli roll and its wrapper' },
  },
  {
    id: 'shakes',
    eyebrow: 'Shakes',
    match: /shake/i,
    title: ['Thick enough to stand a straw.'],
    text: 'Blended to order and poured into our cream cups: classics, chocolate and seasonal pours.',
    image: { src: '/images/home/shakes.jpg', width: 1600, height: 892, alt: 'Milkshakes in branded cups' },
  },
  {
    id: 'fries',
    eyebrow: 'Loaded Fries',
    match: /fries|fry/i,
    title: ['Fries, but overloaded.'],
    text: 'Crisp fries buried under fried chicken, creamy sauce and herbs, served in our wave-print bowl.',
    image: { src: '/images/home/fries.jpg', width: 1600, height: 900, alt: 'Loaded fries with fried chicken in a bowl' },
  },
  {
    id: 'burgers',
    eyebrow: 'Burgers',
    match: /burger/i,
    title: ['Stacked &', 'saucy.'],
    text: 'Soft buns, juicy patties and our house sauces, the newest addition to the counter.',
    image: undefined,
  },
] as const;

export const BURGER_ART = {
  paths: [
    'M30 70c0-35 30-55 70-55s70 20 70 55Z',
    'M70 38l4 3M100 30v5M128 40l-4 3M86 52l3 2M116 52l-3 2',
    'M22 84c12 8 20-6 32 2s20-6 32 2 20-6 32 2 20-6 32 2 20-6 28 0',
    'M30 128h140l-14 12-8-8-10 10',
    'M30 146h140c0 12-10 18-20 18H50c-10 0-20-6-20-18Z',
  ],
  rect: { x: 26, y: 96, width: 148, height: 24, rx: 12 },
  caption: 'Photo coming soon',
} as const;

export const MENU_SECTION = {
  eyebrow: 'Menu',
  title: 'Pick your order',
  tabsLabel: 'Filter menu',
  allLabel: 'All',
  loadingLabel: 'Loading the menu',
  emptyText: 'Nothing here yet. Check back soon.',
  retryLabel: 'Try again',
  fullMenuLabel: 'Search and filter the full menu',
  fullMenuHref: '/menu',
  soldOut: 'Sold out',
} as const;

/** The Wednesday deal is marketing copy and a countdown for now. It is not enforced by the backend. */
export const WEDNESDAY = {
  weekday: 3, // Wednesday
  startHour: 16,
  endHour: 23,
  slots: 10,
  eyebrow: 'Offers',
  title: ['Wednesday deal.', 'First 10 orders.'],
  text: "Every Wednesday the first ten successful orders get the featured item for one rupee. When the counter hits ten, it's gone till next week.",
  openLabel: 'Opens Wednesday, 4:00 PM',
  liveLabel: 'Live now. Ends 11:00 PM tonight',
  claimsLabel: '10 of 10 claims open',
  remindLabel: 'Remind me',
  claimLabel: 'Claim for ₹1',
  claimSoon: 'Claims are checked on our server once ordering goes live',
  secondaryLabel: 'Build a combo',
  rules: ['One claim per customer, verified by mobile number.', 'Limit, product and timing are set by the admin each week.'],
  units: ['days', 'hours', 'min', 'sec'],
} as const;

/**
 * Combo builder. Combos come from the backend (GET /api/combos, managed by the admin) and the server applies the discount.
 * If the backend has no combo yet, `steps` below build one from the menu categories (no discount, items added together).
 */
export const COMBO = {
  eyebrow: 'Student combos',
  title: 'Build your combo',
  text: 'Pick a roll, a shake and fries. The price comes from the live menu, and everything lands in your cart together.',
  savingText: (pct: number) => `Pick a roll, a shake and fries. The price updates as you go, and students save ${pct}%.`,
  choicesLabel: 'Choose a combo',
  steps: [
    { id: 'roll', noun: 'roll', match: /roll|wrap/i, isOptional: false },
    { id: 'shake', noun: 'shake', match: /shake/i, isOptional: false },
    { id: 'fries', noun: 'fries', match: /fries|fry/i, isOptional: true },
    { id: 'extra', noun: 'add-on', match: /add.?on|dip|extra|side/i, isOptional: true },
  ],
  /** Shown on screen only for the frontend preview menu, so the design can be judged. Real discounts come from the server. */
  previewDiscountPercent: 15,
  maxOptions: 6,
  noneLabel: 'None',
  billTitle: 'Your combo',
  billEmpty: 'Pick your items',
  savingsLabel: (pct: number) => `Combo savings (${pct}%)`,
  saveText: (amount: string) => `You save ${amount}`,
  addLabel: 'Add combo to cart',
  addedToast: 'Combo added to cart',
} as const;

export const STORE = {
  image: { src: '/images/home/storefront.jpg', width: 1600, height: 900, alt: 'Illustration of the counter at night with customers on yellow stools' },
  title: 'Glows orange after dark.',
  text: 'Counter seats, quick takeaway, and a delivery crew that works for us, not an aggregator.',
} as const;

export const DELIVERY = {
  eyebrow: 'Delivery',
  title: 'From our kitchen to your door',
  steps: [
    { id: 'placed', icon: 'bag', title: 'Order placed', text: 'Pay by UPI, card or cash on delivery.' },
    { id: 'preparing', icon: 'pan', title: 'Preparing', text: 'Rolled, shaken and fried when you order.' },
    { id: 'out', icon: 'bike', title: 'Out for delivery', text: 'Our rider picks up and heads your way.' },
    { id: 'done', icon: 'check', title: 'Delivered', text: 'Hot, sealed and tracked to your door.' },
  ],
} as const;

export const ABOUT = {
  eyebrow: 'About us',
  title: 'Same orange, every order.',
  text: 'From the cap to the cup to the wrapper, everything at shakesnrolls is built to feel like one brand: fun to look at, honest on price and quick on the counter.',
  image: { src: '/images/home/crew.jpg', width: 1600, height: 900, alt: 'A team member in an orange cap and polo' },
  values: [
    { id: 'taste', title: 'Taste first', text: "Recipes we'd eat every day." },
    { id: 'price', title: 'Fair prices', text: 'Straight pricing, no surprises at checkout.' },
    { id: 'riders', title: 'Our riders', text: 'Delivery we run ourselves.' },
  ],
} as const;

export const LOADER_LABEL = 'Loading';

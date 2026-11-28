import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { HomePageProps } from '@/ui/home/HomePage';
import type { ReelPanelProps } from '@/ui/home/FoodReel';
import { BRAND } from '@/features/site/brand';
import { registerHome, scrollToSection, siteBus } from '@/features/site/siteBus';
import { showToast } from '@/features/site/toastStore';
import { useCardBuilder } from '@/features/menu/useCardBuilder';
import { useStorefront } from '@/features/storefront/StorefrontProvider';
import { ABOUT, BURGER_ART, DELIVERY, HERO, MARQUEE_FALLBACK, MENU_SECTION, REEL_PANELS, STORE, WEDNESDAY } from './content';
import { useCombo } from './useCombo';
import { useHomeMotion } from './useHomeMotion';
import { useWednesdayCountdown } from './useWednesday';

/** Everything the home page needs. Products, prices and categories come from the backend through the storefront. */
export function useHome(): HomePageProps {
  const router = useRouter();
  const store = useStorefront();
  const card = useCardBuilder();
  const countdown = useWednesdayCountdown();
  const combo = useCombo(store.comboCategories, store.isPreview, store.isLoading);
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeCat, setActiveCat] = useState<string>('all');

  // If the selected category disappears from the menu, fall back to "All".
  const activeExists = activeCat === 'all' || store.categories.some((c) => c.id === activeCat);
  const cat = activeExists ? activeCat : 'all';
  const items = store.categories.filter((c) => cat === 'all' || c.id === cat).flatMap((c) => c.items);

  const selectCategory = (id: string) => setActiveCat(id);
  const scrollMenu = () => scrollToSection('menu');

  // Hand the shell (search, footer links) a way to switch tabs from outside this page.
  const selectRef = useRef(selectCategory);
  selectRef.current = selectCategory;
  useEffect(() => {
    const handlers = { selectCategory: (id: string) => selectRef.current(id) };
    const off = registerHome(handlers);
    return off;
  }, []);

  // Every food panel is always shown (it is brand copy, like the approved design). When the menu has a matching
  // category the panel takes its name and photo and its button opens that tab; otherwise the button opens the whole menu.
  const panels: ReelPanelProps[] = REEL_PANELS.map((def) => {
    const category = store.categories.find((c) => def.match.test(c.name));
    const photo = category?.items.find((i) => i.imageUrl && !i.imageUrl.endsWith('.svg'))?.imageUrl;
    const name = category?.name ?? def.eyebrow;
    const image = def.image ?? (photo ? { src: photo, width: 1600, height: 1000, alt: `${name} at ${BRAND.name}` } : undefined);
    return {
      id: def.id,
      eyebrow: name,
      title: def.title,
      text: def.text,
      button: {
        label: `See ${name.toLowerCase()}`,
        href: '#menu',
        onClick: () => {
          selectCategory(category ? category.id : 'all');
          scrollMenu();
        },
      },
      image,
      art: image ? undefined : BURGER_ART,
    };
  });

  const words = store.categories.length ? store.categories.map((c) => c.name) : MARQUEE_FALLBACK;
  const isReady = !store.isLoading;
  useHomeMotion(rootRef, { layoutKey: `${panels.length}:${combo.steps.length}:${isReady}`, cardsKey: `${cat}:${items.length}:${isReady}`, isLiveDeal: countdown.isLive });

  const message = store.error
    ? { text: store.error, actionLabel: MENU_SECTION.retryLabel, onAction: store.retry }
    : !store.isLoading && items.length === 0
      ? { text: MENU_SECTION.emptyText }
      : undefined;

  return {
    rootRef,
    loader: { logo: { ...BRAND.logoLarge } },
    hero: {
      ariaLabel: HERO.ariaLabel,
      headline: HERO.headline,
      lead: HERO.lead,
      primaryCta: { label: HERO.primaryCta, href: '#menu', onClick: scrollMenu },
      secondaryCta: { label: HERO.secondaryCta, href: '#reel', onClick: () => scrollToSection(panels.length ? 'reel' : 'menu') },
      perks: HERO.perks,
      photoRoll: HERO.photoRoll,
      photoShakes: HERO.photoShakes,
      sticker: HERO.sticker,
      ghost: { ...BRAND.logoGhost },
    },
    marquee: { words },
    reel: { ariaLabel: 'Our food', panels },
    menu: {
      eyebrow: MENU_SECTION.eyebrow,
      title: MENU_SECTION.title,
      tabsLabel: MENU_SECTION.tabsLabel,
      tabs: store.categories.length
        ? [{ id: 'all', label: MENU_SECTION.allLabel, isActive: cat === 'all', onSelect: () => selectCategory('all') }, ...store.categories.map((c) => ({ id: c.id, label: c.name, isActive: cat === c.id, onSelect: () => selectCategory(c.id) }))]
        : [],
      items: items.map(card),
      isLoading: store.isLoading,
      loadingLabel: MENU_SECTION.loadingLabel,
      message,
      fullMenu: { label: MENU_SECTION.fullMenuLabel, href: MENU_SECTION.fullMenuHref, onClick: () => router.push(MENU_SECTION.fullMenuHref) },
    },
    wednesday: {
      eyebrow: WEDNESDAY.eyebrow,
      title: WEDNESDAY.title,
      text: WEDNESDAY.text,
      countdown: { label: 'Time until the Wednesday deal', days: countdown.days, hours: countdown.hours, minutes: countdown.minutes, seconds: countdown.seconds, units: WEDNESDAY.units, statusLabel: countdown.statusLabel },
      slots: { count: WEDNESDAY.slots, claimsLabel: WEDNESDAY.claimsLabel },
      primary: {
        label: countdown.isLive ? WEDNESDAY.claimLabel : WEDNESDAY.remindLabel,
        onClick: () => {
          if (countdown.isLive) return showToast(WEDNESDAY.claimSoon);
          scrollToSection('contact');
          setTimeout(() => siteBus.focusAlert?.(), 1300);
        },
      },
      secondary: { label: WEDNESDAY.secondaryLabel, href: '#combo', onClick: () => scrollToSection('combo') },
      rules: WEDNESDAY.rules,
    },
    combo,
    storeDelivery: { store: STORE, delivery: DELIVERY },
    about: ABOUT,
  };
}


import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { CustomerShellProps } from '@/ui/customer/CustomerShell';
import { itemCount } from '@/features/cart/cart';
import { cartActions, useCartLines } from '@/features/cart/cartStore';
import { useHydrated } from '@/features/common/useHydrated';
import { formatPaise } from '@/features/common/format';
import { normalizeIndianMobile } from '@/features/common/phone';
import { BRAND } from '@/features/site/brand';
import { ANNOUNCEMENTS, NAV_SECTIONS, SITE_COPY } from '@/features/site/content';
import { scrollToSection, siteBus } from '@/features/site/siteBus';
import { showToast, useToast } from '@/features/site/toastStore';
import { useScrolled } from '@/features/site/useScrolled';
import { useStorefront } from '@/features/storefront/StorefrontProvider';
import { useWishlist } from '@/features/wishlist/wishlistStore';

const plainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0); // let "open in new tab" work
const norm = (s: string) => s.toLocaleLowerCase('en-IN');

/** Everything the site shell (header, search, mobile menu, footer, toast, cart pill) needs. */
export function useCustomerShell(): Omit<CustomerShellProps, 'children'> {
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const isHome = pathname === '/';
  const store = useStorefront();
  const hydrated = useHydrated();
  const lines = useCartLines();
  const wish = useWishlist();
  const toast = useToast();
  const isCompact = useScrolled(40);

  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const phoneRef = useRef<HTMLInputElement>(null);

  // The cart badge pops each time the count goes up.
  const count = hydrated ? itemCount(lines) : 0;
  const [bumpKey, setBumpKey] = useState(0);
  const lastCount = useRef(0);
  useEffect(() => {
    if (count > lastCount.current) setBumpKey((k) => k + 1);
    lastCount.current = count;
  }, [count]);

  // Esc closes whatever is open. Page scroll is locked while a full-screen overlay is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setSearchOpen(false);
      setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  const overlayOpen = isMenuOpen || isSearchOpen;
  useEffect(() => {
    if (!overlayOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [overlayOpen]);
  // Moving to another page closes overlays.
  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const closeOverlays = () => {
    setSearchOpen(false);
    setMenuOpen(false);
  };

  /** "/#offers" scrolls on the home page and navigates from any other page; "/" scrolls to the top on the home page. */
  const navigate = (href: string) => {
    closeOverlays();
    if (isHome && href === '/') return scrollToSection(0);
    if (isHome && href.startsWith('/#')) return scrollToSection(href.slice(2));
    router.push(href);
  };
  const go = (href: string) => (e: MouseEvent) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    navigate(href);
  };

  const menuHref = isHome ? '/#menu' : '/menu';
  const sectionHref = (id: string) => (id === 'menu' ? menuHref : `/#${id}`);
  const links = NAV_SECTIONS.map((n) => {
    const href = sectionHref(n.id);
    return { href, label: n.label, isActive: !isHome && n.id === 'menu' && pathname === '/menu', onClick: go(href) };
  });

  // ---- search over the live menu ----
  const all = store.categories.flatMap((c) => c.items.map((i) => ({ item: i, category: c })));
  const words = norm(query).split(/\s+/).filter(Boolean);
  const matches = words.length ? all.filter(({ item, category }) => { const hay = norm(`${item.name} ${item.description ?? ''} ${category.name}`); return words.some((w) => hay.includes(w)); }).slice(0, 12) : [];
  const showCategory = (categoryId: string) => {
    closeOverlays();
    if (isHome && siteBus.selectCategory) {
      siteBus.selectCategory(categoryId);
      scrollToSection('menu');
    } else router.push(`/menu#cat-${categoryId}`);
  };
  const chips = store.categories.slice(0, 4).flatMap((c) => (c.items[0] ? [{ label: c.items[0].name, onSelect: () => setQuery(c.items[0].name) }] : []));

  // ---- footer ----
  const footerMenuLinks = store.categories.slice(0, 6).map((c) => {
    const href = isHome ? '/#menu' : `/menu#cat-${c.id}`;
    return { href, label: c.name, onClick: (e: MouseEvent) => { if (!plainClick(e)) return; e.preventDefault(); showCategory(c.id); } };
  });
  const submitAlert = () => {
    if (!normalizeIndianMobile(phone)) return void showToast(SITE_COPY.phoneError);
    if (!consent) return void showToast(SITE_COPY.consentError);
    showToast(SITE_COPY.alertSaved);
  };
  // The home page's "Remind me" button scrolls to the footer and asks for the number through the bus.
  useEffect(() => {
    siteBus.focusAlert = () => phoneRef.current?.focus({ preventScroll: true });
    return () => {
      siteBus.focusAlert = undefined;
    };
  }, []);

  const cartBar = store.cartBar;
  const onCheckoutPage = pathname === '/checkout' || pathname === '/cart';
  const logo = { ...BRAND.logo };

  return {
    announcements: { label: SITE_COPY.announcementsLabel, items: ANNOUNCEMENTS.map((a) => ({ ...a })) },
    header: {
      navLabel: SITE_COPY.navLabel,
      logo: { ...logo },
      home: { href: '/', label: SITE_COPY.homeLabel, onClick: go('/') },
      links,
      isCompact,
      searchButton: { label: SITE_COPY.searchLabel, onClick: () => { setMenuOpen(false); setSearchOpen(true); } },
      wishlistButton: { label: SITE_COPY.wishlistLabel, count: hydrated ? wish.length : 0, onClick: () => showToast(wish.length ? `${wish.length} saved on this device` : SITE_COPY.wishlistEmpty) },
      accountLink: { label: SITE_COPY.accountLabel, href: '/orders', onClick: go('/orders') },
      cartButton: { label: SITE_COPY.cartLabel, count, bumpKey, onClick: cartActions.openDrawer },
      menuButton: { label: SITE_COPY.menuOpen, onClick: () => { setSearchOpen(false); setMenuOpen(true); } },
    },
    mobileMenu: { isOpen: isMenuOpen, label: SITE_COPY.mobileMenuLabel, closeLabel: SITE_COPY.menuClose, links: links.map(({ href, label, onClick }) => ({ href, label, onClick })), onClose: () => setMenuOpen(false) },
    search: {
      isOpen: isSearchOpen,
      label: SITE_COPY.searchLabel,
      closeLabel: SITE_COPY.searchClose,
      logo: { ...logo },
      inputLabel: SITE_COPY.searchLabel,
      placeholder: SITE_COPY.searchPlaceholder,
      value: query,
      onChange: setQuery,
      onClose: () => setSearchOpen(false),
      chips,
      results: matches.map(({ item, category }) => ({ id: item.id, name: item.name, priceLabel: formatPaise(item.pricePaise), onSelect: () => showCategory(category.id) })),
      emptyText: words.length && matches.length === 0 && !store.isLoading ? SITE_COPY.searchEmpty : undefined,
    },
    footer: {
      id: 'contact',
      logo: { ...BRAND.logoLarge },
      alert: {
        title: SITE_COPY.footerAlertTitle,
        phoneRef,
        phoneLabel: SITE_COPY.footerPhoneLabel,
        phonePlaceholder: SITE_COPY.footerPhonePlaceholder,
        phone,
        onPhoneChange: (v) => setPhone(v.replace(/\D/g, '').slice(0, 10)),
        consentLabel: SITE_COPY.footerConsent,
        isConsentChecked: consent,
        onConsentChange: setConsent,
        submitLabel: SITE_COPY.footerSubmit,
        onSubmit: submitAlert,
      },
      menuColumn: { title: SITE_COPY.footerMenuTitle, links: footerMenuLinks },
      brandColumn: {
        title: SITE_COPY.footerBrandTitle,
        links: [
          { href: '/#offers', label: 'Offers', onClick: go('/#offers') },
          { href: '/#combo', label: 'Combos', onClick: go('/#combo') },
          { href: '/#delivery', label: 'Delivery', onClick: go('/#delivery') },
          { href: '/#about', label: 'About us', onClick: go('/#about') },
          { href: '/orders', label: 'My orders', onClick: go('/orders') },
        ],
      },
      copyright: `© ${BRAND.name}`,
      tagline: SITE_COPY.footerTagline,
    },
    toast: { text: toast.text, isVisible: toast.isVisible },
    cartBar: {
      isVisible: !!cartBar && !onCheckoutPage,
      label: cartBar ? `${cartBar.countLabel}${cartBar.totalLabel ? ` · ${cartBar.totalLabel}` : ''}` : '',
      actionLabel: SITE_COPY.fabAction,
      onClick: cartActions.openDrawer,
    },
    isFullBleed: isHome,
  };
}

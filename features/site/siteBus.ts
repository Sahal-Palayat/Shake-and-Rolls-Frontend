/**
 * A tiny hand-off between the site shell (header, search, footer) and the home page.
 * The home page registers how it scrolls (smooth, with Lenis) and how it switches menu tabs;
 * other pages register nothing, and callers fall back to plain browser behaviour.
 */
type Bus = {
  scrollTo?: (target: string | 0) => void;
  selectCategory?: (categoryId: string) => void;
  /** Registered by the footer: puts the cursor in the Wednesday-alert phone field. */
  focusAlert?: () => void;
};

export const siteBus: Bus = {};

export function registerHome(handlers: Bus): () => void {
  Object.assign(siteBus, handlers);
  return () => {
    if (siteBus.scrollTo === handlers.scrollTo) siteBus.scrollTo = undefined;
    if (siteBus.selectCategory === handlers.selectCategory) siteBus.selectCategory = undefined;
  };
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scrolls to an element id (without #) or to the top of the page. */
export function scrollToSection(target: string | 0): void {
  if (siteBus.scrollTo) return siteBus.scrollTo(target);
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  if (target === 0) window.scrollTo({ top: 0, behavior });
  else document.getElementById(target)?.scrollIntoView({ behavior, block: 'start' });
}

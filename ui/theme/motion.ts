import type { TargetAndTransition, Transition, Variants } from 'motion/react';

/**
 * Every animation preset lives here. Springs, not duration easing.
 * Only transform and opacity are ever animated. Reduced motion is handled once by
 * <MotionRoot> (MotionConfig reducedMotion="user"), which drops transforms and keeps opacity.
 */
export const spring = {
  snappy: { type: 'spring', stiffness: 400, damping: 30 } as Transition,
  gentle: { type: 'spring', stiffness: 220, damping: 26 } as Transition,
  bouncy: { type: 'spring', stiffness: 500, damping: 16 } as Transition, // buttons, toggles, success, add-to-cart
};

/** Short fade used wherever a slide would be too much. */
export const fade: Transition = { duration: 0.18, ease: 'easeOut' };

/* ---- squishy jelly interactions (spread onto a motion element) ---- */
export const press = {
  whileHover: { y: -2 },
  whileTap: { scale: 0.95 },
  transition: spring.bouncy,
} as const;

export const pressSmall = {
  whileTap: { scale: 0.92 },
  transition: spring.bouncy,
} as const;

/** Cards lift and tilt a touch on hover. */
export const cardHover = {
  whileHover: { y: -3, rotate: -1 },
  whileTap: { scale: 0.99 },
  transition: spring.gentle,
} as const;

/* ---- page + list entrances ---- */
export const pageVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: spring.gentle },
};

export const stagger = (gap = 0.05, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: spring.gentle },
};

/* ---- overlays ---- */
export const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: fade },
  exit: { opacity: 0, transition: fade },
};

export const sheetUp: Variants = {
  hidden: { y: '100%' },
  show: { y: 0, transition: spring.gentle },
  exit: { y: '100%', transition: spring.snappy },
};

export const sheetSide: Variants = {
  hidden: { x: '100%' },
  show: { x: 0, transition: spring.gentle },
  exit: { x: '100%', transition: spring.snappy },
};

export const dialogPop: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: 16 },
  show: { opacity: 1, scale: 1, y: 0, transition: spring.bouncy },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: fade },
};

export const toastIn: Variants = {
  hidden: { opacity: 0, y: -16, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring.bouncy },
  exit: { opacity: 0, y: -8, transition: fade },
};

/** Drag-to-dismiss: close when dragged far enough or flicked fast enough. */
export const DISMISS_DISTANCE = 120; // px
export const DISMISS_VELOCITY = 500; // px/s
export const shouldDismiss = (offset: number, velocity: number) => offset > DISMISS_DISTANCE || velocity > DISMISS_VELOCITY;

/* ---- delight ---- */
export const drawCheck = {
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { type: 'spring', stiffness: 160, damping: 22, delay: 0.1 }, opacity: { duration: 0.01, delay: 0.1 } },
} as const;

export const logoWiggle: { whileHover: TargetAndTransition } = {
  whileHover: { rotate: [0, -4, 3, -2, 0], transition: { duration: 0.5 } },
};

/** One-time bounce of the primary button after the page has loaded. */
export const loadBounce = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  transition: { ...spring.bouncy, delay: 0.25 },
} as const;

/** Slow background blob drift (transform only). */
export const driftTransition = (seconds: number): Transition => ({ duration: seconds, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' });

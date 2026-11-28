'use client';

import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Wraps the whole app once. reducedMotion="user" makes every motion component drop transform animations
 *  (slides, squishes, tilts, wiggles) and keep only opacity changes when the visitor prefers reduced motion. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

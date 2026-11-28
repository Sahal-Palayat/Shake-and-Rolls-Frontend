'use client';

import { motion, useReducedMotion } from 'motion/react';
import { spring } from '../theme/motion';

const DOTS = [0, 45, 90, 135, 180, 225, 270, 315];

/** A one-shot burst of little butter dots. Mount it to play it; it is skipped for reduced motion. */
export function Burst({ distance = 26 }: { distance?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {DOTS.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <motion.span
            key={deg}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
            animate={{ x: Math.cos(rad) * distance, y: Math.sin(rad) * distance, scale: 1, opacity: 0 }}
            transition={{ ...spring.gentle, opacity: { duration: 0.55, delay: 0.1 } }}
            style={{ position: 'absolute', left: '50%', top: '50%', width: 7, height: 7, marginLeft: -3.5, marginTop: -3.5, borderRadius: deg % 90 === 0 ? 2 : 999, background: 'var(--butter)' }}
          />
        );
      })}
    </span>
  );
}

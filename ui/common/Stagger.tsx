'use client';

import { motion } from 'motion/react';
import { Children, isValidElement, type ReactNode } from 'react';
import { itemVariants, stagger } from '../theme/motion';

/** Children rise in one after another, 50ms apart. Needs a parent that animates to "show" (Sheet and Dialog do). */
export function Stagger({ children, className, delay = 0.12 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} variants={stagger(0.05, delay)}>
      {Children.toArray(children).map((c, i) => (
        <motion.div key={isValidElement(c) && c.key != null ? c.key : i} variants={itemVariants}>{c}</motion.div>
      ))}
    </motion.div>
  );
}

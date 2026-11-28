'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { pageVariants } from './motion';

/** Each page fades in and slides up 12px. Used from template.tsx, which Next.js re-mounts on every navigation. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div variants={pageVariants} initial="hidden" animate="show">
      {children}
    </motion.div>
  );
}

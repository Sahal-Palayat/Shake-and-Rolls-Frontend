'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cardHover, itemVariants } from '../theme/motion';
import s from './common.module.css';

export type CardProps = {
  as?: 'div' | 'li' | 'section' | 'article';
  children: ReactNode;
  className?: string;
  /** Lifts and tilts a touch on hover. Use for cards people can open. */
  isInteractive?: boolean;
  /** Joins a parent's stagger (the parent sets variants="show" and a stagger transition). */
  isStaggered?: boolean;
  ariaLabel?: string;
  ariaLabelledBy?: string;
};

const TAGS = { div: motion.div, li: motion.li, section: motion.section, article: motion.article } as const;

/** White card: 24px radius, 1px line border, soft shadow. */
export function Card(p: CardProps) {
  const Tag = TAGS[p.as ?? 'div'];
  return (
    <Tag
      className={`${s.card} ${p.className ?? ''}`}
      aria-label={p.ariaLabel}
      aria-labelledby={p.ariaLabelledBy}
      variants={p.isStaggered ? itemVariants : undefined}
      {...(p.isInteractive ? cardHover : {})}
    >
      {p.children}
    </Tag>
  );
}

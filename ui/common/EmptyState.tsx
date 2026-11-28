'use client';

import { motion } from 'motion/react';
import { spring } from '../theme/motion';
import { Button } from './Button';
import s from './common.module.css';
import { Swirl } from './Swirl';

export type EmptyStateProps = {
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  role?: 'status' | 'alert';
};

/** Friendly empty or error moment: a small swirl, one warm line, one clear button. */
export function EmptyState(p: EmptyStateProps) {
  return (
    <motion.div className={s.empty} role={p.role ?? 'status'} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring.gentle}>
      <motion.span className={s.emptyArt} initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={spring.bouncy}>
        <Swirl />
      </motion.span>
      <p className={s.emptyText}>{p.text}</p>
      {p.actionLabel && p.onAction ? <Button label={p.actionLabel} variant="primary" onClick={p.onAction} /> : null}
    </motion.div>
  );
}

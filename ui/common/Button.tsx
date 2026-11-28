'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { loadBounce, press } from '../theme/motion';
import s from './common.module.css';

export type ButtonProps = {
  label: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'sm';
  type?: 'button' | 'submit';
  isDisabled?: boolean;
  isLoading?: boolean;
  isFullWidth?: boolean;
  ariaLabel?: string;
};

/** Pill button that squishes like jelly. Primary has a solid pressable bottom edge and bounces in once after load. */
export function Button(p: ButtonProps) {
  const variant = p.variant ?? 'ghost';
  const cls = [s.btn, s[variant], p.size === 'sm' ? s.sm : '', p.isFullWidth ? s.full : ''].join(' ');
  const isOff = p.isDisabled || p.isLoading;
  const bounce = variant === 'primary' && p.size !== 'sm' ? loadBounce : {};
  return (
    <motion.button
      type={p.type ?? 'button'}
      className={cls}
      onClick={p.onClick}
      disabled={isOff}
      aria-busy={p.isLoading || undefined}
      aria-label={p.ariaLabel}
      {...bounce}
      whileHover={isOff ? undefined : press.whileHover}
      whileTap={isOff ? undefined : press.whileTap}
      transition={press.transition}
    >
      {p.isLoading ? 'Just a sec…' : p.label}
    </motion.button>
  );
}

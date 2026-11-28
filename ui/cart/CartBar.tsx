'use client';

import { motion } from 'motion/react';
import { spring } from '../theme/motion';
import s from '../menu/menu.module.css';

export type CartBarProps = {
  countLabel: string; // "2 items"
  totalLabel?: string; // server-confirmed, e.g. "₹298". Absent while it is being priced.
  actionLabel: string; // "View cart"
  isUpdating: boolean;
  onClick: () => void;
};

/** The one primary action on the menu screen. Springs up from the bottom and squishes when pressed. */
export function CartBar(p: CartBarProps) {
  return (
    <motion.div className={s.cartBar} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring.bouncy}>
      <motion.button
        type="button"
        className={`${s.cartBarBtn} ${p.isUpdating ? s.updating : ''}`}
        onClick={p.onClick}
        aria-busy={p.isUpdating || undefined}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={spring.bouncy}
      >
        <span>{p.countLabel}{p.totalLabel ? ` · ${p.totalLabel}` : ''}</span>
        <span>{p.actionLabel}</span>
      </motion.button>
    </motion.div>
  );
}

'use client';

import { AnimatePresence, motion } from 'motion/react';
import { pressSmall, spring } from '../theme/motion';
import s from './common.module.css';

export type QuantityStepperProps = {
  label: string; // accessible name, e.g. "Quantity of Paneer Wrap"
  valueLabel: string; // already formatted, e.g. "2"
  decreaseLabel: string;
  increaseLabel: string;
  isDecreaseDisabled?: boolean;
  isIncreaseDisabled?: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  size?: 'md' | 'sm';
};

export function QuantityStepper(p: QuantityStepperProps) {
  return (
    <div className={`${s.stepper} ${p.size === 'sm' ? s.stepSm : ''}`} role="group" aria-label={p.label}>
      <motion.button type="button" className={s.stepBtn} onClick={p.onDecrease} disabled={p.isDecreaseDisabled} aria-label={p.decreaseLabel} {...pressSmall}>−</motion.button>
      <span className={s.stepVal} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={p.valueLabel} className={s.stepNum} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={spring.snappy}>{p.valueLabel}</motion.span>
        </AnimatePresence>
      </span>
      <motion.button type="button" className={s.stepBtn} onClick={p.onIncrease} disabled={p.isIncreaseDisabled} aria-label={p.increaseLabel} {...pressSmall}>+</motion.button>
    </div>
  );
}

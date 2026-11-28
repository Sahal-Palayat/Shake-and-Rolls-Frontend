'use client';

import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { backdropVariants, dialogPop } from '../theme/motion';
import s from './common.module.css';
import { Stagger } from './Stagger';
import { useAnimatedClose } from './useAnimatedClose';

export type DialogProps = { title: string; onClose: () => void; children: ReactNode; actions?: ReactNode; isWide?: boolean };

export function Dialog(p: DialogProps) {
  const { isOpen, requestClose, onExitComplete } = useAnimatedClose(p.onClose);
  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {isOpen ? (
        <motion.div key="overlay" className={s.overlay} variants={backdropVariants} initial="hidden" animate="show" exit="exit" onMouseDown={(e) => { if (e.target === e.currentTarget) requestClose(); }}>
          <motion.div className={`${s.dialog} ${p.isWide ? s.dialogWide : ''}`} role="dialog" aria-modal="true" aria-label={p.title} onKeyDown={(e) => { if (e.key === 'Escape') requestClose(); }} variants={dialogPop}>
            <Stagger className={s.dialogInner} delay={0.08}>
              <h2 key="title" className={s.dialogTitle}>{p.title}</h2>
              {p.children}
              {p.actions ? <div key="actions" className={s.dialogActions}>{p.actions}</div> : null}
            </Stagger>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

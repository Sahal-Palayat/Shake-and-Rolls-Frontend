'use client';

import { motion } from 'motion/react';
import { drawCheck, spring, toastIn } from '../theme/motion';
import s from './common.module.css';

export type NoticeProps = { kind: 'error' | 'success' | 'info'; text: string; onDismiss?: () => void };

function Icon({ kind }: { kind: NoticeProps['kind'] }) {
  if (kind === 'success') {
    return (
      <span className={`${s.noticeIcon} ${s.iconSuccess}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" {...drawCheck} />
        </svg>
      </span>
    );
  }
  return <span className={`${s.noticeIcon} ${kind === 'error' ? s.iconError : s.iconInfo}`} aria-hidden="true">{kind === 'error' ? '!' : 'i'}</span>;
}

/** Toast-style message. It springs in; errors are announced with role="alert", the rest politely with role="status". */
export function Notice(p: NoticeProps) {
  return (
    <motion.div
      className={`${s.notice} ${p.kind === 'error' ? s.noticeError : ''} ${p.kind === 'success' ? s.noticeSuccess : ''}`}
      role={p.kind === 'error' ? 'alert' : 'status'}
      aria-live={p.kind === 'error' ? 'assertive' : 'polite'}
      variants={toastIn}
      initial="hidden"
      animate="show"
      transition={spring.bouncy}
    >
      <span className={s.noticeText}><Icon kind={p.kind} /><span>{p.text}</span></span>
      {p.onDismiss ? <button type="button" className={s.noticeClose} onClick={p.onDismiss} aria-label="Dismiss">×</button> : null}
    </motion.div>
  );
}

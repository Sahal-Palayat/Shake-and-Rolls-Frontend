'use client';

import { motion } from 'motion/react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Notice, type NoticeProps } from '../common/Notice';
import { Skeleton } from '../common/Skeleton';
import { StatusBadge, type StatusTone } from '../common/StatusBadge';
import o from '../orders/orders.module.css';
import { TrackingMap, type TrackingMapProps } from '../orders/TrackingMap';
import { drawCheck, itemVariants, spring, stagger } from '../theme/motion';
import { ReviewBox, type ReviewBoxProps } from './ReviewBox';
import s from './tracking.module.css';

export type PublicStepProps = { id: string; label: string; timeLabel?: string; state: 'done' | 'current' | 'todo'; stateLabel: string };

export type PublicTrackerProps = {
  brand: string;
  isLoading: boolean;
  loadingLabel: string;
  notice?: NoticeProps;
  /** Expired / revoked / cancelled / invalid / offline. Replaces the order. */
  end?: { title: string; text: string; actionLabel?: string; onAction?: () => void };
  live?: { label: string; isLive: boolean };
  order?: {
    title: string;
    badge: { label: string; tone: StatusTone };
    headline: string;
    detail: string;
    map?: TrackingMapProps;
    stepsLabel: string;
    steps: PublicStepProps[];
    itemsTitle: string;
    items: { id: string; text: string }[];
    expiresText: string;
  };
  /** Shown under the order once it is delivered, and on its own when the link expired but a review is still open. */
  review?: ReviewBoxProps;
};

function Mark({ state }: { state: PublicStepProps['state'] }) {
  if (state === 'done') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M5 12.5l4.5 4.5L19 7.5" {...drawCheck} />
      </svg>
    );
  }
  return state === 'current' ? <span className={o.markDot} /> : null;
}

export function PublicTracker(p: PublicTrackerProps) {
  return (
    <main className={o.page}>
      <p className={s.brand}>{p.brand}</p>
      {p.notice ? <Notice {...p.notice} /> : null}

      {p.isLoading ? (
        <div className={o.loadingStack} aria-busy="true" aria-label={p.loadingLabel}>
          <Skeleton height="7rem" />
          <Skeleton height="12rem" />
        </div>
      ) : null}

      {!p.isLoading && p.end ? (
        <Card as="section" className={s.endCard} ariaLabel={p.end.title}>
          <h1 className={s.endTitle}>{p.end.title}</h1>
          <p className={s.endText} role="alert">{p.end.text}</p>
          {p.end.actionLabel && p.end.onAction ? <Button label={p.end.actionLabel} variant="secondary" onClick={p.end.onAction} /> : null}
        </Card>
      ) : null}

      {!p.isLoading && p.order ? (
        <>
          <div className={o.titleRow}>
            <h1 className={o.title}>{p.order.title}</h1>
            {p.live ? <span className={`${o.live} ${p.live.isLive ? o.liveOn : ''}`}><span className={o.liveDot} aria-hidden="true" />{p.live.label}</span> : null}
          </div>

          <motion.section className={o.status} aria-live="polite" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring.bouncy}>
            <div><StatusBadge label={p.order.badge.label} tone={p.order.badge.tone} /></div>
            <h2 className={o.headline}>{p.order.headline}</h2>
            {p.order.detail ? <p className={o.detail}>{p.order.detail}</p> : null}
          </motion.section>

          {p.order.map ? <TrackingMap {...p.order.map} /> : null}

          <motion.ol className={o.steps} aria-label={p.order.stepsLabel} variants={stagger(0.08, 0.15)} initial="hidden" animate="show">
            {p.order.steps.map((st, idx) => (
              <motion.li key={st.id} variants={itemVariants} className={`${o.step} ${st.state === 'done' ? o.stepDone : st.state === 'current' ? o.stepCurrent : o.stepTodo}`} aria-current={st.state === 'current' ? 'step' : undefined}>
                {st.state === 'done' && idx < p.order!.steps.length - 1 ? <motion.span className={o.railFill} aria-hidden="true" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ ...spring.gentle, delay: 0.3 + idx * 0.1 }} /> : null}
                <span className={o.mark} aria-hidden="true"><Mark state={st.state} /></span>
                <span className={o.stepLabel}>{st.label}<span className="sr-only"> ({st.stateLabel})</span></span>
                <span className={o.stepTime}>{st.timeLabel ?? ''}</span>
              </motion.li>
            ))}
          </motion.ol>

          <Card as="section" className={o.ticket} ariaLabel={p.order.itemsTitle}>
            <h2 className={o.ticketTitle}>{p.order.itemsTitle}</h2>
            <ul className={s.itemsList}>{p.order.items.map((i) => <li key={i.id}>{i.text}</li>)}</ul>
          </Card>
        </>
      ) : null}

      {!p.isLoading && p.review ? <ReviewBox {...p.review} /> : null}
      {!p.isLoading && p.order ? <p className={s.expires}>{p.order.expiresText}</p> : null}
    </main>
  );
}

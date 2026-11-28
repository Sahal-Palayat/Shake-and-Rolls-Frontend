'use client';

import { motion } from 'motion/react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';
import { Notice, type NoticeProps } from '../common/Notice';
import { StatusBadge, type StatusTone } from '../common/StatusBadge';
import { OtpPanel, type OtpPanelProps } from '../auth/OtpPanel';
import { TrackingMap, type TrackingMapProps } from './TrackingMap';
import { drawCheck, itemVariants, spring, stagger } from '../theme/motion';
import { ReviewBox, type ReviewBoxProps } from '../tracking/ReviewBox';
import s from './orders.module.css';

export type TrackerStepProps = { id: string; label: string; timeLabel?: string; state: 'done' | 'current' | 'todo'; stateLabel: string };
export type TrackerOrderProps = {
  title: string; // "Order SR-K7M2QX"
  badge: { label: string; tone: StatusTone };
  headline: string;
  detail: string;
  /** Live rider map. Absent unless the rider is on this delivery right now. */
  map?: TrackingMapProps;
  stepsLabel: string;
  steps: TrackerStepProps[];
  detailsTitle: string;
  info: { label: string; value: string }[];
  items: { id: string; name: string; quantityLabel: string; optionsText?: string; note?: string; priceLabel: string }[];
  rows: { label: string; value: string; isStrong?: boolean }[];
  reorderButton: { label: string; onClick: () => void; isLoading: boolean };
  /** Delivered delivery order: rate it (signed-in customer, no link needed). */
  review?: ReviewBoxProps;
};

export type OrderTrackerProps = {
  backButton: { label: string; onClick: () => void };
  isLoading: boolean;
  loadingLabel: string;
  notice?: NoticeProps;
  /** Order not found / not yours / server error. */
  message?: { text: string; actionLabel?: string; onAction?: () => void };
  verify?: OtpPanelProps;
  live?: { label: string; isLive: boolean };
  order?: TrackerOrderProps;
};

function Mark({ state }: { state: TrackerStepProps['state'] }) {
  if (state === 'done') {
    return (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M5 12.5l4.5 4.5L19 7.5" {...drawCheck} />
      </svg>
    );
  }
  return state === 'current' ? <span className={s.markDot} /> : null;
}

export function OrderTracker(p: OrderTrackerProps) {
  return (
    <div className={s.page}>
      <button type="button" className={s.back} onClick={p.backButton.onClick}>{p.backButton.label}</button>
      {p.notice ? <Notice {...p.notice} /> : null}

      {p.verify ? <OtpPanel {...p.verify} /> : null}

      {p.isLoading ? (
        <div className={s.loadingStack} aria-busy="true" aria-label={p.loadingLabel}>
          <Skeleton height="7rem" />
          <Skeleton height="12rem" />
        </div>
      ) : p.message ? (
        <EmptyState text={p.message.text} actionLabel={p.message.actionLabel} onAction={p.message.onAction} />
      ) : p.order ? (
        <>
          <div className={s.titleRow}>
            <h1 className={s.title}>{p.order.title}</h1>
            {p.live ? <span className={`${s.live} ${p.live.isLive ? s.liveOn : ''}`}><span className={s.liveDot} aria-hidden="true" />{p.live.label}</span> : null}
          </div>

          <motion.section className={s.status} aria-live="polite" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring.bouncy}>
            <div><StatusBadge label={p.order.badge.label} tone={p.order.badge.tone} /></div>
            <h2 className={s.headline}>{p.order.headline}</h2>
            <p className={s.detail}>{p.order.detail}</p>
          </motion.section>

          {p.order.map ? <TrackingMap {...p.order.map} /> : null}

          <motion.ol className={s.steps} aria-label={p.order.stepsLabel} variants={stagger(0.08, 0.15)} initial="hidden" animate="show">
            {p.order.steps.map((st, idx) => (
              <motion.li key={st.id} variants={itemVariants} className={`${s.step} ${st.state === 'done' ? s.stepDone : st.state === 'current' ? s.stepCurrent : s.stepTodo}`} aria-current={st.state === 'current' ? 'step' : undefined}>
                {st.state === 'done' && idx < p.order!.steps.length - 1 ? <motion.span className={s.railFill} aria-hidden="true" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ ...spring.gentle, delay: 0.3 + idx * 0.1 }} /> : null}
                <span className={s.mark} aria-hidden="true"><Mark state={st.state} /></span>
                <span className={s.stepLabel}>{st.label}<span className="sr-only"> ({st.stateLabel})</span></span>
                <span className={s.stepTime}>{st.timeLabel ?? ''}</span>
              </motion.li>
            ))}
          </motion.ol>

          <Card as="section" className={s.ticket} ariaLabelledBy="detail-title">
            <h2 id="detail-title" className={s.ticketTitle}>{p.order.detailsTitle}</h2>
            <dl className={s.info}>
              {p.order.info.map((r) => (
                <div key={r.label} className={s.infoRow}><dt>{r.label}</dt><dd>{r.value}</dd></div>
              ))}
            </dl>
            <ul className={s.items}>
              {p.order.items.map((i) => (
                <li key={i.id} className={s.item}>
                  <span className={s.itemText}>
                    <span className={s.itemName}>{i.quantityLabel} × {i.name}</span>
                    {i.optionsText ? <span className={s.itemOpts}>{i.optionsText}</span> : null}
                    {i.note ? <span className={s.itemNote}>“{i.note}”</span> : null}
                  </span>
                  <span className={s.itemPrice}>{i.priceLabel}</span>
                </li>
              ))}
            </ul>
            <dl className={s.rows}>
              {p.order.rows.map((r) => (
                <div key={r.label} className={`${s.row} ${r.isStrong ? s.rowStrong : ''}`}><dt>{r.label}</dt><dd className={s.rowValue}>{r.value}</dd></div>
              ))}
            </dl>
          </Card>

          {p.order.review ? <ReviewBox {...p.order.review} /> : null}

          <div className={s.actions}>
            <Button label={p.order.reorderButton.label} variant="primary" onClick={p.order.reorderButton.onClick} isLoading={p.order.reorderButton.isLoading} />
          </div>
        </>
      ) : null}
    </div>
  );
}

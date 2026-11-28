'use client';

import { motion } from 'motion/react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';
import { Notice, type NoticeProps } from '../common/Notice';
import { StatusBadge, type StatusTone } from '../common/StatusBadge';
import { OtpPanel, type OtpPanelProps } from '../auth/OtpPanel';
import { stagger } from '../theme/motion';
import s from './orders.module.css';

export type HistoryOrderProps = {
  id: string;
  orderNumber: string;
  dateLabel: string;
  badge: { label: string; tone: StatusTone };
  fulfillmentLabel: string;
  summaryText: string; // "2 × Paneer Wrap, 1 × Mango Shake"
  totalLabel: string;
  openAriaLabel: string;
  onOpen: () => void;
  reorder: { label: string; isLoading: boolean; onClick: () => void };
};

export type OrdersHistoryProps = {
  title: string;
  isLoading: boolean;
  loadingLabel: string;
  notice?: NoticeProps;
  verify?: OtpPanelProps;
  message?: { text: string; actionLabel?: string; onAction?: () => void };
  orders: HistoryOrderProps[];
};

export function OrdersHistory(p: OrdersHistoryProps) {
  return (
    <div className={s.page}>
      <h1 className={s.title}>{p.title}</h1>
      {p.notice ? <Notice {...p.notice} /> : null}
      {p.verify ? <OtpPanel {...p.verify} /> : null}

      {p.isLoading ? (
        <ul className={s.list} aria-busy="true" aria-label={p.loadingLabel}>
          {[0, 1, 2].map((i) => <Skeleton key={i} as="li" height="8rem" />)}
        </ul>
      ) : p.message ? (
        <EmptyState text={p.message.text} actionLabel={p.message.actionLabel} onAction={p.message.onAction} />
      ) : (
        <motion.ul className={s.list} variants={stagger(0.05)} initial="hidden" animate="show">
          {p.orders.map((o) => (
            <Card as="li" key={o.id} isStaggered isInteractive className={s.card}>
              <div className={s.cardTop}>
                <button type="button" className={s.cardOpen} onClick={o.onOpen} aria-label={o.openAriaLabel}>{o.orderNumber}</button>
                <StatusBadge label={o.badge.label} tone={o.badge.tone} />
              </div>
              <span className={s.cardMeta}><span>{o.dateLabel}</span><span>{o.fulfillmentLabel}</span></span>
              <p className={s.cardSummary}>{o.summaryText}</p>
              <div className={s.cardBottom}>
                <span className={s.cardTotal}>{o.totalLabel}</span>
                <Button label={o.reorder.label} variant="ghost" size="sm" onClick={o.reorder.onClick} isLoading={o.reorder.isLoading} />
              </div>
            </Card>
          ))}
        </motion.ul>
      )}
    </div>
  );
}

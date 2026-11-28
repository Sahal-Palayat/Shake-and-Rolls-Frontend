'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Notice, type NoticeProps } from '../common/Notice';
import { Skeleton } from '../common/Skeleton';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import { Blobs } from '../theme/Blobs';
import { spring } from '../theme/motion';
import s from './rider.module.css';

/** Location sharing status, shown on every rider screen while a delivery is being tracked. */
export type RiderTrackingProps = { text: string; kind: 'ok' | 'warn' | 'idle'; hint: string; retry?: { label: string; onClick: () => void } };

export type RiderShellProps = {
  /** false until the session is checked, and while a signed-out visitor is being sent to sign-in. */
  isAllowed: boolean;
  loadingLabel: string;
  brand: string;
  logo: BrandLogoProps;
  roleLabel: string;
  riderName: string;
  logoutLabel: string;
  onLogout: () => void;
  availability?: { isOnline: boolean; isBusy: boolean; label: string; hint: string; switchLabel: string; onToggle: () => void };
  notice?: NoticeProps;
  /** Present while at least one accepted delivery is being tracked. */
  tracking?: RiderTrackingProps;
  children: ReactNode;
};

export function RiderShell(p: RiderShellProps) {
  if (!p.isAllowed) {
    return (
      <div className={s.shell}>
        <div className={s.center} role="status" aria-label={p.loadingLabel}>
          <Skeleton height="4rem" />
          <Skeleton height="8rem" />
        </div>
      </div>
    );
  }
  const a = p.availability;
  return (
    <div className={s.shell}>
      <Blobs />
      <header className={s.header}>
        <div className={s.headRow}>
          <span>
            <span className={s.brand}><BrandLogo {...p.logo} alt={p.brand} className={s.brandLogo} isPriority /></span>
            <span className={s.role}>{p.roleLabel}</span>
          </span>
          <span className={s.who}>
            {p.riderName}
            <button type="button" className={s.link} onClick={p.onLogout}>{p.logoutLabel}</button>
          </span>
        </div>
        {a ? (
          <div className={s.avail}>
            <span className={s.availText}>
              <span className={s.availLabel}>{a.label}</span>
              <span className={s.availHint}>{a.hint}</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={a.isOnline}
              aria-label={a.switchLabel}
              className={`${s.switch} ${a.isOnline ? s.switchOn : ''}`}
              disabled={a.isBusy}
              onClick={a.onToggle}
            >
              <motion.span className={s.knob} layout transition={spring.bouncy} aria-hidden="true" />
              <span className={s.switchText}>{a.isOnline ? 'On' : 'Off'}</span>
            </button>
          </div>
        ) : null}
      </header>
      <main className={s.main}>
        {p.notice ? <Notice {...p.notice} /> : null}
        {p.tracking ? (
          <section className={`${s.tracking} ${p.tracking.kind === 'ok' ? s.trackingOk : p.tracking.kind === 'warn' ? s.trackingWarn : ''}`} role={p.tracking.kind === 'warn' ? 'alert' : 'status'} aria-label="Location sharing">
            <span className={s.trackingText}>
              <span className={s.trackingDot} aria-hidden="true" />
              {p.tracking.text}
              {p.tracking.retry ? (
                <>
                  {' '}
                  <button type="button" className={s.trackingRetry} onClick={p.tracking.retry.onClick}>{p.tracking.retry.label}</button>
                </>
              ) : null}
            </span>
            <span className={s.trackingHint}>{p.tracking.hint}</span>
          </section>
        ) : null}
        {p.children}
      </main>
    </div>
  );
}

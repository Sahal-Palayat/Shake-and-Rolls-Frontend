'use client';

import { motion } from 'motion/react';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';
import { Notice, type NoticeProps } from '../common/Notice';
import { Toggle, type ToggleProps } from '../common/Toggle';
import { MenuItemCard, type MenuItemCardProps } from './MenuItemCard';
import { spring } from '../theme/motion';
import s from './menu.module.css';

export type MenuTabProps = { id: string; domId: string; label: string; isActive: boolean; onSelect: () => void };
export type MenuSectionProps = { id: string; domId: string; title: string; description?: string; items: MenuItemCardProps[] };

export type MenuScreenProps = {
  search: { value: string; label: string; placeholder: string; onChange: (v: string) => void };
  vegFilter: ToggleProps;
  tabs: MenuTabProps[];
  tabsLabel: string;
  sections: MenuSectionProps[];
  isLoading: boolean;
  loadingLabel: string;
  /** Shown instead of the list: load failed, or nothing matches the filters. */
  message?: { text: string; actionLabel?: string; onAction?: () => void };
  notice?: NoticeProps;
};

export function MenuScreen(p: MenuScreenProps) {
  return (
    <div className={s.screen}>
      <div className={s.controls}>
        <div className={s.controlsInner}>
          <div className={s.searchRow}>
            <div className={s.searchBox}>
              <label className="sr-only" htmlFor="menu-search">{p.search.label}</label>
              <input id="menu-search" type="search" className={s.search} value={p.search.value} placeholder={p.search.placeholder} onChange={(e) => p.search.onChange(e.target.value)} autoComplete="off" />
            </div>
            <Toggle {...p.vegFilter} />
          </div>
          {p.tabs.length ? (
            <nav className={s.tabs} aria-label={p.tabsLabel}>
              {p.tabs.map((t) => (
                <button key={t.id} id={t.domId} type="button" className={`${s.tab} ${t.isActive ? s.tabActive : ''}`} aria-current={t.isActive ? 'true' : undefined} onClick={t.onSelect}>
                  {t.isActive ? <motion.span layoutId="menu-tab-pill" className={s.tabPill} transition={spring.bouncy} /> : null}
                  <span className={s.tabLabel}>{t.label}</span>
                </button>
              ))}
            </nav>
          ) : null}
        </div>
      </div>

      {p.notice ? <div className={s.noticeWrap}><Notice {...p.notice} /></div> : null}

      {p.isLoading ? (
        <ul className={s.skeletonList} aria-busy="true" aria-label={p.loadingLabel}>
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} as="li" height="8.5rem" />)}
        </ul>
      ) : p.message ? (
        <EmptyState text={p.message.text} actionLabel={p.message.actionLabel} onAction={p.message.onAction} />
      ) : (
        <div className={s.content}>
          {p.sections.map((sec) => (
            <section key={sec.id} id={sec.domId} className={s.section} aria-labelledby={`${sec.domId}-h`}>
              <h2 id={`${sec.domId}-h`} className={s.sectionTitle}>{sec.title}</h2>
              {sec.description ? <p className={s.sectionDesc}>{sec.description}</p> : null}
              <ul className={s.cards}>
                {sec.items.map((i) => <MenuItemCard key={i.id} {...i} />)}
              </ul>
            </section>
          ))}
        </div>
      )}

    </div>
  );
}

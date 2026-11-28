'use client';

import { motion } from 'motion/react';
import { spring } from '../theme/motion';
import s from './nav.module.css';

export type NavItem = { href: string; label: string; isActive: boolean };

const plainClick = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0); // let "open in new tab" work

export type NavProps = {
  items: NavItem[];
  ariaLabel: string;
  /** Unique per nav, so each one has its own sliding pill. */
  pillId: string;
  onNavigate: (href: string) => void;
};

function useGo(onNavigate: (href: string) => void) {
  return (href: string) => (e: React.MouseEvent) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    onNavigate(href);
  };
}

/** Top bar navigation (wide screens). The orange pill slides between items. */
export function NavPills(p: NavProps) {
  const go = useGo(p.onNavigate);
  return (
    <nav className={s.pills} aria-label={p.ariaLabel}>
      {p.items.map((n) => (
        <a key={n.href} href={n.href} className={`${s.pill} ${n.isActive ? s.pillActive : ''}`} aria-current={n.isActive ? 'page' : undefined} onClick={go(n.href)}>
          {n.isActive ? <motion.span layoutId={p.pillId} className={s.pillBg} transition={spring.bouncy} /> : null}
          <span className={s.pillLabel}>{n.label}</span>
        </a>
      ))}
    </nav>
  );
}

/** Bottom tab bar (under 900px): translucent cream with a soft blur, same sliding pill. */
export function TabBar(p: NavProps) {
  const go = useGo(p.onNavigate);
  return (
    <nav className={s.tabBar} aria-label={p.ariaLabel}>
      <div className={s.tabInner}>
        {p.items.map((n) => (
          <a key={n.href} href={n.href} className={`${s.tab} ${n.isActive ? s.tabActive : ''}`} aria-current={n.isActive ? 'page' : undefined} onClick={go(n.href)}>
            {n.isActive ? <motion.span layoutId={p.pillId} className={s.tabBg} transition={spring.bouncy} /> : null}
            <span className={s.tabLabel}>{n.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

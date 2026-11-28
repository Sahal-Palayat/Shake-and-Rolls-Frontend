import { MenuItemCard, type MenuItemCardProps } from '../menu/MenuItemCard';
import u from '../theme/store.module.css';
import s from './home.module.css';

export type MenuSectionProps = {
  eyebrow: string;
  title: string;
  tabsLabel: string;
  tabs: { id: string; label: string; isActive: boolean; onSelect: () => void }[];
  items: MenuItemCardProps[];
  isLoading: boolean;
  loadingLabel: string;
  message?: { text: string; actionLabel?: string; onAction?: () => void };
  fullMenu: { label: string; href: string; onClick: () => void };
};

export function MenuSection(p: MenuSectionProps) {
  return (
    <section className={u.sec} id="menu" aria-labelledby="menu-title">
      <div className={u.wrap}>
        <div className={s.head}>
          <div>
            <div className={u.eyebrow} style={{ color: 'var(--orange)' }} data-m="eyebrow">{p.eyebrow}</div>
            <h2 id="menu-title" className={`${u.h2} ${s.menuTitle}`} data-m="rv">{p.title}</h2>
          </div>
          {p.tabs.length ? (
            <div className={s.tabs} role="toolbar" aria-label={p.tabsLabel}>
              {p.tabs.map((t) => <button key={t.id} type="button" className={s.tab} aria-pressed={t.isActive} onClick={t.onSelect}>{t.label}</button>)}
            </div>
          ) : null}
        </div>
        {p.isLoading ? (
          <ul className={s.grid} aria-busy="true" aria-label={p.loadingLabel}>{[0, 1, 2, 3].map((i) => <li key={i} className={s.skel} />)}</ul>
        ) : p.message ? (
          <div className={s.state} role="status">
            <p>{p.message.text}</p>
            {p.message.actionLabel && p.message.onAction ? <button type="button" className={`${u.btn} ${u.or} ${s.stateBtn}`} onClick={p.message.onAction}>{p.message.actionLabel}</button> : null}
          </div>
        ) : (
          <ul className={s.grid} data-m="grid">{p.items.map((i) => <MenuItemCard key={i.id} {...i} />)}</ul>
        )}
        <p className={s.note}><a href={p.fullMenu.href} onClick={(e) => { e.preventDefault(); p.fullMenu.onClick(); }}>{p.fullMenu.label}</a></p>
      </div>
    </section>
  );
}

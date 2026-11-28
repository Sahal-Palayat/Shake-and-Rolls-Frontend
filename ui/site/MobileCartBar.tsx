import s from './site.module.css';

export type MobileCartBarProps = { isVisible: boolean; label: string; actionLabel: string; onClick: () => void };

/** Navy pill pinned to the bottom on phones while the cart has items. */
export function MobileCartBar(p: MobileCartBarProps) {
  return (
    <button type="button" className={`${s.fab} ${p.isVisible ? s.fabOn : ''}`} onClick={p.onClick} tabIndex={p.isVisible ? 0 : -1} aria-hidden={!p.isVisible}>
      <span>{p.label}</span>
      <span className={s.fabBtn}>{p.actionLabel}</span>
    </button>
  );
}

import type { MouseEvent } from 'react';
import { CloseIcon } from '../common/icons';
import u from '../theme/store.module.css';
import s from './site.module.css';

export type MobileMenuProps = {
  isOpen: boolean;
  label: string;
  closeLabel: string;
  links: { href: string; label: string; onClick: (e: MouseEvent) => void }[];
  onClose: () => void;
};

/** Full-screen navy menu that wipes down from the top (phones and tablets). */
export function MobileMenu(p: MobileMenuProps) {
  return (
    <div className={`${s.mob} ${p.isOpen ? s.mobOn : ''}`} role="dialog" aria-modal="true" aria-label={p.label} aria-hidden={!p.isOpen} data-lenis-prevent>
      <button type="button" className={`${s.ic} ${s.mobClose}`} aria-label={p.closeLabel} onClick={p.onClose} tabIndex={p.isOpen ? 0 : -1}><CloseIcon className={u.ico} /></button>
      {p.links.map((l) => (
        <a key={l.href} href={l.href} onClick={l.onClick} tabIndex={p.isOpen ? 0 : -1}>{l.label}</a>
      ))}
    </div>
  );
}

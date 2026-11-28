import { useEffect, useRef } from 'react';
import { CloseIcon } from '../common/icons';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import u from '../theme/store.module.css';
import s from './site.module.css';

export type SearchResultProps = { id: string; name: string; priceLabel: string; onSelect: () => void };

export type SearchOverlayProps = {
  isOpen: boolean;
  label: string;
  closeLabel: string;
  logo: BrandLogoProps;
  inputLabel: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
  chips: { label: string; onSelect: () => void }[];
  results: SearchResultProps[];
  /** Shown instead of results when the query has no match. */
  emptyText?: string;
};

/** Orange full-screen search that opens as a circle from the top-right corner. */
export function SearchOverlay(p: SearchOverlayProps) {
  const input = useRef<HTMLInputElement>(null);
  // Presentational only: move the cursor into the field once the circle has opened.
  useEffect(() => {
    if (!p.isOpen) return;
    const t = window.setTimeout(() => input.current?.focus(), 350);
    return () => window.clearTimeout(t);
  }, [p.isOpen]);
  return (
    <div className={`${s.srch} ${p.isOpen ? s.srchOn : ''}`} role="dialog" aria-modal="true" aria-label={p.label} aria-hidden={!p.isOpen} data-lenis-prevent>
      <div className={s.sin}>
        <div className={s.srchTop}>
          <BrandLogo {...p.logo} className={s.srchLogo} isDecorative />
          <button type="button" className={s.ic} aria-label={p.closeLabel} onClick={p.onClose} tabIndex={p.isOpen ? 0 : -1}><CloseIcon className={u.ico} /></button>
        </div>
        <input ref={input} type="search" className={s.srchInput} placeholder={p.placeholder} aria-label={p.inputLabel} value={p.value} onChange={(e) => p.onChange(e.target.value)} tabIndex={p.isOpen ? 0 : -1} autoComplete="off" />
        <div className={s.chips}>
          {p.chips.map((c) => <button key={c.label} type="button" onClick={c.onSelect} tabIndex={p.isOpen ? 0 : -1}>{c.label}</button>)}
        </div>
        <div className={s.res} aria-live="polite">
          {p.results.map((r) => (
            <button key={r.id} type="button" onClick={r.onSelect} tabIndex={p.isOpen ? 0 : -1}><span>{r.name}</span><span>{r.priceLabel}</span></button>
          ))}
          {p.emptyText ? <p className={s.resNone}>{p.emptyText}</p> : null}
        </div>
      </div>
    </div>
  );
}

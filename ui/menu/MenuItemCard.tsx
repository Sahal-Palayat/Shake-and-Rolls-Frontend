'use client';

import { useState } from 'react';
import { HeartIcon } from '../common/icons';
import { VegMark } from '../common/VegMark';
import u from '../theme/store.module.css';
import s from './menu.module.css';

export type MenuItemCardProps = {
  id: string;
  name: string;
  description: string;
  priceLabel: string; // already formatted, e.g. "₹149" or "From ₹149"
  imageUrl?: string;
  imageFallback: string; // one letter shown when there is no picture
  isVeg: boolean;
  vegLabel: string; // "Veg" | "Non-veg"
  isAvailable: boolean;
  soldOutLabel: string;
  inCartLabel?: string; // e.g. "2 in cart"
  addLabel: string; // "Add" or "Customise"
  addAriaLabel: string;
  onOpen: () => void; // open the details / options sheet
  onAdd: () => void;
  save: { isSaved: boolean; label: string; onToggle: () => void };
};

/** Product card used on the home page and the menu page. Every value comes from the backend menu. */
export function MenuItemCard(p: MenuItemCardProps) {
  // Purely visual: the Add button pops each time it is pressed.
  const [pop, setPop] = useState(0);
  return (
    <li className={`${s.card} ${p.isAvailable ? '' : s.unavailable}`} data-m="card">
      <div className={s.im}>
        {p.imageUrl ? <img src={p.imageUrl} alt="" loading="lazy" decoding="async" /> : <span className={s.imBlank} aria-hidden="true">{p.imageFallback}</span>}
        {!p.isAvailable ? <span className={s.tag}>{p.soldOutLabel}</span> : null}
        <button type="button" className={s.heart} aria-pressed={p.save.isSaved} aria-label={p.save.label} onClick={p.save.onToggle}>
          <HeartIcon className={u.ico} />
        </button>
      </div>
      <div className={s.bd}>
        <button type="button" className={s.open} onClick={p.onOpen} disabled={!p.isAvailable} aria-label={p.isAvailable ? undefined : `${p.name}, ${p.soldOutLabel}`}>
          <span className={s.nameRow}><VegMark isVeg={p.isVeg} label={p.vegLabel} /><span className={s.name}>{p.name}</span></span>
          {p.description ? <span className={s.desc}>{p.description}</span> : null}
        </button>
        <div className={s.pr}>
          <b>{p.priceLabel}</b>
          {p.inCartLabel ? <span className={s.inCart}>{p.inCartLabel}</span> : null}
          <button
            key={pop}
            type="button"
            className={`${s.add} ${pop > 0 ? s.addPop : ''}`}
            onClick={() => { setPop((n) => n + 1); p.onAdd(); }}
            disabled={!p.isAvailable}
            aria-label={p.addAriaLabel}
          >
            {p.isAvailable ? <>{p.addLabel} <span aria-hidden="true">+</span></> : p.soldOutLabel}
          </button>
        </div>
      </div>
    </li>
  );
}

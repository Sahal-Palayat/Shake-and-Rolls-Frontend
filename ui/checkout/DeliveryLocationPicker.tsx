import type { KeyboardEvent, RefObject } from 'react';
import { Button } from '../common/Button';
import s from './locationPicker.module.css';

export type DeliveryLocationPickerProps = {
  /** The map is drawn into this element by the hook. */
  mapRef: RefObject<HTMLDivElement | null>;
  /** Maps could not load (no key, blocked, offline). The customer then cannot pin a location. */
  mapsError?: string;
  isDisabled?: boolean;
  search: {
    value: string;
    onChange: (v: string) => void;
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
    onFocus: () => void;
    onBlur: () => void;
    suggestions: { id: string; main: string; secondary: string }[];
    activeIndex: number;
    isOpen: boolean;
    isLoading: boolean;
    error?: string;
    onPick: (id: string) => void;
  };
  locate: { onClick: () => void; isLoading: boolean; error?: string };
  selected?: { addressText?: string; coordsText: string; sourceText: string; isResolving: boolean; note?: string };
  /** Outside the delivery area. Blocks the order. */
  areaError?: string;
  areaNote?: string;
  /** "Pin your location" validation message. */
  errorMessage?: string;
};

export function DeliveryLocationPicker(p: DeliveryLocationPickerProps) {
  const listId = 'loc-suggestions';
  const err = p.errorMessage ?? p.areaError;
  return (
    <div className={s.picker}>
      <div className={s.searchWrap}>
        <label htmlFor="loc-search" className={s.label}>Search your address</label>
        <input
          id="loc-search"
          type="search"
          className={s.input}
          placeholder="Street, building or area"
          autoComplete="off"
          role="combobox"
          aria-expanded={p.search.isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={p.search.isOpen && p.search.activeIndex >= 0 ? `loc-opt-${p.search.activeIndex}` : undefined}
          value={p.search.value}
          disabled={p.isDisabled || !!p.mapsError}
          onChange={(e) => p.search.onChange(e.target.value)}
          onKeyDown={p.search.onKeyDown}
          onFocus={p.search.onFocus}
          onBlur={p.search.onBlur}
        />
        {p.search.isOpen ? (
          <ul id={listId} role="listbox" className={s.list} onMouseDown={(e) => e.preventDefault() /* keep focus in the input so the click lands */}>
            {p.search.suggestions.map((o, i) => (
              <li key={o.id} id={`loc-opt-${i}`} role="option" aria-selected={i === p.search.activeIndex} className={`${s.option} ${i === p.search.activeIndex ? s.optionActive : ''}`} onClick={() => p.search.onPick(o.id)}>
                <span className={s.optMain}>{o.main}</span>
                {o.secondary ? <span className={s.optSub}>{o.secondary}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
        {p.search.isLoading ? <span className={s.hint} role="status">Searching…</span> : null}
        {p.search.error ? <span className={s.error} role="alert">⚠ {p.search.error}</span> : null}
      </div>

      <div className={s.locateRow}>
        <Button label="Use my current location" variant="ghost" size="sm" isLoading={p.locate.isLoading} isDisabled={p.isDisabled || !!p.mapsError} onClick={p.locate.onClick} />
        {p.locate.error ? <span className={s.error} role="alert">⚠ {p.locate.error}</span> : null}
      </div>

      {p.mapsError ? (
        <p className={s.error} role="alert">⚠ {p.mapsError} Delivery needs a map location, so please choose pickup or try again later.</p>
      ) : (
        <div className={s.mapBox}>
          <div ref={p.mapRef} className={s.map} role="application" aria-label="Delivery map. Tap to place the pin, or drag the pin to your exact door." />
          {!p.selected ? <p className={s.mapHint}>Search, use your location, or tap the map to drop the pin.</p> : null}
        </div>
      )}

      {p.selected ? (
        <div className={s.picked} role="status" aria-live="polite">
          <span className={s.pickedTitle}>Delivery pin set</span>
          <span className={s.pickedAddr}>{p.selected.isResolving ? 'Finding the address…' : p.selected.addressText || 'Address not found for this spot'}</span>
          <span className={s.hint}>GPS {p.selected.coordsText} ({p.selected.sourceText}). The rider navigates to this exact pin, so drag it if it is off.</span>
          {p.selected.note ? <span className={s.hint}>{p.selected.note}</span> : null}
        </div>
      ) : null}

      {p.areaNote && !err ? <p className={s.hint}>{p.areaNote}</p> : null}
      {err ? <p className={s.error} role="alert">⚠ {err}</p> : null}
    </div>
  );
}

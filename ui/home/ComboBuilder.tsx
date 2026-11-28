import u from '../theme/store.module.css';
import s from './home.module.css';

export type ComboStepProps = {
  id: string;
  title: string;
  options: { id: string; label: string; priceLabel: string; isSelected: boolean; onSelect: () => void }[];
};

export type ComboBuilderProps = {
  eyebrow: string;
  title: string;
  text: string;
  /** Shown when the shop runs more than one combo. */
  choices: { id: string; label: string; isActive: boolean; onSelect: () => void }[];
  choicesLabel: string;
  steps: ComboStepProps[];
  bill: {
    title: string;
    rows: { id: string; label: string; priceLabel: string }[];
    /** The combo discount as a bill row, e.g. "Combo savings (15%)  −₹49". */
    savingsRow?: { label: string; priceLabel: string };
    emptyText: string;
    totalLabel: string;
    /** "You save ₹49" pill under the total. */
    saveText?: string;
    isTotalUpdating: boolean;
    addButton: { label: string; isDisabled: boolean; onClick: () => void };
  };
};

export function ComboBuilder(p: ComboBuilderProps) {
  if (p.steps.length === 0) return null;
  return (
    <section className={`${u.sec} ${s.combo}`} id="combo" aria-labelledby="combo-title">
      <div className={u.wrap}>
        <div className={u.eyebrow} style={{ color: 'var(--orange)' }} data-m="eyebrow">{p.eyebrow}</div>
        <h2 id="combo-title" className={`${u.h2} ${s.comboTitle}`} data-m="rv">{p.title}</h2>
        <p className={u.lede} data-m="rv">{p.text}</p>
        {p.choices.length > 1 ? (
          <div className={`${s.tabs} ${s.comboChoices}`} role="toolbar" aria-label={p.choicesLabel}>
            {p.choices.map((c) => <button key={c.id} type="button" className={s.tab} aria-pressed={c.isActive} onClick={c.onSelect}>{c.label}</button>)}
          </div>
        ) : null}
        <div className={s.cbgrid}>
          <div>
            {p.steps.map((st, i) => (
              <div key={st.id} className={s.step} data-m="rv">
                <h3 className={`${u.h3} ${s.stepTitle}`}><span>{i + 1}.</span> {st.title}</h3>
                <div className={s.opts}>
                  {st.options.map((o) => <button key={o.id} type="button" className={s.opt} aria-pressed={o.isSelected} onClick={o.onSelect}><b>{o.label}</b>{o.priceLabel}</button>)}
                </div>
              </div>
            ))}
          </div>
          <aside className={s.bill} aria-live="polite">
            <h3 className={`${u.h3} ${s.billTitle}`}>{p.bill.title}</h3>
            <div className={s.billRows}>
              {p.bill.rows.length ? p.bill.rows.map((r) => <div key={r.id} className={s.billRow}><span>{r.label}</span><span>{r.priceLabel}</span></div>) : <p className={s.billEmpty}>{p.bill.emptyText}</p>}
              {p.bill.savingsRow ? <div className={`${s.billRow} ${s.billSave}`}><span>{p.bill.savingsRow.label}</span><span>{p.bill.savingsRow.priceLabel}</span></div> : null}
            </div>
            <div className={`${s.tot} ${p.bill.saveText ? s.withSave : ''} ${p.bill.isTotalUpdating ? s.totBusy : ''}`}>{p.bill.totalLabel}</div>
            {p.bill.saveText ? <div className={s.sv}>{p.bill.saveText}</div> : null}
            <button type="button" className={`${u.btn} ${u.cr}`} disabled={p.bill.addButton.isDisabled} onClick={p.bill.addButton.onClick}>{p.bill.addButton.label}</button>
          </aside>
        </div>
      </div>
    </section>
  );
}

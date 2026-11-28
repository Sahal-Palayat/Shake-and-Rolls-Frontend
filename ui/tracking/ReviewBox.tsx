import { Button } from '../common/Button';
import { Notice } from '../common/Notice';
import { TextField, type TextFieldProps } from '../common/TextField';
import s from './tracking.module.css';

export type ReviewBoxProps = {
  title: string;
  /** Review already left (now, or earlier): thank-you instead of the form. */
  done?: { title: string; text: string; starsText: string; starsAria: string; comment?: string };
  /** Cannot be reviewed any more (window over). */
  closedText?: string;
  form?: {
    hint: string;
    starsLabel: string;
    stars: { value: number; ariaLabel: string; isOn: boolean }[];
    onSelect: (value: number) => void;
    selectedText: string;
    comment: TextFieldProps;
    submit: { label: string; onClick: () => void; isLoading: boolean };
  };
  errorMessage?: string;
};

export function ReviewBox(p: ReviewBoxProps) {
  return (
    <section className={s.review} aria-label={p.title}>
      <h2 className={s.reviewTitle}>{p.done ? p.done.title : p.title}</h2>
      {p.errorMessage ? <Notice kind="error" text={p.errorMessage} /> : null}
      {p.done ? (
        <div className={s.thanks} role="status">
          <span className={s.thanksStars} role="img" aria-label={p.done.starsAria}>{p.done.starsText}</span>
          <p className={s.hint}>{p.done.text}</p>
          {p.done.comment ? <p className={s.quote}>“{p.done.comment}”</p> : null}
        </div>
      ) : p.closedText ? (
        <p className={s.hint}>{p.closedText}</p>
      ) : p.form ? (
        <>
          <p className={s.hint}>{p.form.hint}</p>
          <div className={s.stars} role="radiogroup" aria-label={p.form.starsLabel}>
            {p.form.stars.map((st) => (
              <button key={st.value} type="button" role="radio" aria-checked={st.isOn} aria-label={st.ariaLabel} className={`${s.star} ${st.isOn ? s.starOn : ''}`} onClick={() => p.form!.onSelect(st.value)}>★</button>
            ))}
          </div>
          <p className={s.starLabel} aria-live="polite">{p.form.selectedText}</p>
          <TextField {...p.form.comment} />
          <div><Button label={p.form.submit.label} variant="primary" onClick={p.form.submit.onClick} isLoading={p.form.submit.isLoading} /></div>
        </>
      ) : null}
    </section>
  );
}

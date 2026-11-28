import s from './home.module.css';

export type WordMarqueeProps = { words: string[] };

/** Two giant rows of category names that slide sideways as you scroll. Decorative. */
export function WordMarquee(p: WordMarqueeProps) {
  const row = Array.from({ length: 4 }, () => p.words).flat();
  const cells = (prefix: string) => row.map((w, i) => <span key={`${prefix}${i}`} className={s.mitem}>{w}<i className={s.dot} /></span>);
  return (
    <section className={s.mword} aria-hidden="true" data-m="mword">
      <div className={s.mrow} data-m="mw1">{cells('a')}</div>
      <div className={`${s.mrow} ${s.mrowOutline}`} data-m="mw2">{cells('b')}</div>
    </section>
  );
}

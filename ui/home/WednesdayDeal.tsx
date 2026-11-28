import u from '../theme/store.module.css';
import s from './home.module.css';

export type WednesdayDealProps = {
  eyebrow: string;
  title: readonly string[];
  text: string;
  countdown: { label: string; days: string; hours: string; minutes: string; seconds: string; units: readonly string[]; statusLabel: string };
  slots: { count: number; claimsLabel: string };
  primary: { label: string; onClick: () => void };
  secondary: { label: string; href: string; onClick: () => void };
  rules: readonly string[];
};

export function WednesdayDeal(p: WednesdayDealProps) {
  const c = p.countdown;
  const vals = [c.days, c.hours, c.minutes, c.seconds];
  return (
    <section className={`${u.sec} ${s.wed}`} id="offers" aria-labelledby="offers-title">
      <div className={`${u.wrap} ${s.wgrid}`}>
        <div>
          <div className={s.one} data-m="one" aria-label="One rupee"><small>₹</small>1</div>
          <h2 id="offers-title" className={`${u.h2} ${s.wedTitle}`} data-m="rv">{p.title[0]}<br />{p.title[1]}</h2>
        </div>
        <div>
          <p className={`${u.lede} ${s.ledeLight}`} data-m="rv">{p.text}</p>
          <div className={s.cd} data-m="cd" role="timer" aria-label={c.label}>
            {vals.map((v, i) => <div key={c.units[i]}><b>{v}</b><span>{c.units[i]}</span></div>)}
          </div>
          <div className={s.small}>{c.statusLabel}</div>
          <div className={s.slots} data-m="slots">{Array.from({ length: p.slots.count }, (_, i) => <i key={i} />)}</div>
          <div className={s.small}>{p.slots.claimsLabel}</div>
          <div className={`${s.cta} ${s.wedCta}`}>
            <button type="button" className={`${u.btn} ${u.or}`} onClick={p.primary.onClick}>{p.primary.label}</button>
            <a className={`${u.btn} ${u.ghost}`} href={p.secondary.href} onClick={(e) => { e.preventDefault(); p.secondary.onClick(); }}>{p.secondary.label}</a>
          </div>
          <ul className={s.wedList}>{p.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}

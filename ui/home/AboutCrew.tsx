import u from '../theme/store.module.css';
import s from './home.module.css';

export type AboutCrewProps = {
  eyebrow: string;
  title: string;
  text: string;
  image: { src: string; width: number; height: number; alt: string };
  values: readonly { id: string; title: string; text: string }[];
};

export function AboutCrew(p: AboutCrewProps) {
  return (
    <section className={u.sec} id="about" aria-labelledby="about-title">
      <div className={`${u.wrap} ${s.cgrid}`}>
        <div className={s.cimg} data-m="cimg"><img src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} loading="lazy" decoding="async" /></div>
        <div>
          <div className={u.eyebrow} style={{ color: 'var(--orange)' }} data-m="eyebrow">{p.eyebrow}</div>
          <h2 id="about-title" className={`${u.h2} ${s.crewTitle}`} data-m="rv">{p.title}</h2>
          <p className={u.lede} data-m="rv">{p.text}</p>
          <div className={s.vals}>{p.values.map((v) => <div key={v.id} data-m="rv"><b>{v.title}</b>{v.text}</div>)}</div>
        </div>
      </div>
    </section>
  );
}

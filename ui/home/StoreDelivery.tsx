import type { ComponentType } from 'react';
import { BagIcon, BikeIcon, CheckIcon, PanIcon } from '../common/icons';
import u from '../theme/store.module.css';
import s from './home.module.css';

const ICONS: Record<string, ComponentType<{ className?: string }>> = { bag: BagIcon, pan: PanIcon, bike: BikeIcon, check: CheckIcon };

export type StoreDeliveryProps = {
  store: { image: { src: string; width: number; height: number; alt: string }; title: string; text: string };
  delivery: { eyebrow: string; title: string; steps: readonly { id: string; icon: string; title: string; text: string }[] };
};

export function StoreDelivery(p: StoreDeliveryProps) {
  return (
    <section className={s.store} id="delivery" aria-labelledby="delivery-title">
      <div className={s.spin} data-m="spin">
        <img src={p.store.image.src} width={p.store.image.width} height={p.store.image.height} alt={p.store.image.alt} loading="lazy" decoding="async" />
        <div className={s.shade} />
        <div className={`${u.wrap} ${s.stx}`} data-m="stx"><h2 className={`${u.h2} ${s.spinTitle}`}>{p.store.title}</h2><p>{p.store.text}</p></div>
      </div>
      <div className={`${u.wrap} ${u.sec}`}>
        <div className={u.eyebrow} data-m="eyebrow">{p.delivery.eyebrow}</div>
        <h2 id="delivery-title" className={`${u.h2} ${s.delivTitle}`} data-m="rv">{p.delivery.title}</h2>
        <ol className={s.steps} data-m="dsteps" style={{ listStyle: 'none', padding: 0 }}>
          <li className={s.line} aria-hidden="true" style={{ listStyle: 'none' }}><i data-m="dline" /></li>
          {p.delivery.steps.map((st) => { const Icon = ICONS[st.icon]; return (
            <li key={st.id} className={s.st} data-m="st">
              <div className={s.circle}>{Icon ? <Icon className={u.ico} /> : null}</div>
              <h3 className={`${u.h3} ${s.stTitle}`}>{st.title}</h3>
              <p>{st.text}</p>
            </li>
          ); })}
        </ol>
      </div>
    </section>
  );
}

import type { ComponentType } from 'react';
import { BikeIcon, CardIcon, FlameIcon } from '../common/icons';
import u from '../theme/store.module.css';
import s from './home.module.css';

type Img = { src: string; width: number; height: number; alt: string };
const ICONS: Record<string, ComponentType<{ className?: string }>> = { bike: BikeIcon, card: CardIcon, flame: FlameIcon };

export type HomeHeroProps = {
  ariaLabel: string;
  headline: readonly (readonly string[])[];
  lead: string;
  primaryCta: { label: string; href: string; onClick: () => void };
  secondaryCta: { label: string; href: string; onClick: () => void };
  perks: readonly { id: string; icon: string; label: string }[];
  photoRoll: Img;
  photoShakes: Img;
  sticker: { big: string; small: readonly string[] };
  /** Hairline outline of the real logo behind the headline. Decorative. */
  ghost: { src: string; width: number; height: number };
};

export function HomeHero(p: HomeHeroProps) {
  return (
    <header className={s.hero} id="top" aria-label={p.ariaLabel} data-m="hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.ghostword} data-m="ghost" src={p.ghost.src} width={p.ghost.width} height={p.ghost.height} alt="" aria-hidden="true" decoding="async" />
      <div className={`${u.wrap} ${s.hgrid}`}>
        <div data-m="htx">
          <h1 className={s.h1}>
            {p.headline.map((line, li) => (
              <span key={li}>
                {line.map((w, wi) => (<span key={w}><span className={s.w}><span data-m="h1w">{w}</span></span>{wi < line.length - 1 ? ' ' : ''}</span>))}
                {li < p.headline.length - 1 ? <br /> : null}
              </span>
            ))}
          </h1>
          <p className={s.lead} data-m="fade">{p.lead}</p>
          <div className={s.cta} data-m="fade">
            <a className={`${u.btn} ${u.cr}`} href={p.primaryCta.href} onClick={(e) => { e.preventDefault(); p.primaryCta.onClick(); }}>{p.primaryCta.label} <span aria-hidden="true">→</span></a>
            <a className={`${u.btn} ${u.ghost}`} href={p.secondaryCta.href} onClick={(e) => { e.preventDefault(); p.secondaryCta.onClick(); }}>{p.secondaryCta.label}</a>
          </div>
          <div className={s.perks} data-m="fade">
            {p.perks.map((k) => { const Icon = ICONS[k.icon]; return <span key={k.id} className={s.perk}>{Icon ? <Icon className={u.ico} /> : null}{k.label}</span>; })}
          </div>
        </div>
        <div className={s.hpic} data-m="hpic">
          <div className={`${s.ph} ${s.p1}`} data-m="p1"><img src={p.photoRoll.src} width={p.photoRoll.width} height={p.photoRoll.height} alt={p.photoRoll.alt} fetchPriority="high" /></div>
          <div className={`${s.ph} ${s.p2}`} data-m="p2"><img src={p.photoShakes.src} width={p.photoShakes.width} height={p.photoShakes.height} alt={p.photoShakes.alt} /></div>
          <div className={s.sticker} data-m="sticker"><span><b>{p.sticker.big}</b>{p.sticker.small[0]}<br />{p.sticker.small[1]}</span></div>
          <svg className={s.spiral} data-m="spiral" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 20a2 2 0 1 1 2-2 5 5 0 0 1-5 5 8 8 0 0 1-8-8 11 11 0 0 1 11-11 14 14 0 0 1 14 14" fill="none" stroke="#fce4c0" strokeWidth="3" strokeLinecap="round" /></svg>
        </div>
      </div>
      <svg className={s.wave} viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 32c120-32 240-32 360 0s240 32 360 0 240-32 360 0 240 32 360 0v32H0Z" fill="var(--bg)" /></svg>
    </header>
  );
}

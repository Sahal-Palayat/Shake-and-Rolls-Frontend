import u from '../theme/store.module.css';
import s from './home.module.css';

export type ReelPanelProps = {
  id: string;
  eyebrow: string;
  title: readonly string[];
  text: string;
  button: { label: string; href: string; onClick: () => void };
  /** A photo (static brand photo or the first item's picture from the menu) or, failing that, the line drawing. */
  image?: { src: string; width: number; height: number; alt: string };
  art?: { paths: readonly string[]; rect: { x: number; y: number; width: number; height: number; rx: number }; caption: string };
};

export type FoodReelProps = { ariaLabel: string; panels: ReelPanelProps[] };

const TONES = ['', s.tone1, s.tone2, s.tone3];

export function FoodReel(p: FoodReelProps) {
  if (p.panels.length === 0) return null;
  const n = p.panels.length;
  return (
    <section className={s.reel} id="reel" aria-label={p.ariaLabel} data-m="reel" style={{ ['--n' as string]: n }}>
      <div className={s.track} data-m="track">
        {p.panels.map((panel, i) => (
          <article key={panel.id} className={`${s.panel} ${TONES[i % 4]}`} data-m="panel">
            {i === 1 ? <div className={s.blob} data-m="blob" /> : null}
            <div className={`${u.wrap} ${s.pin}`}>
              <div data-m="ptx">
                <div className={u.eyebrow}>{panel.eyebrow}</div>
                <h2 className={s.panelTitle}>{panel.title.map((t, ti) => <span key={t}>{t}{ti < panel.title.length - 1 ? <br /> : null}</span>)}</h2>
                <p className={s.panelText}>{panel.text}</p>
                <a className={`${u.btn} ${i % 4 === 1 ? u.or : u.cr}`} href={panel.button.href} onClick={(e) => { e.preventDefault(); panel.button.onClick(); }}>{panel.button.label}</a>
              </div>
              {panel.image ? (
                <div className={s.frame} data-m="frame">
                  <img src={panel.image.src} width={panel.image.width} height={panel.image.height} alt={panel.image.alt} loading="lazy" decoding="async" />
                  {i === 0 ? <div className={s.tear} data-m="tear" /> : null}
                </div>
              ) : panel.art ? (
                <div className={`${s.frame} ${s.ill}`} data-m="frame">
                  <svg viewBox="0 0 200 170" data-m="art" role="img" aria-label={panel.eyebrow}>
                    {panel.art.paths.map((d) => <path key={d} d={d} />)}
                    <rect {...panel.art.rect} />
                  </svg>
                  <small>{panel.art.caption}</small>
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <div className={s.reelDots} aria-hidden="true">{p.panels.map((panel) => <i key={panel.id}><b /></i>)}</div>
    </section>
  );
}

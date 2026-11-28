import type { RefObject } from 'react';
import { Button } from '../common/Button';
import s from './trackingMap.module.css';

export type TrackingMapProps = {
  /** The map is drawn into this element by the hook. */
  mapRef: RefObject<HTMLDivElement | null>;
  title: string;
  /** Maps could not load. The status and times below still work. */
  mapsError?: string;
  destinationLabel: string;
  /** "On the way" */
  statusLabel: string;
  /** Absent until a route is known, and while the position is stale. */
  eta?: { text: string; arrivalLabel?: string; isEstimate: boolean };
  /** Absent until the first position arrives. */
  lastUpdate?: { text: string; isStale: boolean };
  staleText?: string;
  /** Shown instead of the marker until the first position arrives. */
  waitingText?: string;
  legend: { label: string; color: string }[];
  recenter: { label: string; onClick: () => void; isDisabled: boolean };
};

export function TrackingMap(p: TrackingMapProps) {
  return (
    <section className={s.card} aria-label={p.title}>
      <div className={s.head}>
        <h2 className={s.title}>{p.title}</h2>
        <span className={s.status}>{p.statusLabel}</span>
      </div>

      {p.eta ? (
        <p className={s.eta} role="status" aria-live="polite">
          <span className={s.etaMain}>{p.eta.text}{p.eta.isEstimate ? ' (estimate)' : ''}</span>
          {p.eta.arrivalLabel ? <span className={s.etaSub}>{p.eta.arrivalLabel}</span> : null}
        </p>
      ) : null}
      {p.waitingText ? <p className={s.waiting} role="status">{p.waitingText}</p> : null}

      {p.mapsError ? (
        <p className={s.warn} role="alert">⚠ {p.mapsError}</p>
      ) : (
        <>
          <div ref={p.mapRef} className={s.map} role="application" aria-label={`Map showing your rider and the delivery to ${p.destinationLabel}`} />
          <ul className={s.legend} aria-label="Map key">
            {p.legend.map((l) => (
              <li key={l.label} className={s.legendItem}>
                <span className={s.swatch} style={{ background: l.color }} aria-hidden="true" />
                {l.label}
              </li>
            ))}
          </ul>
          <div className={s.controls}>
            <Button label={p.recenter.label} variant="ghost" size="sm" onClick={p.recenter.onClick} isDisabled={p.recenter.isDisabled} />
          </div>
        </>
      )}

      {p.lastUpdate ? <p className={`${s.updated} ${p.lastUpdate.isStale ? s.updatedStale : ''}`}>{p.lastUpdate.text}</p> : null}
      {p.staleText ? <p className={s.warn} role="status">{p.staleText}</p> : null}
    </section>
  );
}

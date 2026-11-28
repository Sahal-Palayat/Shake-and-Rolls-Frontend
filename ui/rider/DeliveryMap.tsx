import type { RefObject } from 'react';
import { Button } from '../common/Button';
import s from './riderMap.module.css';

export type DeliveryMapProps = {
  /** The map is drawn into this element by the hook. */
  mapRef: RefObject<HTMLDivElement | null>;
  title: string;
  /** Maps could not load. The Navigate button still works. */
  mapsError?: string;
  destinationLabel: string;
  /** "2.3 km · about 8 min". Absent until the rider's position is known. */
  summary?: { text: string; isEstimate: boolean };
  awayText?: string;
  riderStatus: { text: string; kind: 'ok' | 'warn' | 'idle' };
  onRetryLocation?: () => void;
  legend: { label: string; color: string }[];
  recenter: { label: string; onClick: () => void; isDisabled: boolean };
};

export function DeliveryMap(p: DeliveryMapProps) {
  return (
    <section className={s.card} aria-label={p.title}>
      <h2 className={s.title}>{p.title}</h2>
      {p.summary ? (
        <p className={s.summary} role="status" aria-live="polite">
          <span className={s.summaryMain}>{p.summary.text}</span>
          <span className={s.summaryTo}>to the customer</span>
        </p>
      ) : null}
      {p.awayText ? <p className={s.arrived} role="status">{p.awayText}</p> : null}

      {p.mapsError ? (
        <p className={s.warn} role="alert">⚠ {p.mapsError} Use Navigate to open Google Maps instead.</p>
      ) : (
        <>
          <div ref={p.mapRef} className={s.map} role="application" aria-label={`Map showing the delivery to ${p.destinationLabel}`} />
          <ul className={s.legend} aria-label="Map key">
            {p.legend.map((l) => (
              <li key={l.label} className={s.legendItem}>
                <span className={s.swatch} style={{ background: l.color }} aria-hidden="true" />
                {l.label}
              </li>
            ))}
            {p.summary?.isEstimate ? <li className={s.legendItem}>Dashed line = straight-line estimate</li> : null}
          </ul>
          <div className={s.controls}>
            <Button label={p.recenter.label} variant="ghost" size="sm" onClick={p.recenter.onClick} isDisabled={p.recenter.isDisabled} />
          </div>
        </>
      )}

      {p.riderStatus.text ? (
        <p className={p.riderStatus.kind === 'warn' ? s.warn : s.note} role={p.riderStatus.kind === 'warn' ? 'alert' : 'status'}>
          {p.riderStatus.kind === 'warn' ? '⚠ ' : ''}
          {p.riderStatus.text}
          {p.onRetryLocation ? (
            <>
              {' '}
              <button type="button" className={s.retry} onClick={p.onRetryLocation}>Try again</button>
            </>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}

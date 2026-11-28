import s from './riderMap.module.css';

export type DeliveryStepProps = { id: string; label: string; state: 'done' | 'current' | 'todo'; timeLabel?: string };

/** The rider's progress strip: Assigned > Accepted > Picked up > Out for delivery > Delivered. */
export function DeliverySteps({ steps, label }: { steps: DeliveryStepProps[]; label: string }) {
  if (!steps.length) return null;
  return (
    <ol className={s.steps} aria-label={label}>
      {steps.map((x) => (
        <li key={x.id} className={`${s.step} ${x.state === 'done' ? s.stepDone : x.state === 'current' ? s.stepNow : ''}`} aria-current={x.state === 'current' ? 'step' : undefined}>
          <span className={s.dot} aria-hidden="true">{x.state === 'done' ? '✓' : ''}</span>
          <span className={s.stepLabel}>{x.label}</span>
          {x.timeLabel ? <span className={s.stepTime}>{x.timeLabel}</span> : null}
        </li>
      ))}
    </ol>
  );
}

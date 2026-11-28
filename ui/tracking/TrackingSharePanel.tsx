import { Button } from '../common/Button';
import { Notice } from '../common/Notice';
import s from './tracking.module.css';

export type TrackingSharePanelProps = {
  title: string;
  hint: string;
  /** No link yet: one button makes it. */
  create?: { label: string; onClick: () => void; isLoading: boolean };
  /** Link made: three actions. WhatsApp and SMS are plain links, so the phone opens the app itself and the person presses Send. */
  ready?: {
    urlText: string;
    whatsapp: { label: string; href: string };
    sms: { label: string; href: string };
    copy: { label: string; onClick: () => void };
    copiedText?: string;
    expiresText: string;
  };
  revoke?: { label: string; onClick: () => void; isBusy: boolean };
  errorMessage?: string;
};

export function TrackingSharePanel(p: TrackingSharePanelProps) {
  return (
    <section className={s.panel} aria-label={p.title}>
      <h2 className={s.panelTitle}>{p.title}</h2>
      <p className={s.hint}>{p.hint}</p>
      {p.errorMessage ? <Notice kind="error" text={p.errorMessage} /> : null}
      {p.create ? <div><Button label={p.create.label} variant="primary" onClick={p.create.onClick} isLoading={p.create.isLoading} /></div> : null}
      {p.ready ? (
        <>
          <div className={s.linkRow}>
            <a className={s.linkBtn} href={p.ready.whatsapp.href} target="_blank" rel="noopener noreferrer">{p.ready.whatsapp.label}</a>
            <a className={s.linkBtn} href={p.ready.sms.href}>{p.ready.sms.label}</a>
            <button type="button" className={s.linkBtn} onClick={p.ready.copy.onClick}>{p.ready.copy.label}</button>
          </div>
          {p.ready.copiedText ? <p className={s.copied} role="status">✓ {p.ready.copiedText}</p> : null}
          <div className={s.urlBox}>{p.ready.urlText}</div>
          <p className={s.meta}>{p.ready.expiresText}</p>
        </>
      ) : null}
      {p.revoke ? <div><Button label={p.revoke.label} variant="danger" size="sm" onClick={p.revoke.onClick} isLoading={p.revoke.isBusy} /></div> : null}
    </section>
  );
}

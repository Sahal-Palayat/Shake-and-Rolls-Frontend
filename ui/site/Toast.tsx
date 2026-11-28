import s from './site.module.css';

export type ToastProps = { text: string; isVisible: boolean };

/** One short message at the bottom of the screen. Announced politely to screen readers. */
export function Toast(p: ToastProps) {
  return <div className={`${s.toast} ${p.isVisible ? s.toastOn : ''}`} role="status" aria-live="polite">{p.text}</div>;
}

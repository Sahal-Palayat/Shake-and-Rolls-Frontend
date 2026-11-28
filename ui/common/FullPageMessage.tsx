import s from './common.module.css';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';

export type FullPageMessageProps = { message: string; isLoading?: boolean; actionLabel?: string; onAction?: () => void };

export function FullPageMessage(p: FullPageMessageProps) {
  return (
    <main className={s.fullPage} aria-live="polite">
      {p.isLoading ? (
        <div className={s.loadingStack} role="progressbar" aria-label="Loading">
          <Skeleton height="4.5rem" />
          <Skeleton height="1.25rem" />
          <Skeleton height="1.25rem" className={s.short} />
        </div>
      ) : null}
      {p.isLoading ? <p className={s.loadingText}>{p.message}</p> : <EmptyState text={p.message} actionLabel={p.actionLabel} onAction={p.onAction} />}
    </main>
  );
}

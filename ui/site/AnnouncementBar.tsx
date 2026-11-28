import s from './site.module.css';

export type AnnouncementProps = { id: string; highlight?: string; text: string };

export type AnnouncementBarProps = { label: string; items: AnnouncementProps[] };

/** Slow marquee of offers above the header. The list is doubled so the loop has no seam. */
export function AnnouncementBar(p: AnnouncementBarProps) {
  const row = [...p.items, ...p.items];
  return (
    <div className={s.ann} aria-label={p.label} role="region">
      <div className={s.annTrack}>
        {row.map((a, i) => (
          <span key={`${a.id}-${i}`} aria-hidden={i >= p.items.length ? 'true' : undefined}>
            {a.highlight ? <b>{a.highlight}</b> : null}{a.highlight ? ' ' : ''}{a.text}
          </span>
        ))}
      </div>
    </div>
  );
}

import s from './common.module.css';

export type SkeletonProps = { as?: 'div' | 'li'; height?: string; className?: string };

/** Cream loading placeholder with a soft pulse. Used instead of spinners everywhere. */
export function Skeleton(p: SkeletonProps) {
  const Tag = p.as ?? 'div';
  return <Tag className={`${s.skeleton} ${p.className ?? ''}`} style={p.height ? { height: p.height } : undefined} />;
}

import { Swirl } from '../common/Swirl';

export type MenuPlaceholderProps = {
  heading: string;
  message: string;
};

export function MenuPlaceholder(p: MenuPlaceholderProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center text-ink">
      <Swirl size={72} />
      <h1 className="font-heading text-[2.125rem] leading-[2.5625rem] tracking-tight text-ink">{p.heading}</h1>
      <p className="max-w-[28ch] text-[1.0625rem] leading-[1.375rem] text-muted">{p.message}</p>
    </main>
  );
}

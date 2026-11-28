export type BrandLogoProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  /** Decorative copies (loader, footer) pass an empty alt so screen readers hear the name once. */
  isDecorative?: boolean;
  isPriority?: boolean;
};

/** The brand logo (files live in /public/brand, chosen in features/site/brand.ts). */
export function BrandLogo(p: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={p.className}
      src={p.src}
      alt={p.isDecorative ? '' : p.alt}
      width={p.width}
      height={p.height}
      decoding="async"
      fetchPriority={p.isPriority ? 'high' : undefined}
    />
  );
}

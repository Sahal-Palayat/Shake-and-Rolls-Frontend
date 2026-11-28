/** The logo's spiral as a small decorative motif, with an optional butter sparkle. Purely decorative. */
const SPIRAL = 'M34.0 32.0 L34.3 32.4 L34.6 33.0 L34.6 33.7 L34.5 34.4 L34.3 35.1 L33.8 35.8 L33.1 36.5 L32.3 37.0 L31.3 37.3 L30.2 37.4 L29.1 37.3 L27.9 37.0 L26.7 36.4 L25.7 35.5 L24.8 34.3 L24.1 33.0 L23.7 31.5 L23.6 29.8 L23.8 28.1 L24.4 26.5 L25.3 24.9 L26.5 23.4 L28.1 22.2 L30.0 21.3 L32.0 20.7 L34.2 20.5 L36.4 20.8 L38.6 21.5 L40.7 22.7 L42.6 24.3 L44.2 26.2 L45.4 28.5 L46.2 31.1 L46.5 33.8 L46.3 36.6 L45.5 39.4 L44.1 42.0 L42.3 44.4 L39.9 46.4 L37.2 48.0 L34.2 49.1 L30.9 49.6 L27.5 49.4 L24.2 48.6 L21.0 47.1 L18.1 45.1 L15.6 42.4 L13.6 39.3 L12.2 35.8 L11.4 32.0 L11.4 28.1 L12.2 24.2 L13.7 20.4 L15.9 16.9 L18.8 13.9 L22.3 11.4 L26.2 9.6 L30.5 8.5 L35.0 8.3 L39.5 8.9 L43.9 10.4 L48.0 12.7 L51.6 15.8 L54.6 19.6 L56.9 23.9 L58.3 28.7 L58.8 33.7 L58.4 38.8 L57.0 43.8 L54.7 48.5';

export function Swirl({ size = 72, hasSparkle = true }: { size?: number; hasSparkle?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="30" fill="var(--cream)" />
      <path d={SPIRAL} stroke="var(--orange)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {hasSparkle ? <path d="M52 6l1.8 4.6L58 12l-4.2 1.4L52 18l-1.8-4.6L46 12l4.2-1.4z" fill="var(--butter)" /> : null}
    </svg>
  );
}

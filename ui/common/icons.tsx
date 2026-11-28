import type { ReactNode } from 'react';

/** Small stroke icons used across the storefront (24x24 grid, drawn with currentColor). Purely decorative: aria-hidden. */
type IconProps = { className?: string };

const Svg = ({ className, children }: IconProps & { children: ReactNode }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">{children}</svg>
);

export const SearchIcon = (p: IconProps) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>;
export const HeartIcon = (p: IconProps) => <Svg {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></Svg>;
export const UserIcon = (p: IconProps) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></Svg>;
export const BagIcon = (p: IconProps) => <Svg {...p}><path d="M5 7h14l-1.5 12h-11Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></Svg>;
export const MenuIcon = (p: IconProps) => <Svg {...p}><path d="M4 8h16M4 16h16" /></Svg>;
export const CloseIcon = (p: IconProps) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
export const BikeIcon = (p: IconProps) => <Svg {...p}><circle cx="6" cy="17" r="3" /><circle cx="18" cy="17" r="3" /><path d="M6 17h6l3-8h3M9 9h4" /></Svg>;
export const CardIcon = (p: IconProps) => <Svg {...p}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" /></Svg>;
export const FlameIcon = (p: IconProps) => <Svg {...p}><path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-4 2-6 5-10Z" /></Svg>;
export const PanIcon = (p: IconProps) => <Svg {...p}><path d="M4 13h16M6 13c0-4 3-7 6-7s6 3 6 7M4 17h16" /></Svg>;
export const CheckIcon = (p: IconProps) => <Svg {...p}><path d="m5 12 5 5 9-10" /></Svg>;

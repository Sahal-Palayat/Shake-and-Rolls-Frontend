import type { MouseEvent } from 'react';
import { BagIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from '../common/icons';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import u from '../theme/store.module.css';
import s from './site.module.css';

export type SiteLinkProps = { href: string; label: string; isActive: boolean; onClick: (e: MouseEvent) => void };

export type SiteHeaderProps = {
  navLabel: string;
  logo: BrandLogoProps;
  home: { href: string; label: string; onClick: (e: MouseEvent) => void };
  links: SiteLinkProps[];
  /** True once the page has scrolled a little: the bar gets a shadow and the logo shrinks. */
  isCompact: boolean;
  searchButton: { label: string; onClick: () => void };
  wishlistButton: { label: string; count: number; onClick: () => void };
  accountLink: { label: string; href: string; onClick: (e: MouseEvent) => void };
  cartButton: { label: string; count: number; bumpKey: number; onClick: () => void };
  menuButton: { label: string; onClick: () => void };
};

export function SiteHeader(p: SiteHeaderProps) {
  return (
    <nav className={`${s.nav} ${p.isCompact ? s.navSm : ''}`} aria-label={p.navLabel}>
      <div className={`${u.wrap} ${s.navInner}`}>
        <a className={s.home} href={p.home.href} aria-label={p.home.label} onClick={p.home.onClick}>
          <BrandLogo {...p.logo} className={s.logo} isPriority />
        </a>
        <div className={s.links}>
          {p.links.map((l) => (
            <a key={l.href} href={l.href} className={`${s.link} ${l.isActive ? s.linkActive : ''}`} aria-current={l.isActive ? 'page' : undefined} onClick={l.onClick}>{l.label}</a>
          ))}
        </div>
        <div className={s.icons}>
          <button type="button" className={s.ic} aria-label={p.searchButton.label} onClick={p.searchButton.onClick}><SearchIcon className={u.ico} /></button>
          <button type="button" className={`${s.ic} ${s.hideS}`} aria-label={p.wishlistButton.label} onClick={p.wishlistButton.onClick}>
            <HeartIcon className={u.ico} />
            <span className={s.badge}>{p.wishlistButton.count}</span>
          </button>
          <a className={`${s.ic} ${s.hideS}`} href={p.accountLink.href} aria-label={p.accountLink.label} onClick={p.accountLink.onClick}><UserIcon className={u.ico} /></a>
          <button type="button" className={s.ic} aria-label={p.cartButton.label} onClick={p.cartButton.onClick}>
            <BagIcon className={u.ico} />
            <span key={p.cartButton.bumpKey} className={`${s.badge} ${p.cartButton.bumpKey > 0 ? s.bump : ''}`}>{p.cartButton.count}</span>
          </button>
          <button type="button" className={`${s.ic} ${s.burger}`} aria-label={p.menuButton.label} onClick={p.menuButton.onClick}><MenuIcon className={u.ico} /></button>
        </div>
      </div>
    </nav>
  );
}

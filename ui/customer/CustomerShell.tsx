import type { ReactNode } from 'react';
import { AnnouncementBar, type AnnouncementBarProps } from '../site/AnnouncementBar';
import { MobileCartBar, type MobileCartBarProps } from '../site/MobileCartBar';
import { MobileMenu, type MobileMenuProps } from '../site/MobileMenu';
import { SearchOverlay, type SearchOverlayProps } from '../site/SearchOverlay';
import { SiteFooter, type SiteFooterProps } from '../site/SiteFooter';
import { SiteHeader, type SiteHeaderProps } from '../site/SiteHeader';
import { Toast, type ToastProps } from '../site/Toast';
import s from './customer.module.css';

export type CustomerShellProps = {
  announcements: AnnouncementBarProps;
  header: SiteHeaderProps;
  mobileMenu: MobileMenuProps;
  search: SearchOverlayProps;
  footer: SiteFooterProps;
  toast: ToastProps;
  cartBar: MobileCartBarProps;
  /** The home page runs edge to edge; every other page sits in a centred column. */
  isFullBleed: boolean;
  children: ReactNode;
};

export function CustomerShell(p: CustomerShellProps) {
  return (
    <div className={`${s.root} ${p.cartBar.isVisible ? s.hasFab : ''}`}>
      <AnnouncementBar {...p.announcements} />
      <SiteHeader {...p.header} />
      <main className={`${s.main} ${p.isFullBleed ? '' : s.page}`} id="main">{p.children}</main>
      <SiteFooter {...p.footer} />
      <MobileMenu {...p.mobileMenu} />
      <SearchOverlay {...p.search} />
      <MobileCartBar {...p.cartBar} />
      <Toast {...p.toast} />
    </div>
  );
}

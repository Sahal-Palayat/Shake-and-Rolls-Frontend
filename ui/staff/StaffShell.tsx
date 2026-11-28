'use client';

import type { ReactNode } from 'react';
import { NavPills, TabBar } from '../common/NavPills';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import { Blobs } from '../theme/Blobs';
import s from './staff.module.css';

export type StaffNavItemProps = { href: string; label: string; isActive: boolean };

export type StaffShellProps = {
  brandLabel: string;
  logo: BrandLogoProps;
  navItems: StaffNavItemProps[];
  userName: string;
  roleLabel: string;
  logoutLabel: string;
  onNavigate: (href: string) => void;
  onLogout: () => void;
  children: ReactNode;
};

export function StaffShell(p: StaffShellProps) {
  return (
    <div className={s.shell}>
      <Blobs />
      <header className={s.header}>
        <span className={s.brand}><BrandLogo {...p.logo} alt={p.brandLabel} className={s.brandLogo} isPriority /></span>
        <div className={s.navSlot}>
          <NavPills items={p.navItems} ariaLabel="Staff" pillId="staff-pill" onNavigate={p.onNavigate} />
        </div>
        <div className={s.user}>
          <span className={s.userText}>
            <strong>{p.userName}</strong>
            <span className={s.role}>{p.roleLabel}</span>
          </span>
          <button type="button" className={s.logout} onClick={p.onLogout}>{p.logoutLabel}</button>
        </div>
      </header>
      <main className={s.main}>{p.children}</main>
      <TabBar items={p.navItems} ariaLabel="Staff" pillId="staff-tab-pill" onNavigate={p.onNavigate} />
    </div>
  );
}

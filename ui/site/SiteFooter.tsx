import type { MouseEvent, RefObject } from 'react';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import u from '../theme/store.module.css';
import s from './site.module.css';

export type FooterLinkProps = { href: string; label: string; onClick: (e: MouseEvent) => void };

export type SiteFooterProps = {
  id: string;
  logo: BrandLogoProps;
  alert: {
    title: string;
    phoneRef: RefObject<HTMLInputElement | null>;
    phoneLabel: string;
    phonePlaceholder: string;
    phone: string;
    onPhoneChange: (v: string) => void;
    consentLabel: string;
    isConsentChecked: boolean;
    onConsentChange: (v: boolean) => void;
    submitLabel: string;
    onSubmit: () => void;
  };
  menuColumn: { title: string; links: FooterLinkProps[] };
  brandColumn: { title: string; links: FooterLinkProps[] };
  copyright: string;
  tagline: string;
};

export function SiteFooter(p: SiteFooterProps) {
  return (
    <footer className={s.footer} id={p.id}>
      <div className={u.wrap}>
        <BrandLogo {...p.logo} className={s.fbig} isDecorative />
        <div className={s.fgrid}>
          <div>
            <h3>{p.alert.title}</h3>
            <form className={s.sub} noValidate onSubmit={(e) => { e.preventDefault(); p.alert.onSubmit(); }}>
              <div className={s.subRow}>
                <input ref={p.alert.phoneRef} className={s.phone} type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} placeholder={p.alert.phonePlaceholder} aria-label={p.alert.phoneLabel} value={p.alert.phone} onChange={(e) => p.alert.onPhoneChange(e.target.value)} />
                <button type="submit" className={`${u.btn} ${u.cr}`}>{p.alert.submitLabel}</button>
              </div>
              <label className={s.ck}>
                <input type="checkbox" checked={p.alert.isConsentChecked} onChange={(e) => p.alert.onConsentChange(e.target.checked)} />
                {p.alert.consentLabel}
              </label>
            </form>
          </div>
          <div>
            <h3>{p.menuColumn.title}</h3>
            {p.menuColumn.links.map((l) => <a key={l.href} href={l.href} onClick={l.onClick}>{l.label}</a>)}
          </div>
          <div>
            <h3>{p.brandColumn.title}</h3>
            {p.brandColumn.links.map((l) => <a key={l.href} href={l.href} onClick={l.onClick}>{l.label}</a>)}
          </div>
        </div>
        <div className={s.copy}><span>{p.copyright}</span><span>{p.tagline}</span></div>
      </div>
    </footer>
  );
}

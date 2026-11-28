import type { RefObject } from 'react';
import { BrandLogo, type BrandLogoProps } from '../brand/BrandLogo';
import { AboutCrew, type AboutCrewProps } from './AboutCrew';
import { ComboBuilder, type ComboBuilderProps } from './ComboBuilder';
import { FoodReel, type FoodReelProps } from './FoodReel';
import { HomeHero, type HomeHeroProps } from './HomeHero';
import { MenuSection, type MenuSectionProps } from './MenuSection';
import { StoreDelivery, type StoreDeliveryProps } from './StoreDelivery';
import { WednesdayDeal, type WednesdayDealProps } from './WednesdayDeal';
import { WordMarquee, type WordMarqueeProps } from './WordMarquee';
import s from './home.module.css';

export type HomePageProps = {
  rootRef: RefObject<HTMLDivElement | null>;
  loader: { logo: BrandLogoProps };
  hero: HomeHeroProps;
  marquee: WordMarqueeProps;
  reel: FoodReelProps;
  menu: MenuSectionProps;
  wednesday: WednesdayDealProps;
  combo: ComboBuilderProps;
  storeDelivery: StoreDeliveryProps;
  about: AboutCrewProps;
};

/** The home page, section by section. No logic here: the feature hook supplies finished props and attaches the scroll motion to `rootRef`. */
export function HomePage(p: HomePageProps) {
  return (
    <div ref={p.rootRef} className={s.page}>
      <div className={s.loader} data-m="loader" aria-hidden="true">
        <span className={s.lring} data-m="lring" />
        <span className={s.lring} data-m="lring" />
        {/* The logo is drawn twice and cut in half so the top line ("Shake") and the bottom line ("& Rolls") can arrive separately. */}
        <div className={s.lstage} data-m="lstage">
          <div className={`${s.lhalf} ${s.ltop}`} data-m="ltop"><BrandLogo {...p.loader.logo} isDecorative isPriority /></div>
          <div className={`${s.lhalf} ${s.lbot}`} data-m="lbot"><BrandLogo {...p.loader.logo} isDecorative /></div>
        </div>
        <span className={s.lbar} data-m="lbarwrap"><i data-m="lbar" /></span>
        <svg className={s.lwave} viewBox="0 0 1440 64" preserveAspectRatio="none"><path d="M0 0h1440v34c-120 30-240 30-360 0s-240-30-360 0-240 30-360 0-240-30-360 0Z" fill="var(--orange)" /></svg>
      </div>
      <div className={s.prog} data-m="prog" aria-hidden="true" />
      <HomeHero {...p.hero} />
      <WordMarquee {...p.marquee} />
      <FoodReel {...p.reel} />
      <MenuSection {...p.menu} />
      <WednesdayDeal {...p.wednesday} />
      <ComboBuilder {...p.combo} />
      <StoreDelivery {...p.storeDelivery} />
      <AboutCrew {...p.about} />
    </div>
  );
}

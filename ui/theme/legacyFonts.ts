import { Anton, Barlow_Condensed, Lilita_One, Londrina_Solid, Pacifico, Titan_One } from 'next/font/google';

/* Fonts of the previous /home landing page (ui/landing, components/). That page is no longer routed (/home redirects to /).
 * Nothing imports this file, so these fonts are not loaded. To bring the old landing back, add
 * `legacyLandingFontVariables` to the <html> className in app/layout.tsx. */
const display = Londrina_Solid({ subsets: ['latin'], weight: '400', variable: '--font-display' });
const chunky = Titan_One({ subsets: ['latin'], weight: '400', variable: '--font-chunky' });
const condensed = Anton({ subsets: ['latin'], weight: '400', variable: '--font-condensed' });
const bodyCondensed = Barlow_Condensed({ subsets: ['latin'], weight: ['800', '900'], variable: '--font-body-condensed' });
const lilita = Lilita_One({ subsets: ['latin'], weight: '400', variable: '--font-lilita' });
const pacifico = Pacifico({ subsets: ['latin'], weight: '400', variable: '--font-pacifico' });
export const legacyLandingFontVariables = [pacifico, display, chunky, condensed, bodyCondensed, lilita].map((f) => f.variable).join(' ');

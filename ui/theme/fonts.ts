import { Bagel_Fat_One, Bricolage_Grotesque, Kanit } from 'next/font/google';

/* App fonts. next/font self-hosts them, so there is no layout shift.
 * Bagel Fat One: display headlines and button labels. Bricolage Grotesque: headings and body. Kanit: small UI labels. */
const bagel = Bagel_Fat_One({ subsets: ['latin'], weight: '400', variable: '--font-display-face', display: 'swap' });
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz'], variable: '--font-body-face', display: 'swap' });
const kanit = Kanit({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-ui-face', display: 'swap' });

/** className for <html> that exposes every font as a CSS variable. */
export const fontVariables = [bricolage, bagel, kanit].map((f) => f.variable).join(' ');

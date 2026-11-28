import type { Metadata } from 'next';

// The token is in the URL: never index this page, never send the URL to other sites in the Referer header.
export const metadata: Metadata = {
  title: 'Track your delivery',
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}

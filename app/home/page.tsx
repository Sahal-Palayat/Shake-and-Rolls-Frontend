import { permanentRedirect } from 'next/navigation';

/** The home page now lives at "/". The old landing page files (ui/landing, components/) are kept but no longer routed. */
export default function OldHomeRoute() {
  permanentRedirect('/');
}

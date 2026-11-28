'use client';

import { useParams } from 'next/navigation';
import { usePublicTracking } from '@/features/tracking/usePublicTracking';
import { PublicTracker } from '@/ui/tracking/PublicTracker';

export function TrackPageContent() {
  const { token } = useParams<{ token: string }>();
  return <PublicTracker {...usePublicTracking(token)} />;
}

import { Suspense } from 'react';
import { TrackPageContent } from '@/ui/tracking/TrackPageContent';
import { PublicTracker } from '@/ui/tracking/PublicTracker';

export default function TrackPage() {
  return (
    <Suspense fallback={<PublicTracker brand="Shakes & Rolls" isLoading loadingLabel="Loading your delivery" />}>
      <TrackPageContent />
    </Suspense>
  );
}

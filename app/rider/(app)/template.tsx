import type { ReactNode } from 'react';
import { PageTransition } from '@/ui/theme/PageTransition';

export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}

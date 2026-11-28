'use client';

import { HomePage } from '@/ui/home/HomePage';
import { useHome } from './useHome';

export function HomeContainer() {
  return <HomePage {...useHome()} />;
}

'use client';

import { Suspense, type ReactNode } from 'react';
import { useCustomerShell } from '@/features/customer/useCustomerShell';
import { StorefrontProvider } from '@/features/storefront/StorefrontProvider';
import { CustomerShell } from '@/ui/customer/CustomerShell';

// usePathname() is runtime-only data. With Cache Components it must sit under <Suspense>, so the hook lives in an inner component.
function CustomerLayoutInner({ children }: { children: ReactNode }) {
  return <CustomerShell {...useCustomerShell()}>{children}</CustomerShell>;
}

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <StorefrontProvider>
        <CustomerLayoutInner>{children}</CustomerLayoutInner>
      </StorefrontProvider>
    </Suspense>
  );
}

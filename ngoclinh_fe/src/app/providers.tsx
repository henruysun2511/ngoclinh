'use client';

import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { getQueryClient } from '@/lib/query-client';
import { initializeSession } from '@/features/auth/services/session';
import { AccountLockedOverlay } from '@/features/auth/components/account-locked-overlay';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {children}
      <AccountLockedOverlay />
      <Toaster
        position="top-right"
        theme="light"
        closeButton
        toastOptions={{
          classNames: {
            title: 'text-sm',
            description: 'text-xs opacity-90',
          },
        }}
      />
    </QueryClientProvider>
  );
}

export function SessionInitializer({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    void initializeSession();
  }, []);
  return children;
}

'use client';

import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { ErrorState } from '@/components/common/states';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-6 py-12">
      <div className="w-full">
        <ErrorState
          message="Trang gặp sự cố. Vui lòng thử lại."
          onRetry={reset}
          action={
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: 'secondary' })}
            >
              <LayoutDashboard className="size-4" aria-hidden="true" />
              Về tổng quan
            </Link>
          }
        />
      </div>
    </main>
  );
}

'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { initializeSession } from '../services/session';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import { LoadingState, ErrorState } from '@/components/common/states';
import { buttonVariants } from '@/components/ui/button';
import type { UserRole } from '@/features/users/types/user.types';

function FullPageState({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-6 py-12">
      <div className="w-full">{children}</div>
    </main>
  );
}

export function AuthGuard({
  children,
  role,
}: {
  children: React.ReactNode;
  role?: UserRole;
}) {
  const status = useAuthStore((state) => state.status);
  const { data: user, isPending, error, refetch } = useProfile();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === 'guest')
      router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  if (status === 'error') {
    return (
      <FullPageState>
        <ErrorState
          message="Chưa thể kiểm tra phiên đăng nhập. Vui lòng kiểm tra kết nối."
          onRetry={() => void initializeSession()}
          action={
            <Link
              href="/login"
              className={buttonVariants({ variant: 'secondary' })}
            >
              Về đăng nhập
            </Link>
          }
        />
      </FullPageState>
    );
  }

  if (status === 'authenticated' && error) {
    return (
      <FullPageState>
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </FullPageState>
    );
  }

  if (status !== 'authenticated' || isPending) {
    return (
      <FullPageState>
        <LoadingState framed label="Đang kiểm tra phiên đăng nhập..." />
      </FullPageState>
    );
  }

  if (
    !user ||
    !['admin', 'tutor'].includes(user.role) ||
    (role && user.role !== role)
  ) {
    return (
      <FullPageState>
        <ErrorState
          badge="403"
          title="Không có quyền truy cập"
          message="Tài khoản của bạn không có quyền truy cập trang này."
          note="Hãy quay lại trang phù hợp nhé!"
          action={
            <Link href="/dashboard" className={buttonVariants()}>
              <LayoutDashboard className="size-4" aria-hidden="true" />
              Về tổng quan
            </Link>
          }
        />
      </FullPageState>
    );
  }

  return children;
}

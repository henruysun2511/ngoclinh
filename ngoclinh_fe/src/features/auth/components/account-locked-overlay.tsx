'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Lock, LogOut } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '../store/useAuthStore';

export function AccountLockedOverlay() {
  const accountLocked = useAuthStore((s) => s.accountLocked);
  const lockReason = useAuthStore((s) => s.lockReason);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setAccountLocked = useAuthStore((s) => s.setAccountLocked);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accountLocked) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [accountLocked]);

  if (!accountLocked) return null;

  const isLoginPage = pathname === '/login';

  function handleAction() {
    if (isLoginPage) {
      setAccountLocked(false);
      return;
    }
    clearSession();
    queryClient.clear();
    router.replace('/login');
  }

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="account-locked-title"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#1d1730]/75 p-4 backdrop-blur-[4px]"
    >
      <div className="my-auto w-full max-w-[520px]">
        <div className="relative overflow-hidden rounded-xl border-2 border-border bg-[#fffdfc] p-6 shadow-[8px_8px_0_#2d2540]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-border bg-[#e63950] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
              <Lock className="size-3.5" aria-hidden="true" />
              Tài khoản bị khóa
            </span>
            <span className="text-[11px] font-bold text-muted-foreground">
              Bắt buộc
            </span>
          </div>

          <div className="mb-4 flex items-center gap-3 rounded-lg border-2 border-border bg-muted/45 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/admin-meo-avatar.svg"
              alt="Admin Mèo Béo"
              className="size-11 shrink-0 rounded-full border-2 border-border bg-white object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-foreground">
                Admin Mèo Béo
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                Thông báo bảo mật &amp; trạng thái tài khoản
              </p>
            </div>
          </div>

          <h2
            id="account-locked-title"
            className="text-xl font-extrabold text-foreground"
          >
            Tài khoản của bạn hiện đang bị khóa
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-foreground/90">
            {lockReason ||
              'Tài khoản của bạn đã bị khóa bởi quản trị viên. Mọi thao tác trên hệ thống đã bị tạm dừng. Vui lòng liên hệ Ban quản trị để được hỗ trợ mở khóa.'}
          </p>

          <div className="mt-5 flex justify-end border-t-2 border-border/15 pt-4">
            <Button type="button" onClick={handleAction}>
              <LogOut className="size-4" aria-hidden="true" />
              {isLoginPage
                ? 'Thử tài khoản khác'
                : 'Đăng xuất về trang đăng nhập'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

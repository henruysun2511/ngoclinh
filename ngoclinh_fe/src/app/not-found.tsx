import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StateArt } from '@/components/common/state-art';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-6 py-12">
      <Card
        tone="pink"
        className="flex w-full min-h-[380px] flex-col items-center justify-center gap-4 px-6 py-10 text-center"
      >
        <span className="state-code text-sm">LỖI 404</span>
        <StateArt kind="404" />
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold">
          Ôi! Lạc mất một trang vở rồi.
        </h1>
        <p className="max-w-[48ch] text-sm text-muted-foreground">
          Trang bạn đang tìm không tồn tại, đã được di chuyển hoặc đường dẫn
          không chính xác.
        </p>
        <p className="font-hand text-[25px] text-pink-strong">
          Mình quay lại trang đúng nhé!
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className={buttonVariants()}>
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Về tổng quan
          </Link>
          <Link
            href="/schedule"
            className={buttonVariants({ variant: 'secondary' })}
          >
            Xem lịch dạy
          </Link>
        </div>
      </Card>
    </main>
  );
}

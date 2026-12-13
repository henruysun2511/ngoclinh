'use client';

import { AlertTriangle, Check, Heart, Lock, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
  BroadcastBlockingMode,
  BroadcastKind,
  BroadcastTone,
} from '../types/broadcast.types';

const KIND_LABELS: Record<BroadcastKind, string> = {
  info: 'Thông báo',
  cheer: 'Động viên',
  warning: 'Lưu ý / Cảnh báo',
};

export interface BroadcastCardData {
  tone: BroadcastTone;
  kind: BroadcastKind;
  blocking_mode: BroadcastBlockingMode;
  sender_name: string;
  sender_role?: string;
  sender_avatar_url?: string | null;
  title: string;
  message: string;
  signature?: string | null;
  image_url?: string | null;
  created_at?: string;
}

export function BroadcastCard({
  data,
  mode = 'inline',
  ackPending = false,
  onAcknowledge,
  onDismissLocal,
}: {
  data: BroadcastCardData;
  mode?: 'inline' | 'preview' | 'live';
  ackPending?: boolean;
  onAcknowledge?: () => void;
  onDismissLocal?: () => void;
}) {
  const isInline = mode === 'inline';
  const isFun = data.tone === 'fun' && data.kind !== 'warning';
  const isBlocking = data.blocking_mode === 'BLOCKING';

  const tapeBg =
    data.kind === 'warning'
      ? 'bg-[#e63950]'
      : data.kind === 'cheer'
        ? 'bg-pink'
        : 'bg-mint';

  const kindBadgeClass =
    data.kind === 'warning'
      ? 'bg-[#e63950] text-white'
      : isFun
        ? 'bg-primary text-[#2d2540] -rotate-3 shadow-[2px_2px_0_var(--pink)]'
        : data.kind === 'cheer'
          ? 'bg-pink text-[#2d2540]'
          : 'bg-mint text-[#2d2540]';

  const avatarSrc =
    data.sender_avatar_url ||
    (isFun ? '/images/admin-meo-avatar.svg' : '/images/teacher-avatar.jpg');

  const timeLabel = data.created_at
    ? new Date(data.created_at).toLocaleString('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : 'Vừa xong · bản xem trước';

  return (
    <article
      className={`relative mx-auto w-full max-w-[520px] border-2 border-[#2d2540] bg-white text-center text-[#2d2540] shadow-[7px_7px_0_var(--pink)] ${
        isFun
          ? isInline
            ? 'px-4 pt-9 pb-5'
            : 'px-6 pt-10 pb-6'
          : isInline
            ? 'px-4 pt-7 pb-5'
            : 'px-6 pt-8 pb-6'
      }`}
      style={
        isFun
          ? {
              backgroundImage:
                'radial-gradient(rgba(45,37,64,0.1) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }
          : undefined
      }
    >
      {/* Top masking tape */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-4 border border-[#2d2540] opacity-90 ${tapeBg}`}
      />

      {/* Close button only when DISMISSIBLE and not inline */}
      {!isInline && !isBlocking && onDismissLocal && (
        <button
          type="button"
          onClick={onDismissLocal}
          aria-label="Đóng thông điệp"
          className="absolute top-3 right-3 grid size-8 place-items-center border-2 border-[#2d2540] bg-white text-[#2d2540] hover:bg-cream"
        >
          <X className="size-4" />
        </button>
      )}

      {/* Avatar + Stickers */}
      <div className="relative mx-auto mb-3 w-fit">
        <div
          className={`grid place-items-center overflow-hidden rounded-full border-2 border-[#2d2540] ${
            isFun
              ? `${isInline ? 'size-[76px]' : 'size-[96px]'} -rotate-5 bg-[#69dfe1] shadow-[5px_5px_0_var(--primary)]`
              : `${isInline ? 'size-16' : 'size-20'} bg-mint shadow-[4px_4px_0_var(--primary)]`
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarSrc}
            alt={data.sender_name || 'Ban quản trị'}
            className="h-full w-full object-cover"
          />
        </div>
        {isFun && (
          <>
            <span className="pointer-events-none absolute top-2 right-[calc(100%+4px)] -rotate-10 border-2 border-[#2d2540] bg-[#f6c964] px-2 py-0.5 font-hand text-[16px] leading-tight whitespace-nowrap text-[#2d2540] shadow-[2px_2px_0_#2d2540]">
              Alo alo!
            </span>
            <span className="pointer-events-none absolute bottom-2 left-[calc(100%+4px)] rotate-9 border-2 border-[#2d2540] bg-[#e88ec6] px-2 py-0.5 font-hand text-[16px] leading-tight whitespace-nowrap text-[#2d2540] shadow-[2px_2px_0_#2d2540]">
              +100 XP
            </span>
          </>
        )}
      </div>

      <div className="text-sm font-extrabold">
        {data.sender_name || 'Ban quản trị'}
      </div>
      <div className="text-xs text-muted-foreground">
        {data.sender_role || 'Quản trị hệ thống'}
      </div>

      <div
        className={`my-3 inline-flex -rotate-1 items-center gap-1.5 border-[1.5px] border-[#2d2540] px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide ${kindBadgeClass}`}
      >
        {isFun ? (
          <>
            <Sparkles className="size-3" aria-hidden="true" />
            THÔNG ĐIỆP TỪ ADMIN
          </>
        ) : (
          <>
            {data.kind === 'warning' ? (
              <AlertTriangle className="size-3" aria-hidden="true" />
            ) : data.kind === 'cheer' ? (
              <Heart className="size-3" aria-hidden="true" />
            ) : (
              <Sparkles className="size-3" aria-hidden="true" />
            )}
            {KIND_LABELS[data.kind]}
          </>
        )}
      </div>

      <h2
        className={`mb-3 font-extrabold leading-tight ${
          isInline ? 'text-[22px]' : 'text-[clamp(22px,3vw,30px)]'
        }`}
        style={
          isFun
            ? {
                background:
                  'linear-gradient(transparent 62%, rgba(246,201,100,0.38) 62% 93%, transparent 93%)',
                display: 'inline-block',
                paddingInline: '6px',
              }
            : undefined
        }
      >
        {data.title || 'Tiêu đề thông điệp'}
      </h2>

      <div
        className={`mb-4 text-left text-[13.5px] leading-relaxed whitespace-pre-wrap break-words ${
          isFun
            ? 'rounded-[10px_10px_10px_2px] border-2 border-[#2d2540] bg-white px-4 py-3.5 shadow-[3px_3px_0_var(--mint)]'
            : 'border-l-[3px] border-[#2d2540] bg-[#fffdf7] px-3.5 py-3'
        }`}
      >
        {data.message || 'Nội dung thông điệp sẽ hiển thị tại đây.'}
      </div>

      {data.image_url && (
        <div className="mb-4 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.image_url}
            alt="Ảnh minh họa thông điệp"
            className="max-h-[240px] w-auto max-w-full rounded-[6px] border-2 border-[#2d2540] object-contain shadow-[4px_4px_0_#f9d959]"
          />
        </div>
      )}

      {data.signature && (
        <div className="mt-1 font-hand text-[20px] text-[#b8326a]">
          {data.signature}
        </div>
      )}

      <div className="mt-1 text-xs text-muted-foreground">{timeLabel}</div>

      <div className="mt-4 flex flex-wrap justify-center gap-2.5">
        {isBlocking ? (
          <div className="inline-flex items-center gap-1.5 border-2 border-[#2d2540] bg-[#ffd5d9] px-3 py-1.5 text-xs font-extrabold text-[#8e2438]">
            <Lock className="size-3.5" />
            Thông điệp bắt buộc · Chỉ Quản trị viên mới có thể gỡ
          </div>
        ) : (
          <>
            <Button
              type="button"
              disabled={isInline}
              loading={ackPending}
              onClick={onAcknowledge}
              className={
                isFun
                  ? 'bg-mint text-[#2d2540] shadow-[3px_3px_0_var(--pink)] hover:bg-mint/90'
                  : undefined
              }
            >
              <Check className="size-4" aria-hidden="true" />
              {isFun ? 'Đã đọc, +100 năng lượng!' : 'Đã đọc, cảm ơn!'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={isInline || ackPending}
              onClick={onDismissLocal}
            >
              {isFun ? 'Để sau, đang dạy' : 'Để sau'}
            </Button>
          </>
        )}
      </div>

      {isFun && (
        <p className="mt-3 text-xs text-muted-foreground">
          Không phải bài kiểm tra đâu, yên tâm nha.
        </p>
      )}

      {mode === 'preview' && (
        <p className="mt-2 text-xs text-muted-foreground">
          Bản xem trước · không ghi nhận đã đọc
        </p>
      )}
    </article>
  );
}

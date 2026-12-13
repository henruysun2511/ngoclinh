'use client';

import { X } from 'lucide-react';
import type { CSSProperties } from 'react';
import type {
  BroadcastBlockingMode,
  BroadcastMotionDirection,
} from '../types/broadcast.types';

export interface MiniBroadcastWalkerData {
  sender_name: string;
  sender_avatar_url?: string | null;
  message: string;
  blocking_mode: BroadcastBlockingMode;
  motion_direction: BroadcastMotionDirection;
}

interface MiniBroadcastEntry {
  id: string;
  data: MiniBroadcastWalkerData;
  onDismiss?: () => void;
  dismissPending?: boolean;
}

export function MiniBroadcastWalker({
  data,
  contained = false,
  onDismiss,
  dismissPending = false,
}: {
  data: MiniBroadcastWalkerData;
  contained?: boolean;
  onDismiss?: () => void;
  dismissPending?: boolean;
}) {
  return (
    <MiniBroadcastGroup
      direction={data.motion_direction}
      contained={contained}
      items={[{ id: 'preview', data, onDismiss, dismissPending }]}
    />
  );
}

export function MiniBroadcastGroup({
  direction,
  items,
  contained = false,
}: {
  direction: BroadcastMotionDirection;
  items: MiniBroadcastEntry[];
  contained?: boolean;
}) {
  const isVertical =
    direction === 'TOP_TO_BOTTOM' || direction === 'BOTTOM_TO_TOP';
  const animClass = {
    LEFT_TO_RIGHT: 'mini-walk-ltr',
    RIGHT_TO_LEFT: 'mini-walk-rtl',
    TOP_TO_BOTTOM: 'mini-walk-ttb',
    BOTTOM_TO_TOP: 'mini-walk-btt',
  }[direction];
  // The first item leads the group in the travel direction.
  const arrangement = {
    LEFT_TO_RIGHT: 'flex-row-reverse items-end',
    RIGHT_TO_LEFT: 'flex-row items-end',
    TOP_TO_BOTTOM: 'flex-col-reverse items-end',
    BOTTOM_TO_TOP: 'flex-col items-end',
  }[direction];
  const baseDuration = contained ? (isVertical ? 8 : 9) : isVertical ? 13 : 15;
  const duration = baseDuration + Math.max(0, items.length - 1) * 3;
  const animationStyle: CSSProperties &
    Record<`--mini-${string}`, string | number> = {
    '--mini-duration': `${duration}s`,
    '--mini-delay': `${-duration * 0.28}s`,
    ...(isVertical
      ? {
          top: 0,
          ...(direction === 'TOP_TO_BOTTOM'
            ? { right: '16px' }
            : { left: '16px' }),
        }
      : {
          left: 0,
          bottom:
            !contained && direction === 'RIGHT_TO_LEFT'
              ? 'min(168px, max(24px, 100cqh - 144px))'
              : '24px',
        }),
  };

  return (
    <div
      className={`${contained ? 'absolute inset-0' : 'fixed inset-0 z-40'} pointer-events-none select-none`}
      style={{ containerType: 'size', overflow: 'hidden' }}
    >
      <style>{`
      @keyframes miniWalkLtr {
        0% { transform: translateX(calc(-100% - 24px)); }
        100% { transform: translateX(calc(100cqw + 24px)); }
      }
      @keyframes miniWalkRtl {
        0% { transform: translateX(calc(100cqw + 24px)); }
        100% { transform: translateX(calc(-100% - 24px)); }
      }
      @keyframes miniWalkTtb {
        0% { transform: translateY(calc(-100% - 24px)); }
        100% { transform: translateY(calc(100cqh + 24px)); }
      }
      @keyframes miniWalkBtt {
        0% { transform: translateY(calc(100cqh + 24px)); }
        100% { transform: translateY(calc(-100% - 24px)); }
      }
      @keyframes miniBob {
        0%, 100% { transform: translateY(0px) rotate(-2deg); }
        50% { transform: translateY(-5px) rotate(2deg); }
      }
      .mini-walk-ltr { animation: miniWalkLtr var(--mini-duration) linear infinite var(--mini-delay); }
      .mini-walk-rtl { animation: miniWalkRtl var(--mini-duration) linear infinite var(--mini-delay); }
      .mini-walk-ttb { animation: miniWalkTtb var(--mini-duration) linear infinite var(--mini-delay); }
      .mini-walk-btt { animation: miniWalkBtt var(--mini-duration) linear infinite var(--mini-delay); }
      .mini-walk-ltr:hover, .mini-walk-rtl:hover, .mini-walk-ttb:hover, .mini-walk-btt:hover,
      .mini-walk-ltr:focus-within, .mini-walk-rtl:focus-within, .mini-walk-ttb:focus-within, .mini-walk-btt:focus-within {
        animation-play-state: paused;
      }
      .mini-bob { animation: miniBob 1.1s ease-in-out infinite; }
    `}</style>
      <div
        className={`absolute flex w-max gap-4 ${arrangement} ${animClass} pointer-events-auto`}
        style={animationStyle}
        data-mini-track={direction}
      >
        {items.map((item) => (
          <MiniBroadcastBubble key={item.id} {...item} />
        ))}
      </div>
    </div>
  );
}

function MiniBroadcastBubble({
  data,
  onDismiss,
  dismissPending = false,
}: MiniBroadcastEntry) {
  const canDismiss = data.blocking_mode !== 'BLOCKING' && Boolean(onDismiss);
  const avatarSrc = data.sender_avatar_url || '/images/admin-meo-avatar.svg';
  return (
    <div
      role="region"
      aria-label={`Thông điệp mini từ ${data.sender_name || 'Admin'}`}
      className="flex w-[min(340px,calc(100cqw-32px))] shrink-0 items-end justify-end gap-2.5"
    >
      <div className="relative min-w-0 flex-1 rounded-[14px_14px_3px_14px] border-2 border-border bg-card px-3.5 py-2 text-foreground shadow-[4px_4px_0_var(--primary)]">
        {canDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Đóng thông điệp mini"
            title="Đóng thông điệp"
            disabled={dismissPending}
            aria-busy={dismissPending || undefined}
            className="absolute -top-2.5 -left-2.5 grid size-6 cursor-pointer place-items-center rounded-full border-2 border-[#2d2540] bg-white text-[#2d2540] shadow-[2px_2px_0_var(--pink)] transition-transform hover:scale-105 hover:bg-pink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="size-3.5 stroke-[2.5]" aria-hidden="true" />
          </button>
        )}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-[#b8326a]">
            {data.sender_name || 'Admin'}
          </span>
        </div>
        <p className="mt-0.5 max-h-[72px] overflow-y-auto overscroll-contain text-xs font-semibold leading-snug break-words">
          {data.message || 'Thông điệp mini sẽ hiển thị tại đây...'}
        </p>
      </div>
      <div className="mini-bob relative size-13 shrink-0 overflow-hidden rounded-full border-2 border-border bg-mint shadow-[3px_3px_0_var(--pink)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarSrc}
          alt={data.sender_name || 'Admin'}
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

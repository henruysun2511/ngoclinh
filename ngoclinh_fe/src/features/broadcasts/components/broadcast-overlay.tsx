'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  useAcknowledgeBroadcastMutation,
  useActiveBroadcastsQuery,
} from '../queries/useBroadcastsQuery';
import { BroadcastCard } from './broadcast-card';

export function BroadcastOverlay({ enabled }: { enabled: boolean }) {
  const activeQuery = useActiveBroadcastsQuery(enabled);
  const ackMutation = useAcknowledgeBroadcastMutation();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const items = useMemo(
    () =>
      (activeQuery.data ?? []).filter(
        (b) => b.display_style !== 'MINI_MARQUEE',
      ),
    [activeQuery.data],
  );

  const current = useMemo(() => {
    // Blocking broadcasts can never be dismissed locally
    const blocking = items.find((b) => b.blocking_mode === 'BLOCKING');
    if (blocking) return blocking;
    return items.find((b) => !dismissedIds.includes(b.id)) ?? null;
  }, [items, dismissedIds]);

  useEffect(() => {
    if (!current) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [current]);

  useEffect(() => {
    if (!current || current.blocking_mode === 'BLOCKING') return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && current) {
        setDismissedIds((prev) =>
          prev.includes(current.id) ? prev : [...prev, current.id],
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current]);

  if (!enabled || !current) return null;

  const isBlocking = current.blocking_mode === 'BLOCKING';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={(e) => {
        if (!isBlocking && e.target === e.currentTarget) {
          setDismissedIds((prev) =>
            prev.includes(current.id) ? prev : [...prev, current.id],
          );
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1d1730]/65 p-4 backdrop-blur-[3px]"
    >
      <div className="my-auto w-full max-w-[540px]">
        <BroadcastCard
          data={current}
          mode="live"
          ackPending={ackMutation.isPending}
          onAcknowledge={() => {
            if (!isBlocking) {
              ackMutation.mutate(current.id);
            }
          }}
          onDismissLocal={() => {
            if (!isBlocking) {
              setDismissedIds((prev) =>
                prev.includes(current.id) ? prev : [...prev, current.id],
              );
            }
          }}
        />
      </div>
    </div>
  );
}

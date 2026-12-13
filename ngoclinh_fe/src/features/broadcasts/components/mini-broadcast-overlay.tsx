'use client';

import { useMemo, useState } from 'react';
import {
  useAcknowledgeBroadcastMutation,
  useActiveBroadcastsQuery,
} from '../queries/useBroadcastsQuery';
import { MiniBroadcastGroup } from './mini-broadcast-walker';
import type { BroadcastMotionDirection } from '../types/broadcast.types';

export function MiniBroadcastOverlay({ enabled }: { enabled: boolean }) {
  const activeQuery = useActiveBroadcastsQuery(enabled);
  const ackMutation = useAcknowledgeBroadcastMutation();
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  const items = useMemo(
    () =>
      (activeQuery.data ?? []).filter(
        (b) => b.display_style === 'MINI_MARQUEE' && !hiddenIds.includes(b.id),
      ),
    [activeQuery.data, hiddenIds],
  );

  if (!enabled || !items.length) return null;

  const directions: BroadcastMotionDirection[] = [
    'LEFT_TO_RIGHT',
    'RIGHT_TO_LEFT',
    'TOP_TO_BOTTOM',
    'BOTTOM_TO_TOP',
  ];

  return (
    <>
      {directions.map((direction) => {
        const group = items.filter(
          (item) => (item.motion_direction ?? 'LEFT_TO_RIGHT') === direction,
        );
        if (!group.length) return null;
        return (
          <MiniBroadcastGroup
            key={direction}
            direction={direction}
            items={group.map((item) => ({
              id: item.id,
              data: {
                sender_name: item.sender_name,
                sender_avatar_url: item.sender_avatar_url,
                message: item.message,
                blocking_mode: item.blocking_mode,
                motion_direction: item.motion_direction ?? 'LEFT_TO_RIGHT',
              },
              dismissPending: pendingIds.includes(item.id),
              onDismiss: () => {
                if (
                  item.blocking_mode === 'BLOCKING' ||
                  pendingIds.includes(item.id)
                )
                  return;
                setPendingIds((previous) => [...previous, item.id]);
                ackMutation.mutate(item.id, {
                  onSuccess: () =>
                    setHiddenIds((previous) =>
                      previous.includes(item.id)
                        ? previous
                        : [...previous, item.id],
                    ),
                  onSettled: () =>
                    setPendingIds((previous) =>
                      previous.filter((id) => id !== item.id),
                    ),
                });
              },
            }))}
          />
        );
      })}
    </>
  );
}

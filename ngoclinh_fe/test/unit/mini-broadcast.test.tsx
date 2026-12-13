import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MiniBroadcastOverlay } from '@/features/broadcasts/components/mini-broadcast-overlay';
import { MiniBroadcastWalker } from '@/features/broadcasts/components/mini-broadcast-walker';
import type { AdminBroadcast } from '@/features/broadcasts/types/broadcast.types';

const mocks = vi.hoisted(() => ({
  items: [] as AdminBroadcast[],
  acknowledge: vi.fn(),
}));
vi.mock('@/features/broadcasts/queries/useBroadcastsQuery', () => ({
  useActiveBroadcastsQuery: () => ({ data: mocks.items }),
  useAcknowledgeBroadcastMutation: () => ({ mutate: mocks.acknowledge }),
}));

function notice(
  id: string,
  overrides: Partial<AdminBroadcast> = {},
): AdminBroadcast {
  return {
    id,
    created_by: 'admin',
    tone: 'fun',
    kind: 'info',
    blocking_mode: 'DISMISSIBLE',
    target_scope: 'ALL_TUTORS',
    display_style: 'MINI_MARQUEE',
    motion_direction: 'LEFT_TO_RIGHT',
    sender_name: `Admin ${id}`,
    sender_role: 'Admin',
    title: id,
    message: `Nội dung ${id}`,
    signature: null,
    image_url: null,
    image_key: null,
    is_active: true,
    created_at: '',
    updated_at: '',
    ...overrides,
  };
}

describe('Mini broadcasts', () => {
  beforeEach(() => {
    mocks.items = [];
    mocks.acknowledge.mockReset();
  });

  it('shows all active mini messages together and keeps popup messages separate', () => {
    mocks.items = [
      notice('one'),
      notice('two'),
      notice('three', { display_style: 'POPUP' }),
    ];
    const { container } = render(<MiniBroadcastOverlay enabled />);
    expect(screen.getByText('Nội dung one')).toBeInTheDocument();
    expect(screen.getByText('Nội dung two')).toBeInTheDocument();
    expect(screen.queryByText('Nội dung three')).not.toBeInTheDocument();
    const tracks = container.querySelectorAll('[data-mini-track]');
    expect(tracks).toHaveLength(1);
    expect(tracks[0]).toHaveClass('flex-row-reverse');
    expect(tracks[0].querySelectorAll('[role="region"]')).toHaveLength(2);
  });

  it.each([
    ['LEFT_TO_RIGHT', 'flex-row-reverse'],
    ['RIGHT_TO_LEFT', 'flex-row'],
    ['TOP_TO_BOTTOM', 'flex-col-reverse'],
    ['BOTTOM_TO_TOP', 'flex-col'],
  ] as const)(
    'groups all messages traveling %s into one correctly ordered track',
    (direction, arrangement) => {
      mocks.items = [
        notice('one', { motion_direction: direction }),
        notice('two', { motion_direction: direction }),
      ];
      const { container } = render(<MiniBroadcastOverlay enabled />);
      const tracks = container.querySelectorAll('[data-mini-track]');
      expect(tracks).toHaveLength(1);
      expect(tracks[0]).toHaveAttribute('data-mini-track', direction);
      expect(tracks[0]).toHaveClass(arrangement);
      expect(tracks[0].querySelectorAll('[role="region"]')).toHaveLength(2);
    },
  );

  it('acknowledges each message independently and leaves blocking messages visible', () => {
    mocks.items = [
      notice('one'),
      notice('two'),
      notice('locked', { blocking_mode: 'BLOCKING' }),
    ];
    mocks.acknowledge.mockImplementation((_id, options) => {
      options.onSuccess();
      options.onSettled();
    });
    render(<MiniBroadcastOverlay enabled />);
    expect(
      screen.getAllByRole('button', { name: 'Đóng thông điệp mini' }),
    ).toHaveLength(2);
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Đóng thông điệp mini' })[0],
    );
    expect(mocks.acknowledge.mock.calls[0][0]).toBe('one');
    expect(screen.queryByText('Nội dung one')).not.toBeInTheDocument();
    expect(screen.getByText('Nội dung two')).toBeInTheDocument();
    expect(screen.getByText('Nội dung locked')).toBeInTheDocument();
  });

  it('keeps a message when acknowledgement fails and prevents repeated clicks while pending', () => {
    mocks.items = [notice('one')];
    render(<MiniBroadcastOverlay enabled />);
    const button = screen.getByRole('button', { name: 'Đóng thông điệp mini' });
    fireEvent.click(button);
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(mocks.acknowledge).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Nội dung one')).toBeInTheDocument();
    act(() => mocks.acknowledge.mock.calls[0][1].onSettled());
    expect(button).not.toBeDisabled();
    expect(screen.getByText('Nội dung one')).toBeInTheDocument();
  });

  it.each([
    'LEFT_TO_RIGHT',
    'RIGHT_TO_LEFT',
    'TOP_TO_BOTTOM',
    'BOTTOM_TO_TOP',
  ] as const)(
    'places the speech bubble before the avatar for %s, including previews',
    (motion_direction) => {
      render(
        <MiniBroadcastWalker
          contained
          data={{
            sender_name: 'Admin Mèo',
            message: 'Xin chào',
            blocking_mode: 'DISMISSIBLE',
            motion_direction,
          }}
        />,
      );
      const bubble = screen.getByText('Xin chào');
      const avatar = screen.getByRole('img', { name: 'Admin Mèo' });
      expect(
        bubble.compareDocumentPosition(avatar) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    },
  );

  it('does not render when the overlay is disabled', () => {
    mocks.items = [notice('one')];
    render(<MiniBroadcastOverlay enabled={false} />);
    expect(screen.queryByText('Nội dung one')).not.toBeInTheDocument();
  });
});

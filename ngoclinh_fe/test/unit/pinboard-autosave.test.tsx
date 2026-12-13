import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { usePinboardAutosave } from '@/features/pinboard/queries/usePinboard';
import { pinboardService } from '@/features/pinboard/services/pinboard.service';
import { ApiError } from '@/lib/api-error';
import type { BoardSnapshot } from '@/features/pinboard/services/pinboard.service';
vi.mock('@/features/pinboard/services/pinboard.service', () => ({
  pinboardService: { save: vi.fn() },
}));
const snapshot: BoardSnapshot = {
  board: { bg: 'dots', items: [] },
  row_version: 0,
  updated_at: null,
};
beforeEach(() => vi.clearAllMocks());
describe('Pinboard autosave', () => {
  it('serializes writes and keeps edits made while a save is in flight', async () => {
    let finish!: (value: BoardSnapshot) => void;
    vi.mocked(pinboardService.save)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      )
      .mockResolvedValueOnce({ ...snapshot, row_version: 2 });
    const { result } = renderHook(() => usePinboardAutosave(snapshot));
    act(() => result.current.update({ bg: 'mint', items: [] }));
    act(() => {
      void result.current.save();
    });
    act(() => result.current.update({ bg: 'pink', items: [] }));
    await act(async () => {
      finish({ ...snapshot, row_version: 1 });
    });
    await waitFor(() => expect(pinboardService.save).toHaveBeenCalledTimes(2));
    expect(vi.mocked(pinboardService.save).mock.calls[1][0]).toMatchObject({
      row_version: 1,
      board: { bg: 'pink' },
    });
    expect(result.current.saveStatus).toBe('Đã đồng bộ');
  });
  it('retries an ambiguous failure using the same request id before sending newer changes', async () => {
    vi.mocked(pinboardService.save)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ ...snapshot, row_version: 1 })
      .mockResolvedValueOnce({ ...snapshot, row_version: 2 });
    const { result } = renderHook(() => usePinboardAutosave(snapshot));
    act(() => result.current.update({ bg: 'mint', items: [] }));
    await act(async () => result.current.save());
    expect(result.current.saveError).toBe('offline');
    const first = vi.mocked(pinboardService.save).mock.calls[0][0];
    act(() => result.current.update({ bg: 'pink', items: [] }));
    await act(async () => result.current.save());
    expect(vi.mocked(pinboardService.save).mock.calls[1][0].request_id).toBe(
      first.request_id,
    );
    expect(pinboardService.save).toHaveBeenCalledTimes(3);
  });
  it('preserves unsaved content and blocks overwriting a conflicting device version', async () => {
    vi.mocked(pinboardService.save).mockRejectedValue(
      new ApiError('Conflict', 409, 'PINBOARD_VERSION_CONFLICT'),
    );
    const { result } = renderHook(() => usePinboardAutosave(snapshot));
    act(() => result.current.update({ bg: 'mint', items: [] }));
    await act(async () => result.current.save());
    await act(async () => result.current.save());
    expect(result.current.board.bg).toBe('mint');
    expect(result.current.hasConflict).toBe(true);
    expect(pinboardService.save).toHaveBeenCalledTimes(1);
  });
});

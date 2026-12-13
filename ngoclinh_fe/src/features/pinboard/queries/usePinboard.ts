'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import type { Board } from '../lib/board';
import {
  pinboardService,
  type BoardSnapshot,
  type SaveBoardInput,
} from '../services/pinboard.service';
export function usePinboardQuery(userId?: string, boardId?: string) {
  return useQuery({
    queryKey: ['pinboard', userId, boardId ?? 'latest'],
    queryFn: ({ signal }) => pinboardService.get(signal, boardId),
    enabled: !!userId,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    gcTime: 0,
    retry: 1,
  });
}

export function usePinboardBoardsQuery(enabled = true) {
  return useQuery({
    queryKey: ['pinboard', 'boards'],
    queryFn: ({ signal }) => pinboardService.listBoards(signal),
    enabled,
  });
}

export function useCreateBoardMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title?: string) => pinboardService.createBoard(title),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pinboard'] });
      toast.success('Đã tạo bảng ghi chú mới.');
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể tạo bảng mới.'));
    },
  });
}

export function useRenameBoardMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      pinboardService.renameBoard(id, title),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pinboard'] });
      toast.success('Đã đổi tên bảng.');
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể đổi tên bảng.'));
    },
  });
}

export function useDeleteBoardMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => pinboardService.deleteBoard(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['pinboard'] });
      toast.success('Đã xóa bảng ghi chú.');
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể xóa bảng.'));
    },
  });
}

export function usePinboardContextQuery(enabled = true) {
  return useQuery({
    queryKey: ['pinboard', 'context'],
    queryFn: ({ signal }) => pinboardService.getContext(signal),
    enabled,
    staleTime: 60_000,
  });
}

// Only one write is in flight. Edits made during that request form the next snapshot.
// A failed request keeps its request_id so an ambiguous network response is safe to retry.
export function usePinboardAutosave(snapshot: BoardSnapshot) {
  const queryClient = useQueryClient();
  const [board, setBoard] = useState(snapshot.board);
  const boardRef = useRef(board);
  const boardIdRef = useRef<string | null>(snapshot.id ?? null);
  const version = useRef(snapshot.row_version);
  const dirty = useRef(false),
    inFlight = useRef(false),
    conflict = useRef(false);
  const pending = useRef<SaveBoardInput | null>(null);
  const [saveStatus, setSaveStatus] = useState('Đã đồng bộ');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hasConflict, setHasConflict] = useState(false);
  const [revision, setRevision] = useState(0);
  const update = useCallback((next: Board) => {
    boardRef.current = next;
    dirty.current = true;
    setBoard(next);
    setRevision((n) => n + 1);
    setSaveStatus('Chưa lưu thay đổi');
  }, []);
  const save = useCallback(async (force = false): Promise<boolean> => {
    if (force && !pending.current) {
      dirty.current = true;
    }
    if (
      inFlight.current ||
      conflict.current ||
      (!dirty.current && !pending.current)
    )
      return !conflict.current;
    inFlight.current = true;
    setSaveStatus('Đang lưu…');
    setSaveError(null);
    try {
      do {
        if (!pending.current) {
          pending.current = {
            board_id: boardIdRef.current ?? undefined,
            board: structuredClone(boardRef.current),
            row_version: version.current,
            request_id: crypto.randomUUID(),
          };
          dirty.current = false;
        }
        const saved = await pinboardService.save(pending.current);
        boardIdRef.current = saved.id ?? null;
        version.current = saved.row_version;
        pending.current = null;
      } while (dirty.current);
      setSaveStatus('Đã đồng bộ');
      void queryClient.invalidateQueries({ queryKey: ['pinboard', 'boards'] });
      return true;
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'PINBOARD_VERSION_CONFLICT') {
        conflict.current = true;
        setHasConflict(true);
      } else if (
        (error as { status?: number }).status &&
        (error as { status: number }).status >= 400 &&
        (error as { status: number }).status < 500 &&
        ![408, 429].includes((error as { status: number }).status)
      ) {
        // A rejected request was not committed. A corrected board can be saved next.
        pending.current = null;
        dirty.current = true;
      }
      setSaveStatus('Chưa lưu được');
      setSaveError(
        extractErrorMessage(error, 'Không thể lưu bảng. Hãy thử lại.'),
      );
      return false;
    } finally {
      inFlight.current = false;
    }
  }, [queryClient]);
  useEffect(() => {
    const timer = window.setTimeout(() => void save(), 650);
    return () => clearTimeout(timer);
  }, [revision, save]);
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty.current || inFlight.current || pending.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    const online = () => void save();
    window.addEventListener('beforeunload', beforeUnload);
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      window.removeEventListener('online', online);
      void save();
    };
  }, [save]);
  return { board, boardRef, update, save, saveStatus, saveError, hasConflict };
}

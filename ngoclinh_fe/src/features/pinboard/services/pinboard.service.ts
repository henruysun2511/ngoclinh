import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type { Board } from '../lib/board';
export interface BoardSnapshot {
  id?: string | null;
  title?: string;
  board: Board;
  row_version: number;
  updated_at: string | null;
}
export interface BoardSummary {
  id: string;
  title: string;
  bg: string;
  items_count: number;
  updated_at: string;
  created_at: string;
}
export interface SaveBoardInput {
  board_id?: string;
  board: Board;
  row_version: number;
  request_id: string;
}
export interface PinboardContextStudent {
  id: string;
  full_name: string;
  class_name: string | null;
  subject: string | null;
}
export interface PinboardContextSession {
  id: string;
  student_id: string;
  student_name: string;
  start_at: string;
  end_at: string;
  status: string;
}
export interface PinboardContextDebt {
  student_id: string;
  student_name: string;
  remaining_amount: number;
}
export interface PinboardContextTask {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_at: string | null;
  student_name: string | null;
}
export interface PinboardContext {
  students: PinboardContextStudent[];
  sessions: PinboardContextSession[];
  debts: PinboardContextDebt[];
  total_debt: number;
  tasks: PinboardContextTask[];
}
export const pinboardService = {
  async get(signal?: AbortSignal, boardId?: string) {
    return (
      await apiClient.get<ApiResponse<BoardSnapshot>>('/pinboard', {
        signal,
        params: boardId ? { board_id: boardId } : undefined,
      })
    ).data.data;
  },
  async listBoards(signal?: AbortSignal) {
    return (
      await apiClient.get<ApiResponse<BoardSummary[]>>('/pinboard/boards', {
        signal,
      })
    ).data.data;
  },
  async createBoard(title?: string) {
    return (
      await apiClient.post<ApiResponse<BoardSnapshot>>('/pinboard/boards', {
        title,
      })
    ).data.data;
  },
  async renameBoard(id: string, title: string) {
    return (
      await apiClient.patch<ApiResponse<BoardSnapshot>>(
        `/pinboard/boards/${id}`,
        { title },
      )
    ).data.data;
  },
  async deleteBoard(id: string) {
    return (
      await apiClient.delete<ApiResponse<{ deleted: boolean; id: string }>>(
        `/pinboard/boards/${id}`,
      )
    ).data.data;
  },
  async getContext(signal?: AbortSignal) {
    return (
      await apiClient.get<ApiResponse<PinboardContext>>('/pinboard/context', {
        signal,
      })
    ).data.data;
  },
  async save(input: SaveBoardInput) {
    return (await apiClient.put<ApiResponse<BoardSnapshot>>('/pinboard', input))
      .data.data;
  },
  async upload(file: File) {
    const data = new FormData();
    data.append('file', file);
    return (
      await apiClient.post<ApiResponse<{ id: string; url: string }>>(
        '/pinboard/images',
        data,
      )
    ).data.data;
  },
  async uploadAudio(file: File) {
    const data = new FormData();
    data.append('file', file);
    return (
      await apiClient.post<
        ApiResponse<{ id: string; url: string; name: string }>
      >('/pinboard/audio', data)
    ).data.data;
  },
  async deleteImage(id: string) {
    return (
      await apiClient.delete<ApiResponse<{ deleted: boolean; id: string }>>(
        `/pinboard/images/${id}`,
      )
    ).data.data;
  },
};

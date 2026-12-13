import { http } from '@/lib/http';
import { ApiError, toApiError } from '@/lib/api-error';
import { getQueryClient } from '@/lib/query-client';
import type { ApiResponse } from '@/types/api.types';
import type { AuthSession } from '../types/auth.types';
import { useAuthStore } from '../store/useAuthStore';

export const profileKey = ['users', 'me'] as const;
let pendingRefresh: Promise<string> | null = null;

export function clearSession() {
  useAuthStore.getState().clearSession();
  getQueryClient().clear();
}
export function applySession(session: AuthSession) {
  useAuthStore.getState().setSession(session.access_token);
  getQueryClient().setQueryData(profileKey, session.user);
}
export function refreshSession(): Promise<string> {
  if (pendingRefresh) return pendingRefresh;
  const revision = useAuthStore.getState().revision;
  pendingRefresh = http
    .post<ApiResponse<AuthSession>>('/auth/refresh')
    .then(({ data }) => {
      if (useAuthStore.getState().revision !== revision)
        throw new ApiError('Phiên đã thay đổi. Vui lòng đăng nhập lại.', 401);
      if (!data.data?.access_token)
        throw new ApiError('Phiên không hợp lệ.', 401);
      applySession(data.data);
      return data.data.access_token;
    })
    .catch((error) => {
      const failure = toApiError(error);
      if (
        failure.status === 401 &&
        useAuthStore.getState().revision === revision
      )
        clearSession();
      throw failure;
    })
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
}
export async function initializeSession() {
  if (useAuthStore.getState().status === 'authenticated') return;
  useAuthStore.getState().setStatus('loading');
  try {
    await refreshSession();
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401))
      useAuthStore.getState().setStatus('error');
  }
}

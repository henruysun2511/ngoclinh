import axios from 'axios';
import { env } from '@/config/env';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { refreshSession } from '@/features/auth/services/session';
import { toApiError } from './api-error';
declare module 'axios' {
  interface AxiosRequestConfig {
    authRetried?: boolean;
  }
}
export const apiClient = axios.create({
  baseURL: env.API_URL,
  timeout: 20_000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  if (config.data instanceof FormData) {
    config.headers.delete('Content-Type');
  }
  return config;
});
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config &&
      !error.config.authRetried
    ) {
      const config = error.config;
      config.authRetried = true;
      try {
        const current = useAuthStore.getState().accessToken;
        const sentToken = config.headers.get('Authorization');
        const token =
          current && sentToken !== `Bearer ${current}`
            ? current
            : await refreshSession();
        config.headers.set('Authorization', `Bearer ${token}`);
        if (
          typeof config.data === 'string' &&
          !config.headers.get('Content-Type')
        ) {
          config.headers.set('Content-Type', 'application/json');
        }
        return apiClient(config);
      } catch (failure) {
        return Promise.reject(toApiError(failure));
      }
    }
    if (axios.isAxiosError(error)) {
      const payload = error.response?.data as
        | { code?: string; message?: string }
        | undefined;
      if (payload?.code === 'ACCOUNT_LOCKED') {
        useAuthStore
          .getState()
          .setAccountLocked(true, payload.message ?? null);
      }
    }
    return Promise.reject(toApiError(error));
  },
);

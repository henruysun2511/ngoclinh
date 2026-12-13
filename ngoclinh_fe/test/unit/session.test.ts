import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { http } from '@/lib/http';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import {
  clearSession,
  initializeSession,
  refreshSession,
} from '@/features/auth/services/session';
import { getQueryClient } from '@/lib/query-client';
import { testSession } from '../fixtures/session';
const httpAdapter = http.defaults.adapter;
const apiAdapter = apiClient.defaults.adapter;
const response = (
  config: InternalAxiosRequestConfig,
  data: unknown,
  status = 200,
): AxiosResponse => ({
  config,
  data,
  status,
  statusText: 'OK',
  headers: new AxiosHeaders(),
});
const unauthorized = (config: InternalAxiosRequestConfig) =>
  new AxiosError(
    'Unauthorized',
    'ERR_BAD_REQUEST',
    config,
    undefined,
    response(
      config,
      { code: 'AUTH_INVALID_SESSION', message: 'Phiên không hợp lệ' },
      401,
    ),
  );
describe('Session lifecycle without backend requests', () => {
  beforeEach(() => {
    clearSession();
    useAuthStore.getState().setStatus('loading');
  });
  afterEach(() => {
    http.defaults.adapter = httpAdapter;
    apiClient.defaults.adapter = apiAdapter;
    clearSession();
  });
  it('shares one refresh request across concurrent callers', async () => {
    const refresh = vi.fn(async (config) =>
      response(config, { data: testSession }),
    );
    http.defaults.adapter = refresh;
    await expect(
      Promise.all([refreshSession(), refreshSession(), refreshSession()]),
    ).resolves.toEqual(['new-token', 'new-token', 'new-token']);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(refresh.mock.calls[0][0].data).toBeUndefined();
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(localStorage.length).toBe(0);
  });
  it('does not resurrect a session after logout while refresh is pending', async () => {
    let resolve!: (value: AxiosResponse) => void;
    http.defaults.adapter = (config) =>
      new Promise((done) => {
        resolve = (value) => done(response(config, value.data));
      });
    const pending = refreshSession();
    clearSession();
    resolve({ data: { data: testSession } } as AxiosResponse);
    await expect(pending).rejects.toMatchObject({ status: 401 });
    expect(useAuthStore.getState().status).toBe('guest');
  });
  it('clears private cached data when the session expires', async () => {
    getQueryClient().setQueryData(['private-data'], { secret: true });
    http.defaults.adapter = async (config) => {
      throw unauthorized(config);
    };
    await initializeSession();
    expect(useAuthStore.getState().status).toBe('guest');
    expect(getQueryClient().getQueryData(['private-data'])).toBeUndefined();
  });
  it('keeps network failures distinct from unauthenticated sessions', async () => {
    http.defaults.adapter = async (config) => {
      throw new AxiosError('Offline', 'ERR_NETWORK', config);
    };
    await initializeSession();
    expect(useAuthStore.getState().status).toBe('error');
  });
  it('refreshes once and retries concurrent expired API requests', async () => {
    useAuthStore.getState().setSession('expired');
    const refresh = vi.fn(async (config) =>
      response(config, { data: testSession }),
    );
    http.defaults.adapter = refresh;
    apiClient.defaults.adapter = async (config) => {
      if (config.headers.get('Authorization') === 'Bearer expired')
        throw unauthorized(config);
      return response(config, { data: 'ok' });
    };
    const results = await Promise.all([
      apiClient.get('/users/me'),
      apiClient.get('/products'),
    ]);
    expect(results.map((result) => result.data.data)).toEqual(['ok', 'ok']);
    expect(refresh).toHaveBeenCalledTimes(1);
  });
  it('does not refresh on a forbidden role response', async () => {
    const refresh = vi.fn();
    http.defaults.adapter = refresh;
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Forbidden',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        response(config, { message: 'Không có quyền' }, 403),
      );
    };
    await expect(apiClient.get('/admin/users')).rejects.toMatchObject({
      status: 403,
    });
    expect(refresh).not.toHaveBeenCalled();
  });
});

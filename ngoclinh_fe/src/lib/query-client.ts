import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api-error';
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: (count, error) =>
          !(
            error instanceof ApiError &&
            [401, 403, 404].includes(error.status ?? 0)
          ) && count < 1,
      },
      mutations: { retry: false },
    },
  });
}
let browserClient: QueryClient | undefined;
export function getQueryClient() {
  if (typeof window === 'undefined') return makeQueryClient();
  return (browserClient ??= makeQueryClient());
}

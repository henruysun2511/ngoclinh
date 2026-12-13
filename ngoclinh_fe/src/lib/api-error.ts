import axios from 'axios';
import type { ApiErrorPayload } from '@/types/api.types';
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly code?: string,
    public readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    return new ApiError(
      error.response?.data?.message ||
        (error.code === 'ECONNABORTED'
          ? 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.'
          : 'Không thể kết nối máy chủ. Vui lòng thử lại.'),
      error.response?.status,
      error.response?.data?.code,
      error.response?.data?.field_errors,
    );
  }
  return new ApiError('Đã xảy ra lỗi. Vui lòng thử lại.');
}

function isLikelyEnglishTechnicalError(msg: string): boolean {
  return /^(Network Error|Request failed|timeout of|Unexpected|Cannot |TypeError:|SyntaxError:)/i.test(
    msg.trim(),
  );
}

export function extractErrorMessage(
  error: unknown,
  fallback = 'Đã xảy ra lỗi. Vui lòng thử lại.',
): string {
  if (error instanceof ApiError && error.fieldErrors) {
    for (const messages of Object.values(error.fieldErrors)) {
      const first = messages?.find((m) => Boolean(m?.trim()));
      if (first) return first;
    }
  }
  if (
    error instanceof Error &&
    error.message &&
    !isLikelyEnglishTechnicalError(error.message)
  ) {
    return error.message;
  }
  return fallback;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}
export interface ApiErrorPayload {
  code?: string;
  message?: string;
  field_errors?: Record<string, string[]>;
  details?: unknown;
}
export interface PaginationParams {
  page?: number;
  page_size?: number;
}

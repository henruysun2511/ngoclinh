import { HttpException, HttpStatus } from '@nestjs/common';

export interface AppErrorPayload {
  code: string;
  message: string;
  statusCode: HttpStatus;
  field_errors?: Record<string, string[]>;
  details?: unknown;
}

/** Base class for business errors, compatible with HttpExceptionFilter. */
export class AppError extends HttpException {
  readonly code: string;

  constructor({ statusCode, ...payload }: AppErrorPayload) {
    super(payload, statusCode);
    this.code = payload.code;
  }
}

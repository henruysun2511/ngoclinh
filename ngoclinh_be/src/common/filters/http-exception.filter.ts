import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

export interface ErrorResponseBody {
  code: string;
  message: string;
  field_errors?: Record<string, string[]>;
  details?: unknown;
}

/**
 * HttpExceptionFilter — Chuẩn hóa lỗi trả về: { code, message, field_errors?, details? }.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: ErrorResponseBody;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exRes = exception.getResponse();

      if (typeof exRes === 'object' && exRes !== null && 'code' in exRes) {
        const typed = exRes as Partial<ErrorResponseBody>;
        body = {
          code: typed.code || 'HTTP_EXCEPTION',
          message: typed.message || 'Lỗi yêu cầu',
          ...(typed.field_errors ? { field_errors: typed.field_errors } : {}),
          ...(typed.details !== undefined ? { details: typed.details } : {}),
        };
      } else if (typeof exRes === 'object' && exRes !== null) {
        const rawRes = exRes as Record<string, unknown>;
        const rawMessage = rawRes.message;

        if (Array.isArray(rawMessage)) {
          body = {
            code: 'VALIDATION_ERROR',
            message: 'Dữ liệu không hợp lệ',
            details: rawMessage,
          };
        } else {
          body = {
            code:
              typeof rawRes.error === 'string'
                ? rawRes.error.toUpperCase().replace(/\s+/g, '_')
                : 'HTTP_EXCEPTION',
            message:
              typeof rawMessage === 'string' ? rawMessage : 'Lỗi yêu cầu',
          };
        }
      } else {
        body = {
          code: 'HTTP_EXCEPTION',
          message: typeof exRes === 'string' ? exRes : 'Lỗi yêu cầu',
        };
      }
    } else {
      this.logger.error(
        `Unhandled exception: ${exception}`,
        exception instanceof Error ? exception.stack : undefined,
      );
      body = {
        code: 'INTERNAL_ERROR',
        message: 'Lỗi hệ thống, vui lòng thử lại sau',
      };
    }

    this.logger.warn(
      `[${request.method}] ${request.url} → ${statusCode} ${body.code}${
        body.field_errors
          ? ` | ct=${request.headers['content-type'] ?? 'none'} | fields=${JSON.stringify(body.field_errors)}`
          : ''
      }`,
    );
    response.status(statusCode).json(body);
  }
}

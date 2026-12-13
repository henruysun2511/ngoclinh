import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { Request, Response } from 'express';

/**
 * TypeOrmExceptionFilter — Chuyển đổi lỗi PostgreSQL sang HTTP status & { code, message }.
 */
@Catch(QueryFailedError)
export class TypeOrmExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(TypeOrmExceptionFilter.name);

  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const driverError = exception.driverError as
      | { code?: string; detail?: string }
      | undefined;
    const pgCode = driverError?.code;

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'DATABASE_ERROR';
    let message = 'Lỗi thao tác cơ sở dữ liệu';

    switch (pgCode) {
      case '23505': // unique_violation
        statusCode = HttpStatus.CONFLICT;
        code = 'DUPLICATE_RESOURCE';
        message = 'Dữ liệu bị trùng lặp hoặc đã tồn tại';
        break;
      case '23503': // foreign_key_violation
        statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
        code = 'INVALID_REFERENCE';
        message = 'Tham chiếu dữ liệu không hợp lệ';
        break;
      case '23514': // check_violation
        statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
        code = 'BUSINESS_CONSTRAINT_VIOLATION';
        message = 'Dữ liệu vi phạm ràng buộc nghiệp vụ';
        break;
      case '22P02': // invalid_text_representation (vd: UUID sai định dạng)
        statusCode = HttpStatus.BAD_REQUEST;
        code = 'INVALID_INPUT_FORMAT';
        message = 'Định dạng dữ liệu không hợp lệ';
        break;
      case '40001': // serialization_failure
      case '40P01': // deadlock_detected
        statusCode = HttpStatus.CONFLICT;
        code = 'CONCURRENT_MODIFICATION';
        message = 'Xung đột thao tác đồng thời, vui lòng thử lại';
        break;
      default:
        this.logger.error(
          `Postgres error [${pgCode}]: ${exception.message}`,
          exception.stack,
        );
        break;
    }

    this.logger.warn(
      `[${request.method}] ${request.url} → ${statusCode} ${code} (pg=${pgCode})`,
    );
    response.status(statusCode).json({ code, message });
  }
}

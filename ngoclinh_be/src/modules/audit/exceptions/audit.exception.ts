import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';

export class AuditLogNotFoundException extends AppError {
  constructor() {
    super({
      code: 'AUDIT_LOG_NOT_FOUND',
      message: 'Không tìm thấy bản ghi nhật ký',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

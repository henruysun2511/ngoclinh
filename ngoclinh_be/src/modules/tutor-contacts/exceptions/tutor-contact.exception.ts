import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';

export class TutorContactNotFoundException extends AppError {
  constructor() {
    super({
      code: 'TUTOR_CONTACT_NOT_FOUND',
      message: 'Không tìm thấy liên hệ.',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

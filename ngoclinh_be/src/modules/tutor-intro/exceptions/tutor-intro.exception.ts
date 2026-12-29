import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';

export class InvalidTutorSlugException extends AppError {
  constructor() {
    super({
      code: 'TUTOR_INTRO_INVALID_SLUG',
      message:
        'Đường dẫn chỉ được chứa chữ thường, số và dấu gạch ngang (tối thiểu 3 ký tự).',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class ReservedTutorSlugException extends AppError {
  constructor() {
    super({
      code: 'TUTOR_INTRO_RESERVED_SLUG',
      message:
        'Đường dẫn này trùng với từ khóa hệ thống, vui lòng chọn tên khác.',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class TutorSlugConflictException extends AppError {
  constructor() {
    super({
      code: 'TUTOR_INTRO_SLUG_CONFLICT',
      message: 'Đường dẫn này đã có gia sư khác sử dụng.',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class TutorIntroVersionConflictException extends AppError {
  constructor() {
    super({
      code: 'TUTOR_INTRO_VERSION_CONFLICT',
      message:
        'Trang giới thiệu đã được cập nhật ở phiên khác, vui lòng tải lại.',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class TutorIntroNotFoundException extends AppError {
  constructor() {
    super({
      code: 'TUTOR_INTRO_NOT_FOUND',
      message: 'Không tìm thấy trang gia sư.',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class TutorAccountNotFoundException extends AppError {
  constructor() {
    super({
      code: 'TUTOR_ACCOUNT_NOT_FOUND',
      message: 'Không tìm thấy tài khoản.',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

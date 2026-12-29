import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { STUDENT_ERROR_CODE } from '../constants/students.constant';

export class StudentNotFoundException extends AppError {
  constructor() {
    super({
      code: STUDENT_ERROR_CODE.NOT_FOUND,
      message: 'Không tìm thấy học sinh',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class StudentVersionConflictException extends AppError {
  constructor() {
    super({
      code: STUDENT_ERROR_CODE.VERSION_CONFLICT,
      message: 'Hồ sơ học sinh đã thay đổi. Vui lòng tải lại',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class DuplicateStudentStatusDateException extends AppError {
  constructor() {
    super({
      code: STUDENT_ERROR_CODE.DUPLICATE_STATUS_DATE,
      message: 'Đã có bản ghi trạng thái cho ngày hiệu lực này',
      statusCode: HttpStatus.CONFLICT,
      field_errors: {
        effective_from: ['Ngày hiệu lực này đã có bản ghi trạng thái'],
      },
    });
  }
}

export class StudentFeeRangeOverlapException extends AppError {
  constructor() {
    super({
      code: STUDENT_ERROR_CODE.FEE_RANGE_OVERLAP,
      message: 'Ngày hiệu lực mức phí không được nhỏ hơn mức phí đang áp dụng',
      statusCode: HttpStatus.CONFLICT,
      field_errors: {
        valid_from: ['Ngày hiệu lực phải lớn hơn hoặc bằng mức phí hiện hành'],
      },
    });
  }
}

export class MissingGuardianEmailException extends AppError {
  constructor() {
    super({
      code: 'STUDENT_MISSING_RECIPIENT_EMAIL',
      message:
        'Học sinh chưa có email phụ huynh. Vui lòng nhập email người nhận.',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class MonthlySheetEmailSendFailedException extends AppError {
  constructor() {
    super({
      code: 'STUDENT_EMAIL_SEND_FAILED',
      message:
        'Không thể gửi email lúc này. Vui lòng kiểm tra cấu hình SMTP của hệ thống.',
      statusCode: HttpStatus.BAD_GATEWAY,
    });
  }
}

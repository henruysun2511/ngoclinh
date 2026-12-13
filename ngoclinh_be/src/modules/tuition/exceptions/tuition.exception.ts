import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { TUITION_ERROR_CODE } from '../constants/tuition.constant';

export class BillingPeriodNotFoundException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.PERIOD_NOT_FOUND,
      message: 'Không tìm thấy kỳ học phí',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class TuitionStatementNotFoundException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.STATEMENT_NOT_FOUND,
      message: 'Không tìm thấy bảng học phí',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class TuitionAdjustmentNotFoundException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.ADJUSTMENT_NOT_FOUND,
      message: 'Không tìm thấy khoản điều chỉnh',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class TuitionAlreadyFinalizedException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.ALREADY_FINALIZED,
      message: 'Bảng học phí đã chốt, không thể chỉnh sửa trực tiếp',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class TuitionNegativeTotalException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.NEGATIVE_TOTAL,
      message: 'Tổng học phí sau điều chỉnh không được nhỏ hơn 0',
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    });
  }
}

export class TuitionPreviewStaleException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.PREVIEW_STALE,
      message: 'Dữ liệu học phí đã thay đổi sau khi xem trước. Vui lòng xem lại trước khi chốt',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class TuitionVersionConflictException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.VERSION_CONFLICT,
      message: 'Bảng học phí đã được cập nhật ở phiên khác. Vui lòng tải lại',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class TuitionPendingLessonsException extends AppError {
  constructor() {
    super({
      code: TUITION_ERROR_CODE.PENDING_LESSONS_EXIST,
      message: 'Còn buổi học chưa xác nhận trong kỳ. Vui lòng xác nhận hoặc hủy trước khi chốt',
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    });
  }
}

import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { SCHEDULE_ERROR_CODE } from '../constants/schedule.constant';

export class LessonNotFoundException extends AppError {
  constructor() {
    super({
      code: SCHEDULE_ERROR_CODE.LESSON_NOT_FOUND,
      message: 'Không tìm thấy buổi học',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class RecurringScheduleNotFoundException extends AppError {
  constructor() {
    super({
      code: SCHEDULE_ERROR_CODE.RECURRING_NOT_FOUND,
      message: 'Không tìm thấy khung lịch cố định',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class ScheduleVersionConflictException extends AppError {
  constructor() {
    super({
      code: SCHEDULE_ERROR_CODE.VERSION_CONFLICT,
      message: 'Dữ liệu lịch đã thay đổi. Vui lòng tải lại',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class ScheduleTimeConflictException extends AppError {
  constructor(message = 'Khung giờ này bị trùng với buổi học khác') {
    super({
      code: SCHEDULE_ERROR_CODE.CONFLICT,
      message,
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class InvalidScheduleTimeRangeException extends AppError {
  constructor(message = 'Giờ kết thúc phải sau giờ bắt đầu') {
    super({
      code: SCHEDULE_ERROR_CODE.INVALID_TIME_RANGE,
      message,
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class LessonFeeRequiredException extends AppError {
  constructor() {
    super({
      code: SCHEDULE_ERROR_CODE.FEE_REQUIRED,
      message:
        'Học sinh chưa có mức học phí hiệu lực vào ngày đã chọn. Vui lòng nhập học phí buổi',
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
      field_errors: {
        applied_fee: ['Vui lòng nhập học phí cho ngày đã chọn'],
      },
    });
  }
}

export class LessonInvalidStateException extends AppError {
  constructor(message = 'Không thể thao tác với buổi học ở trạng thái hiện tại') {
    super({
      code: SCHEDULE_ERROR_CODE.INVALID_STATE,
      message,
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

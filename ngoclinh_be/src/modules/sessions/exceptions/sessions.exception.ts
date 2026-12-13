import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';

export const SESSIONS_ERROR_CODE = {
  INVALID_STATUS_TRANSITION: 'SESSIONS_INVALID_STATUS_TRANSITION',
  BILLING_PERIOD_CLOSED: 'SESSIONS_BILLING_PERIOD_CLOSED',
  INVALID_FEE: 'SESSIONS_INVALID_FEE',
  REASON_REQUIRED: 'SESSIONS_REASON_REQUIRED',
} as const;

export class SessionInvalidStatusTransitionException extends AppError {
  constructor(
    message = 'Trạng thái buổi học hiện tại không cho phép thực hiện thao tác này',
  ) {
    super({
      code: SESSIONS_ERROR_CODE.INVALID_STATUS_TRANSITION,
      message,
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class SessionBillingPeriodClosedException extends AppError {
  constructor(
    message = 'Buổi học thuộc kỳ học phí đã chốt, không thể thay đổi trực tiếp',
  ) {
    super({
      code: SESSIONS_ERROR_CODE.BILLING_PERIOD_CLOSED,
      message,
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class SessionInvalidFeeException extends AppError {
  constructor(message = 'Học phí buổi học phải là số không âm') {
    super({
      code: SESSIONS_ERROR_CODE.INVALID_FEE,
      message,
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

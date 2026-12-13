import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { PAYMENTS_ERROR_CODE } from '../constants/payments.constant';

export class PaymentNotFoundException extends AppError {
  constructor() {
    super({
      code: PAYMENTS_ERROR_CODE.PAYMENT_NOT_FOUND,
      message: 'Không tìm thấy giao dịch thanh toán',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class DebtNotFoundException extends AppError {
  constructor() {
    super({
      code: PAYMENTS_ERROR_CODE.DEBT_NOT_FOUND,
      message: 'Không tìm thấy khoản công nợ đã chốt',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class InvalidAllocationException extends AppError {
  constructor(message = 'Phân bổ thanh toán không hợp lệ') {
    super({
      code: PAYMENTS_ERROR_CODE.INVALID_ALLOCATION,
      message,
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class AllocationExceedsDueException extends AppError {
  constructor(message = 'Số tiền phân bổ vượt quá dư nợ hiện tại của khoản học phí') {
    super({
      code: PAYMENTS_ERROR_CODE.ALLOCATION_EXCEEDS_DUE,
      message,
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    });
  }
}

export class FuturePaymentDateException extends AppError {
  constructor() {
    super({
      code: PAYMENTS_ERROR_CODE.FUTURE_DATE_NOT_ALLOWED,
      message: 'Ngày thực nhận không được sau ngày hiện tại',
      statusCode: HttpStatus.BAD_REQUEST,
      field_errors: {
        received_date: ['Ngày thực nhận không được lớn hơn hôm nay'],
      },
    });
  }
}

export class PaymentAlreadyVoidException extends AppError {
  constructor() {
    super({
      code: PAYMENTS_ERROR_CODE.ALREADY_VOID,
      message: 'Giao dịch đã bị hủy trước đó',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class PaymentVersionConflictException extends AppError {
  constructor() {
    super({
      code: PAYMENTS_ERROR_CODE.VERSION_CONFLICT,
      message: 'Giao dịch đã thay đổi ở phiên khác. Vui lòng tải lại',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

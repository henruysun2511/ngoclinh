import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { AUTH_ERROR_CODE } from '../constants/auth.constant';

export class InvalidCredentialsException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.INVALID_CREDENTIALS,
      message: 'Thông tin đăng nhập không hợp lệ',
      statusCode: HttpStatus.UNAUTHORIZED,
    });
  }
}

export class InvalidSessionException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.INVALID_SESSION,
      message: 'Phiên không hợp lệ hoặc đã hết hạn',
      statusCode: HttpStatus.UNAUTHORIZED,
    });
  }
}

export class AccountLockedException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.ACCOUNT_LOCKED,
      message:
        'Tài khoản của bạn đã bị khóa bởi quản trị viên. Vui lòng liên hệ Ban quản trị để được hỗ trợ.',
      statusCode: HttpStatus.FORBIDDEN,
    });
  }
}

export class InvalidCurrentPasswordException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.INVALID_CURRENT_PASSWORD,
      message: 'Mật khẩu hiện tại không đúng',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class PasswordConfirmationException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.PASSWORD_CONFIRMATION_MISMATCH,
      message: 'Xác nhận mật khẩu không khớp',
      field_errors: { confirm_password: ['Xác nhận mật khẩu không khớp'] },
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class InvalidResetTokenException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.INVALID_RESET_TOKEN,
      message: 'Liên kết khôi phục không hợp lệ hoặc đã hết hạn',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class AuthRateLimitedException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.RATE_LIMITED,
      message: 'Quá nhiều yêu cầu. Vui lòng thử lại sau',
      statusCode: HttpStatus.TOO_MANY_REQUESTS,
    });
  }
}

export class InvalidOriginException extends AppError {
  constructor() {
    super({
      code: AUTH_ERROR_CODE.INVALID_ORIGIN,
      message: 'Nguồn yêu cầu không được phép',
      statusCode: HttpStatus.FORBIDDEN,
    });
  }
}

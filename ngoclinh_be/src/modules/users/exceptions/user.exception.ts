import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { USER_ERROR_CODE } from '../constants/users.constant';

export class UserNotFoundException extends AppError {
  constructor() {
    super({
      code: USER_ERROR_CODE.NOT_FOUND,
      message: 'Không tìm thấy tài khoản',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class UserEmailAlreadyExistsException extends AppError {
  constructor() {
    super({
      code: USER_ERROR_CODE.EMAIL_ALREADY_EXISTS,
      message: 'Email đăng nhập đã được sử dụng',
      statusCode: HttpStatus.CONFLICT,
      field_errors: { login_email: ['Email đăng nhập đã tồn tại'] },
    });
  }
}

export class UserUsernameAlreadyExistsException extends AppError {
  constructor() {
    super({
      code: 'USER_USERNAME_ALREADY_EXISTS',
      message: 'Tên đăng nhập đã được sử dụng',
      statusCode: HttpStatus.CONFLICT,
      field_errors: { username: ['Tên đăng nhập đã tồn tại'] },
    });
  }
}

export class EmptyProfileUpdateException extends AppError {
  constructor() {
    super({
      code: USER_ERROR_CODE.EMPTY_PROFILE_UPDATE,
      message: 'Chưa có thông tin cần cập nhật',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class ProfileVersionConflictException extends AppError {
  constructor() {
    super({
      code: USER_ERROR_CODE.PROFILE_VERSION_CONFLICT,
      message: 'Hồ sơ đã thay đổi. Vui lòng tải lại',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class LastActiveAdminException extends AppError {
  constructor() {
    super({
      code: USER_ERROR_CODE.LAST_ACTIVE_ADMIN,
      message: 'Không thể khóa hoặc hạ quyền admin hoạt động cuối cùng',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class UserVersionConflictException extends AppError {
  constructor() {
    super({
      code: USER_ERROR_CODE.VERSION_CONFLICT,
      message: 'Tài khoản đã thay đổi. Vui lòng tải lại',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class AdminAccessDeniedException extends AppError {
  constructor() {
    super({
      code: USER_ERROR_CODE.FORBIDDEN,
      message: 'Bạn không có quyền quản trị tài khoản',
      statusCode: HttpStatus.FORBIDDEN,
    });
  }
}

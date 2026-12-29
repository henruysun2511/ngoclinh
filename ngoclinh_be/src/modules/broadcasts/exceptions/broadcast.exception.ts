import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';

export class BroadcastNotFoundException extends AppError {
  constructor() {
    super({
      code: 'BROADCAST_NOT_FOUND',
      message: 'Không tìm thấy thông điệp',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class EmptyBroadcastRecipientsException extends AppError {
  constructor() {
    super({
      code: 'BROADCAST_EMPTY_RECIPIENTS',
      message: 'Vui lòng chọn ít nhất một tài khoản nhận thông điệp',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class InvalidBroadcastRecipientsException extends AppError {
  constructor() {
    super({
      code: 'BROADCAST_INVALID_RECIPIENTS',
      message: 'Không có tài khoản nhận hợp lệ',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class BroadcastBlockingAcknowledgeException extends AppError {
  constructor() {
    super({
      code: 'BROADCAST_BLOCKING_FORBIDDEN',
      message: 'Thông điệp bắt buộc này chỉ có thể được gỡ bởi Quản trị viên',
      statusCode: HttpStatus.FORBIDDEN,
    });
  }
}

export class BroadcastRecipientNotFoundException extends AppError {
  constructor() {
    super({
      code: 'BROADCAST_RECIPIENT_NOT_FOUND',
      message: 'Bạn không thuộc danh sách nhận thông điệp',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

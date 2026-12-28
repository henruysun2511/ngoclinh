import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { MEDIA_ERRORS } from '../constants/media.constant';

export class InvalidImageException extends AppError {
  constructor(
    message = 'Chỉ chấp nhận ảnh JPEG, PNG, WebP hoặc GIF hợp lệ, tối đa 5 MB',
  ) {
    super({
      code: MEDIA_ERRORS.INVALID_IMAGE,
      message,
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class InvalidVideoException extends AppError {
  constructor(
    message = 'Chỉ chấp nhận video MP4, WebM, MOV hoặc OGG hợp lệ, tối đa 50 MB',
  ) {
    super({
      code: MEDIA_ERRORS.INVALID_VIDEO,
      message,
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}
export class MediaForbiddenException extends AppError {
  constructor() {
    super({
      code: MEDIA_ERRORS.FORBIDDEN,
      message: 'Bạn chỉ được xóa ảnh do chính mình tải lên',
      statusCode: HttpStatus.FORBIDDEN,
    });
  }
}
export class MediaStorageException extends AppError {
  constructor() {
    super({
      code: MEDIA_ERRORS.STORAGE_FAILED,
      message: 'Không thể xử lý ảnh trên Cloudinary, vui lòng thử lại sau',
      statusCode: HttpStatus.BAD_GATEWAY,
    });
  }
}

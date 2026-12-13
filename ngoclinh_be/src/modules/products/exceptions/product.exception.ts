import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { PRODUCT_ERROR_CODE } from '../constants/products.constant';

export class InvalidProductTutorException extends AppError {
  constructor() {
    super({
      code: PRODUCT_ERROR_CODE.INVALID_TUTOR,
      message: 'Chỉ được tạo sản phẩm cho tài khoản tutor đang hoạt động',
      statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    });
  }
}

export class ProductNotFoundException extends AppError {
  constructor() {
    super({
      code: PRODUCT_ERROR_CODE.NOT_FOUND,
      message: 'Không tìm thấy sản phẩm',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

export class ProductSkuAlreadyExistsException extends AppError {
  constructor() {
    super({
      code: PRODUCT_ERROR_CODE.SKU_ALREADY_EXISTS,
      message: 'SKU đã được sử dụng cho một sản phẩm khác',
      statusCode: HttpStatus.CONFLICT,
      field_errors: { sku: ['SKU đã tồn tại'] },
    });
  }
}

export class ProductVersionConflictException extends AppError {
  constructor() {
    super({
      code: PRODUCT_ERROR_CODE.VERSION_CONFLICT,
      message: 'Sản phẩm đã thay đổi. Vui lòng tải lại trước khi thao tác',
      statusCode: HttpStatus.CONFLICT,
    });
  }
}

export class EmptyProductUpdateException extends AppError {
  constructor() {
    super({
      code: PRODUCT_ERROR_CODE.EMPTY_UPDATE,
      message: 'Chưa có thông tin sản phẩm cần cập nhật',
      statusCode: HttpStatus.BAD_REQUEST,
    });
  }
}

export class InvalidProductFilterException extends AppError {
  constructor(field: string, message: string) {
    super({
      code: PRODUCT_ERROR_CODE.INVALID_FILTER,
      message,
      statusCode: HttpStatus.BAD_REQUEST,
      field_errors: { [field]: [message] },
    });
  }
}

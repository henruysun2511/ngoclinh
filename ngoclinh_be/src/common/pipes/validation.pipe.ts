import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';

const ENGLISH_CONSTRAINT_FALLBACKS: Record<string, string> = {
  whitelistValidation: 'Dữ liệu chứa trường không được phép',
  isNotEmpty: 'Trường này không được để trống',
  isString: 'Giá trị phải là chuỗi ký tự',
  isBoolean: 'Giá trị phải là đúng/sai (boolean)',
  isInt: 'Giá trị phải là số nguyên',
  isNumber: 'Giá trị phải là số hợp lệ',
  isIn: 'Giá trị không nằm trong danh sách cho phép',
  isEnum: 'Giá trị không hợp lệ',
  isUuid: 'Định dạng mã UUID không hợp lệ',
  isDateString: 'Định dạng ngày giờ không hợp lệ',
  isEmail: 'Email không hợp lệ',
  isUrl: 'Đường dẫn URL không hợp lệ',
  isArray: 'Giá trị phải là danh sách',
};

function toVietnameseConstraint(key: string, msg: string): string {
  if (/[^\x00-\x7F]/.test(msg)) return msg;
  return ENGLISH_CONSTRAINT_FALLBACKS[key] ?? 'Giá trị không hợp lệ';
}

function formatValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const error of errors) {
    const field = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    if (error.constraints) {
      result[field] = Object.entries(error.constraints).map(([key, msg]) =>
        toVietnameseConstraint(key, msg),
      );
    }
    if (error.children?.length)
      Object.assign(result, formatValidationErrors(error.children, field));
  }
  return result;
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: false },
    exceptionFactory: (errors: ValidationError[]) =>
      new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Dữ liệu đầu vào không hợp lệ',
        field_errors: formatValidationErrors(errors),
      }),
  });
}

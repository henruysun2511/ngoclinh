import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiExtraModels,
  ApiOperation,
  ApiResponse as SwaggerResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { ApiResponse } from '../response/api-response';

interface SwaggerDocOptions {
  summary: string;
  description?: string;
  bodyType?: Type<unknown>;
  responseType?: Type<unknown>;
  status?: number;
  bearerAuth?: boolean;
}

export function SwaggerDoc(options: SwaggerDocOptions): MethodDecorator {
  const status = options.status ?? 200;
  return applyDecorators(
    ApiOperation({
      summary: options.summary,
      description: options.description,
    }),
    ...(options.bearerAuth ? [ApiBearerAuth('access-token')] : []),
    ...(options.bodyType ? [ApiBody({ type: options.bodyType })] : []),
    ...(options.responseType
      ? [
          ApiExtraModels(ApiResponse, options.responseType),
          SwaggerResponse({
            status,
            schema: {
              allOf: [
                { $ref: getSchemaPath(ApiResponse) },
                {
                  properties: {
                    data: { $ref: getSchemaPath(options.responseType) },
                  },
                },
              ],
            },
          }),
        ]
      : [
          SwaggerResponse({
            status,
            description:
              status === 204
                ? 'Thành công, không có nội dung'
                : 'Thao tác thành công',
          }),
        ]),
  );
}

import { ApiProperty } from '@nestjs/swagger';

/** Successful JSON responses. HTTP 204 endpoints intentionally return no body. */
export class ApiResponse<T> {
  @ApiProperty({ example: true })
  success = true;

  @ApiProperty({ example: 200 })
  statusCode: number;

  @ApiProperty({ example: 'Thao tác thành công' })
  message: string;

  @ApiProperty()
  data: T;

  @ApiProperty({ example: '2026-12-13T08:00:00.000Z' })
  timestamp = new Date().toISOString();

  static success<T>(
    data: T,
    message: string,
    statusCode = 200,
  ): ApiResponse<T> {
    return Object.assign(new ApiResponse<T>(), { data, message, statusCode });
  }
}

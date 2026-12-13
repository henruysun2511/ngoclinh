import { ApiProperty } from '@nestjs/swagger';

/**
 * PaginatedResponse<T> — Chuẩn phân trang theo thiết kế API: { items, page, page_size, total }.
 */
export class PaginatedResponse<T> {
  @ApiProperty({ isArray: true })
  items: T[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  page_size: number;

  @ApiProperty({ example: 100 })
  total: number;

  static of<T>(
    items: T[],
    total: number,
    page: number,
    page_size: number,
  ): PaginatedResponse<T> {
    const res = new PaginatedResponse<T>();
    res.items = items;
    res.page = page;
    res.page_size = page_size;
    res.total = total;
    return res;
  }
}

import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import {
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { DataSource } from 'typeorm';
import { Public } from './common/decorators/public.decorator';

@ApiTags('Health')
@Controller({ path: 'health', version: '1' })
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Kiểm tra trạng thái hệ thống và kết nối cơ sở dữ liệu',
  })
  @ApiServiceUnavailableResponse({ description: 'Cơ sở dữ liệu chưa sẵn sàng' })
  async check(@Res({ passthrough: true }) response: Response) {
    let dbStatus = 'up';
    try {
      await this.dataSource.query('SELECT 1');
    } catch {
      dbStatus = 'down';
      response.status(HttpStatus.SERVICE_UNAVAILABLE);
    }

    return {
      status: dbStatus === 'up' ? 'ok' : 'degraded',
      database: dbStatus,
      timezone: process.env.TZ || 'Asia/Ho_Chi_Minh',
      timestamp: new Date().toISOString(),
    };
  }
}

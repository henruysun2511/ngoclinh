import { HttpStatus } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Response } from 'express';
import { HealthController } from '@/health.controller';

describe('Health readiness response', () => {
  const database = { query: jest.fn() };
  const response = { status: jest.fn() };
  const controller = new HealthController(database as unknown as DataSource);
  beforeEach(() => jest.resetAllMocks());

  it('reports a healthy database', async () => {
    database.query.mockResolvedValue([{ result: 1 }]);
    expect(
      await controller.check(response as unknown as Response),
    ).toMatchObject({ status: 'ok', database: 'up' });
    expect(response.status).not.toHaveBeenCalled();
  });

  it('reports HTTP 503 when the database is unavailable', async () => {
    database.query.mockRejectedValue(new Error('offline'));
    expect(
      await controller.check(response as unknown as Response),
    ).toMatchObject({ status: 'degraded', database: 'down' });
    expect(response.status).toHaveBeenCalledWith(
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  });
});

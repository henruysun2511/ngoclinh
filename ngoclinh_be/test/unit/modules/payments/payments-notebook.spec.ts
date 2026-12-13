import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DataSource } from 'typeorm';
import { DebtQueryDto } from '@/modules/payments/dto/request/payments.dto';
import { PaymentsService } from '@/modules/payments/services/payments.service';
import { StudentsService } from '@/modules/students/services/students.service';
import { TuitionService } from '@/modules/tuition/services/tuition.service';

describe('Payment notebook totals', () => {
  const statements = [
    { id: 'paid', student_id: 's1', student_name: 'Paid', total_due: 900000 },
    {
      id: 'unpaid',
      student_id: 's2',
      student_name: 'Unpaid',
      total_due: 600000,
    },
    {
      id: 'partial',
      student_id: 's3',
      student_name: 'Partial',
      total_due: 800000,
    },
    { id: 'free', student_id: 's4', student_name: 'Free', total_due: 0 },
  ].map((item) => ({
    ...item,
    period_id: 'period',
    period_label: '2026-12',
    due_date: '2000-01-01',
    closed_at: null,
  }));
  const builder = {
    innerJoin: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    getRawMany: jest.fn().mockResolvedValue([
      { statement_id: 'paid', paid: '900000' },
      { statement_id: 'partial', paid: '200000' },
    ]),
  };
  const tuition = {
    findFinalizedStatementsForUser: jest.fn().mockResolvedValue(statements),
  };
  const service = new PaymentsService(
    {
      manager: { getRepository: () => ({ createQueryBuilder: () => builder }) },
    } as unknown as DataSource,
    {} as StudentsService,
    tuition as unknown as TuitionService,
  );

  it('counts the complete period, excludes free statements from the stamp and ignores pagination', async () => {
    const query = Object.assign(new DebtQueryDto(), {
      period_id: 'period',
      page_size: 1,
    });
    const response = await service.listDebts('owner', query);
    expect(response.items).toHaveLength(1);
    expect(response.total).toBe(4);
    expect(response.summary).toMatchObject({
      collectible_count: 3,
      fully_paid_count: 1,
      partial_count: 1,
      outstanding_count: 2,
      total_due: 2300000,
      total_paid: 1100000,
      total_balance: 1200000,
      overdue_balance: 1200000,
    });
    expect(tuition.findFinalizedStatementsForUser).toHaveBeenCalledWith(
      'owner',
      { period_id: 'period', student_id: undefined },
    );
  });

  it('filters both unpaid and partial debts without changing the whole-period stamp', async () => {
    const response = await service.listDebts(
      'owner',
      Object.assign(new DebtQueryDto(), { outstanding: true }),
    );
    expect(response.items.map((item) => item.statement_id)).toEqual([
      'unpaid',
      'partial',
    ]);
    expect(response.total).toBe(2);
    expect(response.summary.fully_paid_count).toBe(1);
    expect(response.summary.collectible_count).toBe(3);
  });

  it('validates the outstanding filter instead of interpreting arbitrary text as false', async () => {
    const valid = plainToInstance(DebtQueryDto, { outstanding: 'true' });
    expect(valid.outstanding).toBe(true);
    expect(await validate(valid)).toHaveLength(0);
    expect(
      (
        await validate(
          plainToInstance(DebtQueryDto, { outstanding: 'invalid' }),
        )
      ).some((item) => item.property === 'outstanding'),
    ).toBe(true);
  });
});

import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DataSource, EntityManager } from 'typeorm';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import { StudentsService } from '../../students/services/students.service';
import { TuitionService } from '../../tuition/services/tuition.service';
import {
  AuditAction,
  AuditModuleName,
} from '../../audit/constants/audit.constant';
import { AuditService } from '../../audit/services/audit.service';
import {
  DebtPaymentStatus,
  PaymentChangeType,
  PaymentStatus,
} from '../constants/payments.constant';
import {
  CreatePaymentDto,
  DebtQueryDto,
  PaymentAllocationInputDto,
  PaymentQueryDto,
  PreviewEditPaymentDto,
  PreviewPaymentDto,
  StudentDebtsQueryDto,
  UpdatePaymentDto,
  VoidPaymentDto,
} from '../dto/request/payments.dto';
import { PaymentAllocation } from '../entities/payment-allocation.entity';
import { PaymentHistory } from '../entities/payment-history.entity';
import { Payment } from '../entities/payment.entity';
import {
  AllocationExceedsDueException,
  DebtNotFoundException,
  FuturePaymentDateException,
  InvalidAllocationException,
  PaymentAlreadyVoidException,
  PaymentNotFoundException,
  PaymentVersionConflictException,
} from '../exceptions/payments.exception';

function todayYmd(): string {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: DEFAULT_TIMEZONE,
  });
}

function hashUserLock(userId: string): string {
  let h = 0;
  for (let i = 0; i < userId.length; i += 1) {
    h = (h * 31 + userId.charCodeAt(i)) | 0;
  }
  return String(Math.abs(h) + 3_000_000_000);
}

@Injectable()
export class PaymentsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly studentsService: StudentsService,
    @Inject(forwardRef(() => TuitionService))
    private readonly tuitionService: TuitionService,
    private readonly auditService: AuditService,
  ) {}

  private async getPaidByStatementIds(
    statementIds: string[],
    excludePaymentId?: string,
    manager?: EntityManager,
  ): Promise<Map<string, number>> {
    const map = new Map<string, number>();
    if (!statementIds.length) return map;

    const qb = (manager ?? this.dataSource.manager)
      .getRepository(PaymentAllocation)
      .createQueryBuilder('pa')
      .innerJoin(Payment, 'p', 'p.id = pa.payment_id')
      .select('pa.statement_id', 'statement_id')
      .addSelect('COALESCE(SUM(pa.amount), 0)', 'paid')
      .where('pa.statement_id IN (:...statementIds)', { statementIds })
      .andWhere('p.status = :status', { status: PaymentStatus.ACTIVE });

    if (excludePaymentId) {
      qb.andWhere('p.id != :excludePaymentId', { excludePaymentId });
    }

    const rows = await qb.groupBy('pa.statement_id').getRawMany<{
      statement_id: string;
      paid: string;
    }>();

    for (const r of rows) {
      map.set(r.statement_id, Number(r.paid));
    }
    return map;
  }

  private computeDebtStatus(
    totalDue: number,
    paidAmount: number,
  ): DebtPaymentStatus {
    if (paidAmount <= 0) return DebtPaymentStatus.UNPAID;
    if (paidAmount < totalDue) return DebtPaymentStatus.PARTIAL;
    return DebtPaymentStatus.PAID;
  }

  async listDebts(userId: string, query: DebtQueryDto) {
    const statements = await this.tuitionService.findFinalizedStatementsForUser(
      userId,
      {
        student_id: query.student_id,
        period_id: query.period_id,
      },
    );

    const paidMap = await this.getPaidByStatementIds(
      statements.map((s) => s.id),
    );
    const today = todayYmd();

    const rows = [];
    let totalDueAll = 0;
    let totalPaidAll = 0;
    let totalBalanceAll = 0;
    let overdueCount = 0;
    let overdueBalance = 0;
    let collectibleCount = 0;
    let fullyPaidCount = 0;
    let partialCount = 0;
    let outstandingCount = 0;

    for (const stmt of statements) {
      const paid = paidMap.get(stmt.id) ?? 0;
      const balance = Math.max(0, stmt.total_due - paid);
      const paymentStatus = this.computeDebtStatus(stmt.total_due, paid);
      const isOverdue =
        balance > 0 && Boolean(stmt.due_date && stmt.due_date < today);

      totalDueAll += stmt.total_due;
      totalPaidAll += paid;
      totalBalanceAll += balance;
      if (isOverdue) overdueCount += 1;
      if (isOverdue) overdueBalance += balance;
      if (stmt.total_due > 0) {
        collectibleCount += 1;
        if (balance === 0) fullyPaidCount += 1;
        if (paymentStatus === DebtPaymentStatus.PARTIAL) partialCount += 1;
        if (balance > 0) outstandingCount += 1;
      }

      if (query.payment_status && paymentStatus !== query.payment_status) {
        continue;
      }
      if (query.overdue === true && !isOverdue) continue;
      if (query.overdue === false && isOverdue) continue;
      if (query.outstanding === true && balance <= 0) continue;
      if (query.outstanding === false && balance > 0) continue;

      rows.push({
        statement_id: stmt.id,
        student_id: stmt.student_id,
        student_name: stmt.student_name,
        period_id: stmt.period_id,
        period_label: stmt.period_label,
        due_date: stmt.due_date,
        closed_at: stmt.closed_at,
        total_due: stmt.total_due,
        paid_amount: paid,
        balance,
        payment_status: paymentStatus,
        is_overdue: isOverdue,
      });
    }

    const total = rows.length;
    const paged = rows.slice(query.skip, query.skip + query.page_size);

    return {
      ...PaginatedResponse.of(paged, total, query.page, query.page_size),
      summary: {
        total_due: totalDueAll,
        total_paid: totalPaidAll,
        total_balance: totalBalanceAll,
        overdue_count: overdueCount,
        overdue_balance: overdueBalance,
        collectible_count: collectibleCount,
        fully_paid_count: fullyPaidCount,
        partial_count: partialCount,
        outstanding_count: outstandingCount,
      },
    };
  }

  async getDebtDetail(userId: string, statementId: string) {
    const statements = await this.tuitionService.findFinalizedStatementsForUser(
      userId,
      { statement_id: statementId },
    );
    const stmt = statements[0];
    if (!stmt) throw new DebtNotFoundException();

    const paidMap = await this.getPaidByStatementIds([stmt.id]);
    const paid = paidMap.get(stmt.id) ?? 0;
    const balance = Math.max(0, stmt.total_due - paid);
    const today = todayYmd();

    const allocations = await this.dataSource
      .getRepository(PaymentAllocation)
      .createQueryBuilder('pa')
      .innerJoin(Payment, 'p', 'p.id = pa.payment_id')
      .select([
        'pa.id AS id',
        'pa.payment_id AS payment_id',
        'pa.amount AS amount',
        'p.received_date AS received_date',
        'p.method AS method',
        'p.status AS status',
      ])
      .where('pa.statement_id = :statementId', { statementId })
      .orderBy('p.received_date', 'DESC')
      .getRawMany();

    return {
      statement_id: stmt.id,
      student_id: stmt.student_id,
      student_name: stmt.student_name,
      period_id: stmt.period_id,
      period_label: stmt.period_label,
      due_date: stmt.due_date,
      total_due: stmt.total_due,
      paid_amount: paid,
      balance,
      payment_status: this.computeDebtStatus(stmt.total_due, paid),
      is_overdue:
        balance > 0 && Boolean(stmt.due_date && stmt.due_date < today),
      allocations,
    };
  }

  async getStudentDebts(
    userId: string,
    studentId: string,
    query: StudentDebtsQueryDto,
  ) {
    const student = await this.studentsService.assertStudentOwned(
      userId,
      studentId,
    );
    const statements = await this.tuitionService.findFinalizedStatementsForUser(
      userId,
      { student_id: studentId },
    );
    const paidMap = await this.getPaidByStatementIds(
      statements.map((s) => s.id),
    );
    const today = todayYmd();

    let priorBalance = 0;
    let currentBalance = 0;

    const items = statements.map((stmt) => {
      const paid = paidMap.get(stmt.id) ?? 0;
      const balance = Math.max(0, stmt.total_due - paid);
      if (query.period_id && stmt.period_id === query.period_id) {
        currentBalance += balance;
      } else {
        priorBalance += balance;
      }
      return {
        statement_id: stmt.id,
        period_id: stmt.period_id,
        period_label: stmt.period_label,
        due_date: stmt.due_date,
        total_due: stmt.total_due,
        paid_amount: paid,
        balance,
        payment_status: this.computeDebtStatus(stmt.total_due, paid),
        is_overdue:
          balance > 0 && Boolean(stmt.due_date && stmt.due_date < today),
      };
    });

    return {
      student: { id: student.id, full_name: student.full_name },
      prior_balance: priorBalance,
      current_balance: currentBalance,
      total_balance: priorBalance + currentBalance,
      as_of: today,
      items,
    };
  }

  private async validateAndComputeAllocations(
    userId: string,
    studentId: string,
    amount: number,
    receivedDate: string,
    allocations: PaymentAllocationInputDto[],
    excludePaymentId?: string,
    manager?: EntityManager,
  ) {
    if (receivedDate > todayYmd()) {
      throw new FuturePaymentDateException();
    }

    const totalAllocated = allocations.reduce((sum, a) => sum + a.amount, 0);
    if (totalAllocated !== amount) {
      throw new InvalidAllocationException(
        'Tổng tiền phân bổ phải bằng số tiền thực nhận',
      );
    }

    const uniqueStmtIds = Array.from(
      new Set(allocations.map((a) => a.statement_id)),
    );
    if (uniqueStmtIds.length !== allocations.length) {
      throw new InvalidAllocationException(
        'Không thể phân bổ trùng một khoản học phí trong cùng giao dịch',
      );
    }

    const statements = await this.tuitionService.findFinalizedStatementsForUser(
      userId,
      { student_id: studentId },
    );
    const stmtMap = new Map(statements.map((s) => [s.id, s]));
    const paidMap = await this.getPaidByStatementIds(
      uniqueStmtIds,
      excludePaymentId,
      manager,
    );

    const previewItems = allocations.map((alloc) => {
      const stmt = stmtMap.get(alloc.statement_id);
      if (!stmt) {
        throw new InvalidAllocationException(
          'Khoản học phí không tồn tại, chưa chốt hoặc không thuộc học sinh này',
        );
      }
      const alreadyPaid = paidMap.get(stmt.id) ?? 0;
      const beforeBalance = Math.max(0, stmt.total_due - alreadyPaid);
      if (alloc.amount > beforeBalance) {
        throw new AllocationExceedsDueException(
          `Số tiền phân bổ (${alloc.amount.toLocaleString('vi-VN')} đ) vượt quá dư nợ kỳ ${stmt.period_label}`,
        );
      }
      return {
        statement_id: stmt.id,
        period_label: stmt.period_label,
        total_due: stmt.total_due,
        before_balance: beforeBalance,
        allocated: alloc.amount,
        after_balance: beforeBalance - alloc.amount,
      };
    });

    return previewItems;
  }

  async previewPayment(userId: string, dto: PreviewPaymentDto) {
    await this.studentsService.assertStudentOwned(userId, dto.student_id);
    const items = await this.validateAndComputeAllocations(
      userId,
      dto.student_id,
      dto.amount,
      dto.received_date,
      dto.allocations,
    );
    return {
      student_id: dto.student_id,
      amount: dto.amount,
      items,
      total_before_balance: items.reduce((s, i) => s + i.before_balance, 0),
      total_after_balance: items.reduce((s, i) => s + i.after_balance, 0),
    };
  }

  async createPayment(userId: string, dto: CreatePaymentDto) {
    const student = await this.studentsService.assertStudentOwned(
      userId,
      dto.student_id,
    );
    const requestKey = dto.request_key || randomUUID();

    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1::bigint)', [
        hashUserLock(userId),
      ]);

      const paymentRepo = manager.getRepository(Payment);
      const existingByReq = await paymentRepo.findOneBy({
        request_key: requestKey,
      });
      if (existingByReq) {
        return { ...existingByReq, student_name: student.full_name };
      }

      const previewItems = await this.validateAndComputeAllocations(
        userId,
        dto.student_id,
        dto.amount,
        dto.received_date,
        dto.allocations,
        undefined,
        manager,
      );

      const savedPayment = await paymentRepo.save(
        paymentRepo.create({
          student_id: dto.student_id,
          received_date: dto.received_date,
          amount: String(dto.amount),
          method: dto.method ?? null,
          reference_code: dto.reference_code ?? null,
          notes: dto.notes ?? null,
          status: PaymentStatus.ACTIVE,
          request_key: requestKey,
          recorded_by: userId,
        }),
      );

      const allocRepo = manager.getRepository(PaymentAllocation);
      for (const alloc of dto.allocations) {
        await allocRepo.save(
          allocRepo.create({
            payment_id: savedPayment.id,
            statement_id: alloc.statement_id,
            amount: String(alloc.amount),
          }),
        );
      }

      await manager.getRepository(PaymentHistory).save(
        manager.getRepository(PaymentHistory).create({
          payment_id: savedPayment.id,
          actor_id: userId,
          change_type: PaymentChangeType.CREATE,
          before_data: null,
          after_data: {
            amount: savedPayment.amount,
            received_date: savedPayment.received_date,
            method: savedPayment.method,
            allocations: previewItems.map((i) => ({
              statement_id: i.statement_id,
              period_label: i.period_label,
              amount: i.allocated,
            })),
          },
          reason: null,
        }),
      );

      await this.auditService.record(
        {
          actor_id: userId,
          module: AuditModuleName.PAYMENTS,
          action: AuditAction.CREATE,
          entity_type: 'payment',
          entity_id: savedPayment.id,
          summary: `Ghi nhận thanh toán ${Number(savedPayment.amount).toLocaleString('vi-VN')} đ của ${student.full_name}`,
          after_data: {
            student_id: student.id,
            student_name: student.full_name,
            amount: Number(savedPayment.amount),
            method: savedPayment.method,
            received_date: savedPayment.received_date,
          },
        },
        manager,
      );

      return { ...savedPayment, student_name: student.full_name };
    });
  }

  async listPayments(userId: string, query: PaymentQueryDto) {
    const students = query.student_id
      ? [await this.studentsService.assertStudentOwned(userId, query.student_id)]
      : await this.studentsService.listBasicForUser(userId);

    if (!students.length) {
      return {
        ...PaginatedResponse.of([], 0, query.page, query.page_size),
        total_collected: 0,
      };
    }

    const qb = this.dataSource
      .getRepository(Payment)
      .createQueryBuilder('p')
      .where('p.recorded_by = :userId', { userId })
      .andWhere('p.student_id IN (:...studentIds)', {
        studentIds: students.map((s) => s.id),
      });

    if (query.received_from) {
      qb.andWhere('p.received_date >= :from', { from: query.received_from });
    }
    if (query.received_to) {
      qb.andWhere('p.received_date <= :to', { to: query.received_to });
    }
    if (query.method) {
      qb.andWhere('p.method = :method', { method: query.method });
    }
    if (query.status) {
      qb.andWhere('p.status = :status', { status: query.status });
    }

    const [items, total] = await qb
      .orderBy('p.received_date', 'DESC')
      .addOrderBy('p.created_at', 'DESC')
      .skip(query.skip)
      .take(query.page_size)
      .getManyAndCount();

    const activeSumQb = this.dataSource
      .getRepository(Payment)
      .createQueryBuilder('p')
      .select('COALESCE(SUM(p.amount), 0)', 'sum')
      .where('p.recorded_by = :userId', { userId })
      .andWhere('p.status = :activeStatus', {
        activeStatus: PaymentStatus.ACTIVE,
      })
      .andWhere('p.student_id IN (:...studentIds)', {
        studentIds: students.map((s) => s.id),
      });

    if (query.received_from) {
      activeSumQb.andWhere('p.received_date >= :from', {
        from: query.received_from,
      });
    }
    if (query.received_to) {
      activeSumQb.andWhere('p.received_date <= :to', {
        to: query.received_to,
      });
    }
    if (query.method) {
      activeSumQb.andWhere('p.method = :method', { method: query.method });
    }

    const sumRow = await activeSumQb.getRawOne<{ sum: string }>();
    const studentMap = new Map(students.map((s) => [s.id, s.full_name]));

    return {
      ...PaginatedResponse.of(
        items.map((p) => ({
          ...p,
          student_name: studentMap.get(p.student_id) ?? 'Học sinh',
        })),
        total,
        query.page,
        query.page_size,
      ),
      total_collected: Number(sumRow?.sum ?? 0),
    };
  }

  async getPaymentDetail(userId: string, paymentId: string) {
    const payment = await this.dataSource
      .getRepository(Payment)
      .findOneBy({ id: paymentId, recorded_by: userId });
    if (!payment) throw new PaymentNotFoundException();

    const student = await this.studentsService.assertStudentOwned(
      userId,
      payment.student_id,
    );
    const allocations = await this.dataSource
      .getRepository(PaymentAllocation)
      .findBy({ payment_id: payment.id });

    const statements = await this.tuitionService.findFinalizedStatementsForUser(
      userId,
      { student_id: payment.student_id },
    );
    const stmtMap = new Map(statements.map((s) => [s.id, s]));

    return {
      ...payment,
      student_name: student.full_name,
      allocations: allocations.map((a) => {
        const stmt = stmtMap.get(a.statement_id);
        return {
          ...a,
          period_label: stmt?.period_label ?? '',
          statement_total_due: stmt?.total_due ?? 0,
        };
      }),
    };
  }

  async getPaymentHistory(
    userId: string,
    paymentId: string,
    query: BaseQueryDto,
  ) {
    await this.getPaymentDetail(userId, paymentId);
    const [items, total] = await this.dataSource
      .getRepository(PaymentHistory)
      .findAndCount({
        where: { payment_id: paymentId },
        order: { created_at: 'DESC' },
        skip: query.skip,
        take: query.page_size,
      });
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async previewEditPayment(
    userId: string,
    paymentId: string,
    dto: PreviewEditPaymentDto,
  ) {
    const existing = await this.getPaymentDetail(userId, paymentId);
    if (existing.status === PaymentStatus.VOID) {
      throw new PaymentAlreadyVoidException();
    }

    if (dto.operation === 'VOID') {
      return {
        payment_id: paymentId,
        operation: 'VOID',
        before_amount: Number(existing.amount),
        after_amount: 0,
      };
    }

    const nextAmount = dto.amount ?? Number(existing.amount);
    const nextDate = dto.received_date ?? existing.received_date;
    const nextAllocations =
      dto.allocations ??
      existing.allocations.map((a) => ({
        statement_id: a.statement_id,
        amount: Number(a.amount),
      }));

    const items = await this.validateAndComputeAllocations(
      userId,
      existing.student_id,
      nextAmount,
      nextDate,
      nextAllocations,
      paymentId,
    );

    return {
      payment_id: paymentId,
      operation: 'UPDATE',
      before_amount: Number(existing.amount),
      after_amount: nextAmount,
      items,
    };
  }

  async updatePayment(
    userId: string,
    paymentId: string,
    dto: UpdatePaymentDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1::bigint)', [
        hashUserLock(userId),
      ]);

      const paymentRepo = manager.getRepository(Payment);
      const existing = await paymentRepo.findOne({
        where: { id: paymentId, recorded_by: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!existing) throw new PaymentNotFoundException();
      if (existing.status === PaymentStatus.VOID) {
        throw new PaymentAlreadyVoidException();
      }
      if (existing.row_version !== dto.row_version) {
        throw new PaymentVersionConflictException();
      }

      const student = await this.studentsService.assertStudentOwned(
        userId,
        existing.student_id,
      );

      const allocRepo = manager.getRepository(PaymentAllocation);
      const currentAllocations = await allocRepo.findBy({
        payment_id: paymentId,
      });

      const beforeData = {
        amount: existing.amount,
        received_date: existing.received_date,
        method: existing.method,
        reference_code: existing.reference_code,
        notes: existing.notes,
        allocations: currentAllocations.map((a) => ({
          statement_id: a.statement_id,
          amount: Number(a.amount),
        })),
      };

      const nextAmount = dto.amount ?? Number(existing.amount);
      const nextDate = dto.received_date ?? existing.received_date;
      const nextAllocations =
        dto.allocations ??
        currentAllocations.map((a) => ({
          statement_id: a.statement_id,
          amount: Number(a.amount),
        }));

      const previewItems = await this.validateAndComputeAllocations(
        userId,
        existing.student_id,
        nextAmount,
        nextDate,
        nextAllocations,
        paymentId,
        manager,
      );

      existing.amount = String(nextAmount);
      existing.received_date = nextDate;
      if (dto.method !== undefined) existing.method = dto.method;
      if (dto.reference_code !== undefined)
        existing.reference_code = dto.reference_code || null;
      if (dto.notes !== undefined) existing.notes = dto.notes || null;

      const saved = await paymentRepo.save(existing);

      if (dto.allocations) {
        await allocRepo.delete({ payment_id: paymentId });
        for (const alloc of dto.allocations) {
          await allocRepo.save(
            allocRepo.create({
              payment_id: paymentId,
              statement_id: alloc.statement_id,
              amount: String(alloc.amount),
            }),
          );
        }
      }

      await manager.getRepository(PaymentHistory).save(
        manager.getRepository(PaymentHistory).create({
          payment_id: paymentId,
          actor_id: userId,
          change_type: PaymentChangeType.UPDATE,
          before_data: beforeData,
          after_data: {
            amount: saved.amount,
            received_date: saved.received_date,
            method: saved.method,
            reference_code: saved.reference_code,
            notes: saved.notes,
            allocations: previewItems.map((i) => ({
              statement_id: i.statement_id,
              period_label: i.period_label,
              amount: i.allocated,
            })),
          },
          reason: dto.reason,
        }),
      );

      await this.auditService.record(
        {
          actor_id: userId,
          module: AuditModuleName.PAYMENTS,
          action: AuditAction.VOID,
          entity_type: 'payment',
          entity_id: saved.id,
          summary: `Hủy thanh toán ${Number(saved.amount).toLocaleString('vi-VN')} đ của ${student.full_name}`,
          before_data: beforeData,
          after_data: {
            status: PaymentStatus.VOID,
            reason: dto.reason,
          },
        },
        manager,
      );

      return { ...saved, student_name: student.full_name };
    });
  }

  async voidPayment(userId: string, paymentId: string, dto: VoidPaymentDto) {
    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1::bigint)', [
        hashUserLock(userId),
      ]);

      const paymentRepo = manager.getRepository(Payment);
      const existing = await paymentRepo.findOne({
        where: { id: paymentId, recorded_by: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!existing) throw new PaymentNotFoundException();
      if (existing.status === PaymentStatus.VOID) {
        throw new PaymentAlreadyVoidException();
      }
      if (existing.row_version !== dto.row_version) {
        throw new PaymentVersionConflictException();
      }

      const student = await this.studentsService.assertStudentOwned(
        userId,
        existing.student_id,
      );

      const currentAllocations = await manager
        .getRepository(PaymentAllocation)
        .findBy({ payment_id: paymentId });

      const beforeData = {
        status: existing.status,
        amount: existing.amount,
        allocations: currentAllocations.map((a) => ({
          statement_id: a.statement_id,
          amount: Number(a.amount),
        })),
      };

      existing.status = PaymentStatus.VOID;
      const saved = await paymentRepo.save(existing);

      await manager.getRepository(PaymentHistory).save(
        manager.getRepository(PaymentHistory).create({
          payment_id: paymentId,
          actor_id: userId,
          change_type: PaymentChangeType.VOID,
          before_data: beforeData,
          after_data: { status: PaymentStatus.VOID, amount: saved.amount },
          reason: dto.reason,
        }),
      );

      await this.auditService.record(
        {
          actor_id: userId,
          module: AuditModuleName.PAYMENTS,
          action: AuditAction.VOID,
          entity_type: 'payment',
          entity_id: saved.id,
          summary: `Hủy thanh toán ${Number(saved.amount).toLocaleString('vi-VN')} đ của ${student.full_name}`,
          before_data: beforeData,
          after_data: {
            status: PaymentStatus.VOID,
            reason: dto.reason,
          },
        },
        manager,
      );

      return { ...saved, student_name: student.full_name };
    });
  }
}

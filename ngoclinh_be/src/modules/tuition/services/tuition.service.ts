import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'crypto';
import { DataSource, EntityManager, In } from 'typeorm';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { PaymentsService } from '../../payments/services/payments.service';
import { LessonStatus } from '../../schedule/constants/schedule.constant';
import { Lesson } from '../../schedule/entities/lesson.entity';
import { ScheduleService } from '../../schedule/services/schedule.service';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import { SettingsService } from '../../settings/services/settings.service';
import { StudentsService } from '../../students/services/students.service';
import { UsersService } from '../../users/services/users.service';
import {
  TuitionAdjustmentKind,
  TuitionAdjustmentStatus,
  TuitionStatementItemKind,
  TuitionStatementStatus,
} from '../constants/tuition.constant';
import {
  BillingPeriodQueryDto,
  CreateAdjustmentDto,
  CreateCorrectionDto,
  ExportTuitionDto,
  FinalizeTuitionDto,
  PreviewAdjustmentDto,
  PreviewCorrectionDto,
  TuitionAdjustmentsQueryDto,
  TuitionStatementsQueryDto,
  TuitionSummaryQueryDto,
  UpdateAdjustmentDto,
  VoidAdjustmentDto,
} from '../dto/request/tuition.dto';
import { BillingPeriod } from '../entities/billing-period.entity';
import { TuitionAdjustment } from '../entities/tuition-adjustment.entity';
import { TuitionStatementItem } from '../entities/tuition-statement-item.entity';
import { TuitionStatementVersion } from '../entities/tuition-statement-version.entity';
import { TuitionStatement } from '../entities/tuition-statement.entity';
import {
  BillingPeriodNotFoundException,
  TuitionAdjustmentNotFoundException,
  TuitionAlreadyFinalizedException,
  TuitionNegativeTotalException,
  TuitionPendingLessonsException,
  TuitionPreviewStaleException,
  TuitionStatementNotFoundException,
  TuitionVersionConflictException,
} from '../exceptions/tuition.exception';

function hashLockKey(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) {
    h = (h * 31 + key.charCodeAt(i)) | 0;
  }
  return String(Math.abs(h) + 2_000_000_000);
}

function todayYmd(): string {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: DEFAULT_TIMEZONE,
  });
}

function periodRangeUtc(period: BillingPeriod): { start: Date; end: Date } {
  return {
    start: new Date(`${period.period_start}T00:00:00+07:00`),
    end: new Date(`${period.period_end}T00:00:00+07:00`),
  };
}

function computeLessonCharge(lesson: Lesson): number {
  if (lesson.status === LessonStatus.TAUGHT) {
    return Number(lesson.charge_amount ?? lesson.applied_fee ?? 0);
  }
  return 0;
}

@Injectable()
export class TuitionService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly settingsService: SettingsService,
    private readonly studentsService: StudentsService,
    private readonly scheduleService: ScheduleService,
    private readonly usersService: UsersService,
    @Inject(forwardRef(() => PaymentsService))
    private readonly paymentsService: PaymentsService,
  ) {}

  private async ensureDefaultPeriods(userId: string): Promise<void> {
    const billing = await this.settingsService.getBilling(userId);
    const nowYmd = todayYmd();
    const [curYear, curMonth] = nowYmd.split('-').map(Number);
    const repo = this.dataSource.getRepository(BillingPeriod);

    for (let offset = -3; offset <= 2; offset += 1) {
      const startDate = new Date(Date.UTC(curYear, curMonth - 1 + offset, 1));
      const endDate = new Date(Date.UTC(curYear, curMonth + offset, 1));
      const periodStart = startDate.toISOString().slice(0, 10);
      const periodEnd = endDate.toISOString().slice(0, 10);
      const label = periodStart.slice(0, 7);

      const exists = await repo.findOneBy({
        user_id: userId,
        period_start: periodStart,
      });
      if (!exists) {
        await repo
          .createQueryBuilder()
          .insert()
          .into(BillingPeriod)
          .values({
            user_id: userId,
            billing_setting_id: billing.setting.id,
            period_start: periodStart,
            period_end: periodEnd,
            label,
          })
          .orIgnore()
          .execute();
      }
    }
  }

  async listBillingPeriods(userId: string, query: BillingPeriodQueryDto) {
    await this.ensureDefaultPeriods(userId);
    const qb = this.dataSource
      .getRepository(BillingPeriod)
      .createQueryBuilder('p')
      .where('p.user_id = :userId', { userId });

    if (query.from) {
      qb.andWhere('p.period_end > :from', { from: query.from });
    }
    if (query.to) {
      qb.andWhere('p.period_start <= :to', { to: query.to });
    }

    return qb.orderBy('p.period_start', 'DESC').getMany();
  }

  private async getOwnedPeriod(
    userId: string,
    periodId: string,
    manager?: EntityManager,
  ): Promise<BillingPeriod> {
    const repo = (manager ?? this.dataSource.manager).getRepository(
      BillingPeriod,
    );
    const period = await repo.findOneBy({ id: periodId, user_id: userId });
    if (!period) throw new BillingPeriodNotFoundException();
    return period;
  }

  private async getActiveAdjustments(
    statementId: string,
    manager?: EntityManager,
  ): Promise<TuitionAdjustment[]> {
    const all = await (manager ?? this.dataSource.manager)
      .getRepository(TuitionAdjustment)
      .find({
        where: { statement_id: statementId },
        order: { created_at: 'ASC', version_no: 'DESC' },
      });

    const latestByKey = new Map<string, TuitionAdjustment>();
    for (const row of all) {
      const existing = latestByKey.get(row.adjustment_key);
      if (!existing || row.version_no > existing.version_no) {
        latestByKey.set(row.adjustment_key, row);
      }
    }

    return Array.from(latestByKey.values()).filter(
      (a) => a.status === TuitionAdjustmentStatus.ACTIVE,
    );
  }

  private sumAdjustments(adjustments: TuitionAdjustment[]): number {
    return adjustments.reduce((acc, item) => {
      const val = Number(item.amount);
      return item.kind === TuitionAdjustmentKind.ADD ? acc + val : acc - val;
    }, 0);
  }

  private buildPreviewToken(
    period: BillingPeriod,
    statement: TuitionStatement | null,
    lessons: Lesson[],
    adjustments: TuitionAdjustment[],
  ): string {
    const payload = {
      period_id: period.id,
      statement_id: statement?.id ?? null,
      row_version: statement?.row_version ?? 0,
      lessons: lessons.map((l) => ({
        id: l.id,
        status: l.status,
        charge: computeLessonCharge(l),
        row_version: l.row_version,
      })),
      adjustments: adjustments.map((a) => ({
        id: a.id,
        key: a.adjustment_key,
        ver: a.version_no,
        kind: a.kind,
        amount: a.amount,
      })),
    };
    return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  async getTuitionSummary(userId: string, query: TuitionSummaryQueryDto) {
    const period = await this.getOwnedPeriod(userId, query.period_id);
    const { start, end } = periodRangeUtc(period);

    const students = query.student_id
      ? [await this.studentsService.assertStudentOwned(userId, query.student_id)]
      : await this.studentsService.listBasicForUser(userId);

    if (!students.length) {
      return PaginatedResponse.of([], 0, query.page, query.page_size);
    }

    const lessons = await this.scheduleService.findLessonsInRange(
      userId,
      start,
      end,
      query.student_id,
    );

    const statements = await this.dataSource
      .getRepository(TuitionStatement)
      .find({
        where: {
          period_id: period.id,
          student_id: In(students.map((s) => s.id)),
        },
      });
    const statementMap = new Map(statements.map((s) => [s.student_id, s]));

    const finalizedIds = statements
      .filter((s) => s.status === TuitionStatementStatus.FINALIZED)
      .map((s) => s.id);
    const versionMap = new Map<string, TuitionStatementVersion>();
    if (finalizedIds.length > 0) {
      const versions = await this.dataSource
        .getRepository(TuitionStatementVersion)
        .find({
          where: { statement_id: In(finalizedIds) },
          order: { version_no: 'DESC' },
        });
      for (const v of versions) {
        if (!versionMap.has(v.statement_id)) {
          versionMap.set(v.statement_id, v);
        }
      }
    }

    const rows = [];
    for (const student of students) {
      const studentLessons = lessons.filter((l) => l.student_id === student.id);
      const statement = statementMap.get(student.id) ?? null;
      const status: 'NONE' | 'DRAFT' | 'FINALIZED' = statement
        ? statement.status
        : 'NONE';

      if (query.status && status !== query.status) continue;

      const taughtCount = studentLessons.filter(
        (l) => l.status === LessonStatus.TAUGHT,
      ).length;
      const absentCount = studentLessons.filter(
        (l) => l.status === LessonStatus.ABSENT,
      ).length;
      const pendingCount = studentLessons.filter(
        (l) => l.status === LessonStatus.PENDING,
      ).length;

      let lessonTotal = studentLessons.reduce(
        (sum, l) => sum + computeLessonCharge(l),
        0,
      );
      let adjustmentTotal = 0;
      let totalDue = lessonTotal;

      if (statement?.status === TuitionStatementStatus.FINALIZED) {
        const latestVersion = versionMap.get(statement.id);
        if (latestVersion) {
          lessonTotal = Number(latestVersion.lesson_total);
          adjustmentTotal = Number(latestVersion.adjustment_total);
          totalDue = Number(latestVersion.total_due);
        }
      } else if (statement) {
        const adjustments = await this.getActiveAdjustments(statement.id);
        adjustmentTotal = this.sumAdjustments(adjustments);
        totalDue = Math.max(0, lessonTotal + adjustmentTotal);
      }

      if (
        !statement &&
        studentLessons.length === 0 &&
        !query.student_id &&
        !query.status
      ) {
        // Still include active students? Keep all owned students so tutor can review everyone
      }

      rows.push({
        student_id: student.id,
        student_name: student.full_name,
        period_id: period.id,
        period_label: period.label,
        statement_id: statement?.id ?? null,
        status,
        due_date: statement?.due_date ?? null,
        closed_at: statement?.closed_at ?? null,
        taught_count: taughtCount,
        absent_count: absentCount,
        pending_count: pendingCount,
        lesson_total: lessonTotal,
        adjustment_total: adjustmentTotal,
        total_due: totalDue,
        has_warning: pendingCount > 0,
      });
    }

    const total = rows.length;
    const paged = rows.slice(query.skip, query.skip + query.page_size);
    return PaginatedResponse.of(paged, total, query.page, query.page_size);
  }

  async getStudentPeriodDetail(
    userId: string,
    studentId: string,
    periodId: string,
  ) {
    const student = await this.studentsService.assertStudentOwned(
      userId,
      studentId,
    );
    const period = await this.getOwnedPeriod(userId, periodId);
    const { start, end } = periodRangeUtc(period);

    const statement = await this.dataSource
      .getRepository(TuitionStatement)
      .findOneBy({ student_id: studentId, period_id: periodId });

    if (statement?.status === TuitionStatementStatus.FINALIZED) {
      const latestVersion = await this.dataSource
        .getRepository(TuitionStatementVersion)
        .findOne({
          where: { statement_id: statement.id },
          order: { version_no: 'DESC' },
        });
      const items = latestVersion
        ? await this.dataSource.getRepository(TuitionStatementItem).find({
            where: { statement_version_id: latestVersion.id },
            order: { line_no: 'ASC' },
          })
        : [];
      const adjustments = await this.getActiveAdjustments(statement.id);

      return {
        student: { id: student.id, full_name: student.full_name },
        period,
        statement,
        latest_version: latestVersion,
        snapshot_items: items,
        lessons: [],
        adjustments,
        lesson_total: Number(latestVersion?.lesson_total ?? 0),
        adjustment_total: Number(latestVersion?.adjustment_total ?? 0),
        total_due: Number(latestVersion?.total_due ?? 0),
        pending_count: 0,
        warnings: [] as string[],
      };
    }

    const lessons = await this.scheduleService.findLessonsInRange(
      userId,
      start,
      end,
      studentId,
    );
    const adjustments = statement
      ? await this.getActiveAdjustments(statement.id)
      : [];

    const lessonTotal = lessons.reduce(
      (sum, l) => sum + computeLessonCharge(l),
      0,
    );
    const adjustmentTotal = this.sumAdjustments(adjustments);
    const totalDue = lessonTotal + adjustmentTotal;
    const pendingCount = lessons.filter(
      (l) => l.status === LessonStatus.PENDING,
    ).length;

    const warnings: string[] = [];
    if (pendingCount > 0) {
      warnings.push(
        `Còn ${pendingCount} buổi học ở trạng thái Chờ dạy chưa xác nhận trong kỳ.`,
      );
    }
    if (totalDue < 0) {
      warnings.push('Tổng học phí sau điều chỉnh đang nhỏ hơn 0.');
    }

    return {
      student: { id: student.id, full_name: student.full_name },
      period,
      statement,
      latest_version: null,
      snapshot_items: [],
      lessons: lessons.map((l) => ({
        ...l,
        computed_charge: computeLessonCharge(l),
      })),
      adjustments,
      lesson_total: lessonTotal,
      adjustment_total: adjustmentTotal,
      total_due: totalDue,
      pending_count: pendingCount,
      warnings,
    };
  }

  async ensureDraftStatement(
    userId: string,
    studentId: string,
    periodId: string,
  ) {
    await this.studentsService.assertStudentOwned(userId, studentId);
    await this.getOwnedPeriod(userId, periodId);

    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1::bigint)', [
        hashLockKey(`${studentId}:${periodId}`),
      ]);
      const repo = manager.getRepository(TuitionStatement);
      const existing = await repo.findOneBy({
        student_id: studentId,
        period_id: periodId,
      });
      if (existing) {
        return existing;
      }
      return repo.save(
        repo.create({
          student_id: studentId,
          period_id: periodId,
          status: TuitionStatementStatus.DRAFT,
        }),
      );
    });
  }

  private async getLockedOwnedDraftStatement(
    userId: string,
    statementId: string,
    expectedRowVersion: number,
    manager: EntityManager,
  ): Promise<{ statement: TuitionStatement; period: BillingPeriod }> {
    const stmt = await manager.getRepository(TuitionStatement).findOne({
      where: { id: statementId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!stmt) throw new TuitionStatementNotFoundException();
    await this.studentsService.assertStudentOwned(userId, stmt.student_id);
    const period = await this.getOwnedPeriod(userId, stmt.period_id, manager);

    if (stmt.status === TuitionStatementStatus.FINALIZED) {
      throw new TuitionAlreadyFinalizedException();
    }
    if (stmt.row_version !== expectedRowVersion) {
      throw new TuitionVersionConflictException();
    }
    return { statement: stmt, period };
  }

  async listAdjustments(
    userId: string,
    statementId: string,
    query: TuitionAdjustmentsQueryDto,
  ) {
    const stmt = await this.dataSource
      .getRepository(TuitionStatement)
      .findOneBy({ id: statementId });
    if (!stmt) throw new TuitionStatementNotFoundException();
    await this.studentsService.assertStudentOwned(userId, stmt.student_id);

    if (query.include_history) {
      const [items, total] = await this.dataSource
        .getRepository(TuitionAdjustment)
        .findAndCount({
          where: { statement_id: statementId },
          order: { created_at: 'DESC', version_no: 'DESC' },
          skip: query.skip,
          take: query.page_size,
        });
      return PaginatedResponse.of(items, total, query.page, query.page_size);
    }

    const active = await this.getActiveAdjustments(statementId);
    return PaginatedResponse.of(
      active.slice(query.skip, query.skip + query.page_size),
      active.length,
      query.page,
      query.page_size,
    );
  }

  async previewAdjustment(
    userId: string,
    statementId: string,
    dto: PreviewAdjustmentDto,
  ) {
    const stmt = await this.dataSource
      .getRepository(TuitionStatement)
      .findOneBy({ id: statementId });
    if (!stmt) throw new TuitionStatementNotFoundException();
    await this.studentsService.assertStudentOwned(userId, stmt.student_id);
    const period = await this.getOwnedPeriod(userId, stmt.period_id);
    const { start, end } = periodRangeUtc(period);

    const lessons = await this.scheduleService.findLessonsInRange(
      userId,
      start,
      end,
      stmt.student_id,
    );
    const lessonTotal = lessons.reduce(
      (sum, l) => sum + computeLessonCharge(l),
      0,
    );
    const active = await this.getActiveAdjustments(statementId);
    const beforeAdj = this.sumAdjustments(active);
    const beforeTotal = lessonTotal + beforeAdj;

    let simulated = [...active];
    if (dto.operation === 'CREATE') {
      simulated.push({
        kind: dto.kind ?? TuitionAdjustmentKind.ADD,
        amount: String(dto.amount ?? 0),
      } as TuitionAdjustment);
    } else if (dto.operation === 'UPDATE' && dto.adjustment_key) {
      simulated = simulated.map((a) =>
        a.adjustment_key === dto.adjustment_key
          ? ({
              ...a,
              kind: dto.kind ?? a.kind,
              amount: String(dto.amount ?? a.amount),
            } as TuitionAdjustment)
          : a,
      );
    } else if (dto.operation === 'VOID' && dto.adjustment_key) {
      simulated = simulated.filter(
        (a) => a.adjustment_key !== dto.adjustment_key,
      );
    }

    const afterAdj = this.sumAdjustments(simulated);
    return {
      before_total: beforeTotal,
      after_total: lessonTotal + afterAdj,
      before_adjustment_total: beforeAdj,
      after_adjustment_total: afterAdj,
    };
  }

  private async assertDraftNonNegativeTotal(
    userId: string,
    statement: TuitionStatement,
    period: BillingPeriod,
    manager: EntityManager,
  ): Promise<void> {
    const { start, end } = periodRangeUtc(period);
    const lessons = await this.scheduleService.findLessonsInRange(
      userId,
      start,
      end,
      statement.student_id,
    );
    const lessonTotal = lessons.reduce(
      (sum, l) => sum + computeLessonCharge(l),
      0,
    );
    const active = await this.getActiveAdjustments(statement.id, manager);
    const adjTotal = this.sumAdjustments(active);
    if (lessonTotal + adjTotal < 0) {
      throw new TuitionNegativeTotalException();
    }
  }

  async createAdjustment(
    userId: string,
    statementId: string,
    dto: CreateAdjustmentDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const { statement, period } = await this.getLockedOwnedDraftStatement(
        userId,
        statementId,
        dto.row_version,
        manager,
      );

      const adjRepo = manager.getRepository(TuitionAdjustment);
      const created = await adjRepo.save(
        adjRepo.create({
          statement_id: statement.id,
          adjustment_key: randomUUID(),
          version_no: 1,
          kind: dto.kind,
          amount: String(dto.amount),
          reason: dto.reason,
          status: TuitionAdjustmentStatus.ACTIVE,
          created_by: userId,
        }),
      );

      await this.assertDraftNonNegativeTotal(userId, statement, period, manager);
      await manager.getRepository(TuitionStatement).save(statement);
      return created;
    });
  }

  async updateAdjustment(
    userId: string,
    statementId: string,
    adjustmentKey: string,
    dto: UpdateAdjustmentDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const { statement, period } = await this.getLockedOwnedDraftStatement(
        userId,
        statementId,
        dto.row_version,
        manager,
      );

      const adjRepo = manager.getRepository(TuitionAdjustment);
      const latest = await adjRepo.findOne({
        where: { statement_id: statement.id, adjustment_key: adjustmentKey },
        order: { version_no: 'DESC' },
      });
      if (!latest || latest.status === TuitionAdjustmentStatus.VOID) {
        throw new TuitionAdjustmentNotFoundException();
      }

      const saved = await adjRepo.save(
        adjRepo.create({
          statement_id: statement.id,
          adjustment_key: adjustmentKey,
          version_no: latest.version_no + 1,
          kind: dto.kind,
          amount: String(dto.amount),
          reason: dto.reason,
          status: TuitionAdjustmentStatus.ACTIVE,
          created_by: userId,
        }),
      );

      await this.assertDraftNonNegativeTotal(userId, statement, period, manager);
      await manager.getRepository(TuitionStatement).save(statement);
      return saved;
    });
  }

  async voidAdjustment(
    userId: string,
    statementId: string,
    adjustmentKey: string,
    dto: VoidAdjustmentDto,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const { statement, period } = await this.getLockedOwnedDraftStatement(
        userId,
        statementId,
        dto.row_version,
        manager,
      );

      const adjRepo = manager.getRepository(TuitionAdjustment);
      const latest = await adjRepo.findOne({
        where: { statement_id: statement.id, adjustment_key: adjustmentKey },
        order: { version_no: 'DESC' },
      });
      if (!latest || latest.status === TuitionAdjustmentStatus.VOID) {
        throw new TuitionAdjustmentNotFoundException();
      }

      const saved = await adjRepo.save(
        adjRepo.create({
          statement_id: statement.id,
          adjustment_key: adjustmentKey,
          version_no: latest.version_no + 1,
          kind: latest.kind,
          amount: latest.amount,
          reason: dto.reason,
          status: TuitionAdjustmentStatus.VOID,
          created_by: userId,
        }),
      );

      await this.assertDraftNonNegativeTotal(userId, statement, period, manager);
      await manager.getRepository(TuitionStatement).save(statement);
      return saved;
    });
  }

  async previewTuition(
    userId: string,
    studentId: string,
    periodId: string,
  ) {
    const student = await this.studentsService.assertStudentOwned(
      userId,
      studentId,
    );
    const period = await this.getOwnedPeriod(userId, periodId);
    const template = await this.settingsService.getTuitionTemplate(userId);
    const { start, end } = periodRangeUtc(period);

    const statement = await this.dataSource
      .getRepository(TuitionStatement)
      .findOneBy({ student_id: studentId, period_id: periodId });

    const lessons = await this.scheduleService.findLessonsInRange(
      userId,
      start,
      end,
      studentId,
    );
    const adjustments = statement
      ? await this.getActiveAdjustments(statement.id)
      : [];

    const lessonTotal = lessons.reduce(
      (sum, l) => sum + computeLessonCharge(l),
      0,
    );
    const adjustmentTotal = this.sumAdjustments(adjustments);
    const totalDue = lessonTotal + adjustmentTotal;
    const pendingCount = lessons.filter(
      (l) => l.status === LessonStatus.PENDING,
    ).length;

    const warnings: string[] = [];
    if (pendingCount > 0) {
      warnings.push(
        `Còn ${pendingCount} buổi học Chờ dạy chưa xác nhận; vui lòng xác nhận hoặc hủy trước khi chốt.`,
      );
    }
    if (totalDue < 0) {
      warnings.push('Tổng học phí sau điều chỉnh nhỏ hơn 0.');
    }

    const previewToken = this.buildPreviewToken(
      period,
      statement,
      lessons,
      adjustments,
    );

    return {
      student_name: student.full_name,
      period,
      statement,
      template: {
        id: template.id,
        title: template.title,
        teacher_display_name: template.teacher_display_name,
        payment_instructions: template.payment_instructions,
        display_options: template.display_options,
      },
      lessons: lessons.map((l) => ({
        ...l,
        computed_charge: computeLessonCharge(l),
      })),
      adjustments,
      lesson_total: lessonTotal,
      adjustment_total: adjustmentTotal,
      total_due: totalDue,
      pending_count: pendingCount,
      warnings,
      preview_token: previewToken,
    };
  }

  async finalizeTuition(
    userId: string,
    studentId: string,
    periodId: string,
    dto: FinalizeTuitionDto,
  ) {
    const student = await this.studentsService.assertStudentOwned(
      userId,
      studentId,
    );
    const profile = await this.usersService.profile(userId);
    const billing = await this.settingsService.getBilling(userId);
    const template = await this.settingsService.getTuitionTemplate(userId);

    return this.dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1::bigint)', [
        hashLockKey(`${studentId}:${periodId}`),
      ]);

      const period = await this.getOwnedPeriod(userId, periodId, manager);
      const { start, end } = periodRangeUtc(period);
      const stmtRepo = manager.getRepository(TuitionStatement);

      let statement = await stmtRepo.findOne({
        where: { student_id: studentId, period_id: periodId },
        lock: { mode: 'pessimistic_write' },
      });

      if (statement?.status === TuitionStatementStatus.FINALIZED) {
        throw new TuitionAlreadyFinalizedException();
      }

      const lessons = await this.scheduleService.findLessonsInRange(
        userId,
        start,
        end,
        studentId,
      );
      const adjustments = statement
        ? await this.getActiveAdjustments(statement.id, manager)
        : [];

      const expectedToken = this.buildPreviewToken(
        period,
        statement,
        lessons,
        adjustments,
      );
      if (expectedToken !== dto.preview_token) {
        throw new TuitionPreviewStaleException();
      }

      if (lessons.some((l) => l.status === LessonStatus.PENDING)) {
        throw new TuitionPendingLessonsException();
      }

      const lessonTotal = lessons.reduce(
        (sum, l) => sum + computeLessonCharge(l),
        0,
      );
      const adjustmentTotal = this.sumAdjustments(adjustments);
      const totalDue = lessonTotal + adjustmentTotal;
      if (totalDue < 0) {
        throw new TuitionNegativeTotalException();
      }

      const closeYmd = todayYmd();
      const { dueDate } = this.settingsService.computeDueDateForClose(
        closeYmd,
        billing.setting.due_rule,
        billing.setting.due_value,
      );

      if (!statement) {
        statement = stmtRepo.create({
          student_id: studentId,
          period_id: periodId,
          status: TuitionStatementStatus.FINALIZED,
          closed_at: new Date(),
          due_date: dueDate,
        });
      } else {
        statement.status = TuitionStatementStatus.FINALIZED;
        statement.closed_at = new Date();
        statement.due_date = dueDate;
      }

      const savedStatement = await stmtRepo.save(statement);

      const versionRepo = manager.getRepository(TuitionStatementVersion);
      const savedVersion = await versionRepo.save(
        versionRepo.create({
          statement_id: savedStatement.id,
          version_no: 1,
          template_id: template.id,
          student_name_snapshot: student.full_name,
          teacher_name_snapshot:
            template.teacher_display_name || profile.full_name,
          presentation_snapshot: {
            title: template.title,
            teacher_display_name: template.teacher_display_name,
            payment_instructions: template.payment_instructions,
            display_options: template.display_options,
          },
          lesson_total: String(lessonTotal),
          adjustment_total: String(adjustmentTotal),
          total_due: String(totalDue),
          reason: null,
          closed_by: userId,
        }),
      );

      const itemRepo = manager.getRepository(TuitionStatementItem);
      let lineNo = 1;

      for (const lesson of lessons) {
        const charge = computeLessonCharge(lesson);
        await itemRepo.save(
          itemRepo.create({
            statement_version_id: savedVersion.id,
            line_no: lineNo,
            kind: TuitionStatementItemKind.LESSON,
            lesson_id: lesson.id,
            adjustment_id: null,
            description:
              lesson.notes || `Buổi học (${lesson.status})`,
            lesson_start_snapshot: lesson.start_at,
            lesson_end_snapshot: lesson.end_at,
            lesson_status_snapshot: lesson.status,
            applied_fee_snapshot: lesson.applied_fee,
            amount: String(charge),
          }),
        );
        lineNo += 1;
      }

      for (const adj of adjustments) {
        const signed =
          adj.kind === TuitionAdjustmentKind.ADD
            ? Number(adj.amount)
            : -Number(adj.amount);
        await itemRepo.save(
          itemRepo.create({
            statement_version_id: savedVersion.id,
            line_no: lineNo,
            kind: TuitionStatementItemKind.ADJUSTMENT,
            lesson_id: null,
            adjustment_id: adj.id,
            description: adj.reason,
            lesson_start_snapshot: null,
            lesson_end_snapshot: null,
            lesson_status_snapshot: null,
            applied_fee_snapshot: null,
            amount: String(signed),
          }),
        );
        lineNo += 1;
      }

      return {
        statement_id: savedStatement.id,
        version_no: savedVersion.version_no,
        total_due: savedVersion.total_due,
        due_date: savedStatement.due_date,
        status: savedStatement.status,
      };
    });
  }

  async listStatements(userId: string, query: TuitionStatementsQueryDto) {
    const students = query.student_id
      ? [await this.studentsService.assertStudentOwned(userId, query.student_id)]
      : await this.studentsService.listBasicForUser(userId);

    if (!students.length) {
      return PaginatedResponse.of([], 0, query.page, query.page_size);
    }

    const qb = this.dataSource
      .getRepository(TuitionStatement)
      .createQueryBuilder('s')
      .innerJoin(BillingPeriod, 'p', 'p.id = s.period_id')
      .where('p.user_id = :userId', { userId })
      .andWhere('s.student_id IN (:...studentIds)', {
        studentIds: students.map((st) => st.id),
      });

    if (query.period_id) {
      qb.andWhere('s.period_id = :periodId', { periodId: query.period_id });
    }
    if (query.status) {
      qb.andWhere('s.status = :status', { status: query.status });
    }

    const total = await qb.getCount();
    const items = await qb
      .orderBy('p.period_start', 'DESC')
      .addOrderBy('s.created_at', 'DESC')
      .offset(query.skip)
      .limit(query.page_size)
      .getMany();

    const periods = await this.dataSource
      .getRepository(BillingPeriod)
      .findBy({ user_id: userId });
    const periodMap = new Map(periods.map((p) => [p.id, p]));
    const studentMap = new Map(students.map((st) => [st.id, st.full_name]));

    const versions = items.length
      ? await this.dataSource.getRepository(TuitionStatementVersion).find({
          where: { statement_id: In(items.map((i) => i.id)) },
          order: { version_no: 'DESC' },
        })
      : [];
    const latestVersionMap = new Map<string, TuitionStatementVersion>();
    for (const v of versions) {
      if (!latestVersionMap.has(v.statement_id)) {
        latestVersionMap.set(v.statement_id, v);
      }
    }

    return PaginatedResponse.of(
      items.map((stmt) => {
        const latest = latestVersionMap.get(stmt.id);
        const period = periodMap.get(stmt.period_id);
        return {
          ...stmt,
          student_name: studentMap.get(stmt.student_id) ?? 'Học sinh',
          period_label: period?.label ?? '',
          total_due: latest ? Number(latest.total_due) : null,
          version_no: latest?.version_no ?? null,
        };
      }),
      total,
      query.page,
      query.page_size,
    );
  }

  async listStatementVersions(userId: string, statementId: string) {
    const stmt = await this.dataSource
      .getRepository(TuitionStatement)
      .findOneBy({ id: statementId });
    if (!stmt) throw new TuitionStatementNotFoundException();
    await this.studentsService.assertStudentOwned(userId, stmt.student_id);

    return this.dataSource.getRepository(TuitionStatementVersion).find({
      where: { statement_id: statementId },
      order: { version_no: 'DESC' },
    });
  }

  async getStatementVersion(
    userId: string,
    statementId: string,
    versionNo: number,
  ) {
    const stmt = await this.dataSource
      .getRepository(TuitionStatement)
      .findOneBy({ id: statementId });
    if (!stmt) throw new TuitionStatementNotFoundException();
    await this.studentsService.assertStudentOwned(userId, stmt.student_id);

    const version = await this.dataSource
      .getRepository(TuitionStatementVersion)
      .findOneBy({ statement_id: statementId, version_no: versionNo });
    if (!version) throw new TuitionStatementNotFoundException();

    const items = await this.dataSource
      .getRepository(TuitionStatementItem)
      .find({
        where: { statement_version_id: version.id },
        order: { line_no: 'ASC' },
      });

    return { version, items };
  }

  async findFinalizedStatementsForUser(
    userId: string,
    filters?: {
      student_id?: string;
      period_id?: string;
      statement_id?: string;
    },
  ) {
    const students = filters?.student_id
      ? [await this.studentsService.assertStudentOwned(userId, filters.student_id)]
      : await this.studentsService.listBasicForUser(userId);

    if (!students.length) return [];

    const qb = this.dataSource
      .getRepository(TuitionStatement)
      .createQueryBuilder('s')
      .innerJoin(BillingPeriod, 'p', 'p.id = s.period_id')
      .where('p.user_id = :userId', { userId })
      .andWhere('s.status = :status', {
        status: TuitionStatementStatus.FINALIZED,
      })
      .andWhere('s.student_id IN (:...studentIds)', {
        studentIds: students.map((st) => st.id),
      });

    if (filters?.period_id) {
      qb.andWhere('s.period_id = :periodId', { periodId: filters.period_id });
    }
    if (filters?.statement_id) {
      qb.andWhere('s.id = :statementId', { statementId: filters.statement_id });
    }

    const statements = await qb
      .orderBy('p.period_start', 'DESC')
      .addOrderBy('s.created_at', 'DESC')
      .getMany();

    if (!statements.length) return [];

    const periods = await this.dataSource
      .getRepository(BillingPeriod)
      .findBy({ user_id: userId });
    const periodMap = new Map(periods.map((p) => [p.id, p]));
    const studentMap = new Map(students.map((st) => [st.id, st.full_name]));

    const versions = await this.dataSource
      .getRepository(TuitionStatementVersion)
      .find({
        where: { statement_id: In(statements.map((s) => s.id)) },
        order: { version_no: 'DESC' },
      });
    const latestVersionMap = new Map<string, TuitionStatementVersion>();
    for (const v of versions) {
      if (!latestVersionMap.has(v.statement_id)) {
        latestVersionMap.set(v.statement_id, v);
      }
    }

    return statements.map((stmt) => {
      const period = periodMap.get(stmt.period_id);
      const latest = latestVersionMap.get(stmt.id);
      return {
        id: stmt.id,
        student_id: stmt.student_id,
        student_name: studentMap.get(stmt.student_id) ?? 'Học sinh',
        period_id: stmt.period_id,
        period_label: period?.label ?? '',
        period_start: period?.period_start ?? '',
        period_end: period?.period_end ?? '',
        due_date: stmt.due_date,
        closed_at: stmt.closed_at,
        total_due: Number(latest?.total_due ?? 0),
        version_no: latest?.version_no ?? 1,
      };
    });
  }

  async isDateInClosedPeriod(
    userId: string,
    studentId: string,
    dateYmd: string,
  ): Promise<boolean> {
    const count = await this.dataSource
      .getRepository(TuitionStatement)
      .createQueryBuilder('s')
      .innerJoin(BillingPeriod, 'p', 'p.id = s.period_id')
      .where('p.user_id = :userId', { userId })
      .andWhere('s.student_id = :studentId', { studentId })
      .andWhere('s.status = :status', {
        status: TuitionStatementStatus.FINALIZED,
      })
      .andWhere('p.period_start <= :dateYmd AND p.period_end > :dateYmd', {
        dateYmd,
      })
      .getCount();

    return count > 0;
  }

  private buildCorrectionToken(
    statementId: string,
    versionNo: number,
    corrections: { description: string; amount: number }[],
    reason: string,
  ): string {
    return createHash('sha256')
      .update(JSON.stringify({ statementId, versionNo, corrections, reason }))
      .digest('hex');
  }

  async previewCorrection(
    userId: string,
    statementId: string,
    dto: PreviewCorrectionDto,
  ) {
    const stmt = await this.dataSource
      .getRepository(TuitionStatement)
      .findOneBy({ id: statementId });
    if (!stmt) throw new TuitionStatementNotFoundException();
    await this.studentsService.assertStudentOwned(userId, stmt.student_id);
    if (stmt.status !== TuitionStatementStatus.FINALIZED) {
      throw new TuitionAlreadyFinalizedException();
    }

    const latestVersion = await this.dataSource
      .getRepository(TuitionStatementVersion)
      .findOne({
        where: { statement_id: statementId },
        order: { version_no: 'DESC' },
      });
    if (!latestVersion || latestVersion.version_no !== dto.expected_version_no) {
      throw new TuitionVersionConflictException();
    }

    const debt = await this.paymentsService.getDebtDetail(userId, statementId);
    const delta = dto.corrections.reduce((s, c) => s + c.amount, 0);
    const beforeTotal = Number(latestVersion.total_due);
    const afterTotal = beforeTotal + delta;

    if (afterTotal < 0) {
      throw new TuitionNegativeTotalException();
    }
    if (afterTotal < debt.paid_amount) {
      throw new TuitionNegativeTotalException();
    }

    return {
      statement_id: statementId,
      expected_version_no: latestVersion.version_no,
      before_total: beforeTotal,
      after_total: afterTotal,
      delta,
      paid_amount: debt.paid_amount,
      after_balance: afterTotal - debt.paid_amount,
      preview_token: this.buildCorrectionToken(
        statementId,
        latestVersion.version_no,
        dto.corrections,
        dto.reason,
      ),
    };
  }

  async createCorrection(
    userId: string,
    statementId: string,
    dto: CreateCorrectionDto,
  ) {
    const debt = await this.paymentsService.getDebtDetail(userId, statementId);

    return this.dataSource.transaction(async (manager) => {
      const stmtRepo = manager.getRepository(TuitionStatement);
      const stmt = await stmtRepo.findOne({
        where: { id: statementId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!stmt) throw new TuitionStatementNotFoundException();
      await this.studentsService.assertStudentOwned(userId, stmt.student_id);
      if (stmt.status !== TuitionStatementStatus.FINALIZED) {
        throw new TuitionAlreadyFinalizedException();
      }

      const verRepo = manager.getRepository(TuitionStatementVersion);
      const latestVersion = await verRepo.findOne({
        where: { statement_id: statementId },
        order: { version_no: 'DESC' },
      });
      if (!latestVersion || latestVersion.version_no !== dto.expected_version_no) {
        throw new TuitionVersionConflictException();
      }

      const expectedToken = this.buildCorrectionToken(
        statementId,
        latestVersion.version_no,
        dto.corrections,
        dto.reason,
      );
      if (expectedToken !== dto.preview_token) {
        throw new TuitionPreviewStaleException();
      }

      const delta = dto.corrections.reduce((s, c) => s + c.amount, 0);
      const nextTotal = Number(latestVersion.total_due) + delta;
      if (nextTotal < 0 || nextTotal < debt.paid_amount) {
        throw new TuitionNegativeTotalException();
      }

      const nextAdjTotal = Number(latestVersion.adjustment_total) + delta;
      const newVersion = await verRepo.save(
        verRepo.create({
          statement_id: stmt.id,
          version_no: latestVersion.version_no + 1,
          template_id: latestVersion.template_id,
          student_name_snapshot: latestVersion.student_name_snapshot,
          teacher_name_snapshot: latestVersion.teacher_name_snapshot,
          presentation_snapshot: latestVersion.presentation_snapshot,
          lesson_total: latestVersion.lesson_total,
          adjustment_total: String(nextAdjTotal),
          total_due: String(nextTotal),
          reason: dto.reason,
          closed_by: userId,
        }),
      );

      const itemRepo = manager.getRepository(TuitionStatementItem);
      const prevItems = await itemRepo.find({
        where: { statement_version_id: latestVersion.id },
        order: { line_no: 'ASC' },
      });

      let lineNo = 1;
      for (const prev of prevItems) {
        await itemRepo.save(
          itemRepo.create({
            statement_version_id: newVersion.id,
            line_no: lineNo,
            kind: prev.kind,
            lesson_id: prev.lesson_id,
            adjustment_id: prev.adjustment_id,
            description: prev.description,
            lesson_start_snapshot: prev.lesson_start_snapshot,
            lesson_end_snapshot: prev.lesson_end_snapshot,
            lesson_status_snapshot: prev.lesson_status_snapshot,
            applied_fee_snapshot: prev.applied_fee_snapshot,
            amount: prev.amount,
          }),
        );
        lineNo += 1;
      }

      for (const c of dto.corrections) {
        await itemRepo.save(
          itemRepo.create({
            statement_version_id: newVersion.id,
            line_no: lineNo,
            kind: TuitionStatementItemKind.CORRECTION,
            lesson_id: null,
            adjustment_id: null,
            description: `${c.description} (${dto.reason})`,
            lesson_start_snapshot: null,
            lesson_end_snapshot: null,
            lesson_status_snapshot: null,
            applied_fee_snapshot: null,
            amount: String(c.amount),
          }),
        );
        lineNo += 1;
      }

      await stmtRepo.save(stmt);

      return {
        statement_id: stmt.id,
        version_no: newVersion.version_no,
        total_due: Number(newVersion.total_due),
        balance: Number(newVersion.total_due) - debt.paid_amount,
      };
    });
  }

  async exportTuition(
    userId: string,
    studentId: string,
    periodId: string,
    dto: ExportTuitionDto,
  ): Promise<{ buffer: Buffer; mimeType: string; filename: string }> {
    const preview = await this.previewTuition(userId, studentId, periodId);
    const detail = await this.getStudentPeriodDetail(userId, studentId, periodId);
    const isFinalized = detail.statement?.status === TuitionStatementStatus.FINALIZED;
    const format = dto.format ?? 'svg';

    const title = detail.latest_version?.presentation_snapshot?.title
      ? String(detail.latest_version.presentation_snapshot.title)
      : preview.template.title;
    const teacher = detail.latest_version?.teacher_name_snapshot
      ?? (preview.template.teacher_display_name || 'Gia sư');
    const studentName = detail.student.full_name;
    const periodLabel = detail.period.label;
    const totalDue = isFinalized ? detail.total_due : preview.total_due;
    const safeSlug = `${studentName}-${periodLabel}`
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-]+/g, '-')
      .toLowerCase();

    const rows: { col1: string; col2: string; col3: string }[] = isFinalized
      ? detail.snapshot_items.map((i) => ({
          col1: i.description.slice(0, 48),
          col2: i.kind === 'LESSON' ? (i.lesson_status_snapshot ?? 'Buổi') : i.kind,
          col3: `${Number(i.amount).toLocaleString('vi-VN')} đ`,
        }))
      : [
          ...preview.lessons.map((l) => ({
            col1: new Date(l.start_at).toLocaleDateString('vi-VN', {
              timeZone: DEFAULT_TIMEZONE,
            }),
            col2: l.status,
            col3: `${l.computed_charge.toLocaleString('vi-VN')} đ`,
          })),
          ...preview.adjustments.map((a) => ({
            col1: a.reason.slice(0, 48),
            col2: a.kind === 'DISCOUNT' ? 'Giảm' : 'Cộng',
            col3: `${a.kind === 'DISCOUNT' ? '-' : '+'}${Number(a.amount).toLocaleString('vi-VN')} đ`,
          })),
        ];

    const escXml = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    if (format === 'html') {
      const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${escXml(title)}</title></head><body style="font-family:Arial,sans-serif;padding:32px;color:#2d2540;background:#fff9f0"><div style="max-width:680px;margin:0 auto;background:#fff;border:2px solid #2d2540;padding:24px"><h2 style="margin:0 0 8px">${escXml(title)}</h2><p style="margin:0 0 16px;font-size:13px">Giáo viên: <b>${escXml(teacher)}</b> · Học sinh: <b>${escXml(studentName)}</b> · Kỳ: <b>${escXml(periodLabel)}</b></p><table width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:13px;border:1px solid #2d2540"><thead><tr style="background:#f9d959"><th align="left">Nội dung</th><th align="left">Trạng thái</th><th align="right">Thành tiền</th></tr></thead><tbody>${rows.map((r) => `<tr style="border-top:1px solid #ccc"><td>${escXml(r.col1)}</td><td>${escXml(r.col2)}</td><td align="right"><b>${escXml(r.col3)}</b></td></tr>`).join('')}</tbody></table><p style="text-align:right;font-size:20px;font-weight:800;color:#a52b69">Tổng cộng: ${totalDue.toLocaleString('vi-VN')} đ</p></div></body></html>`;
      return {
        buffer: Buffer.from(html, 'utf8'),
        mimeType: 'text/html; charset=utf-8',
        filename: `hoc-phi-${safeSlug}.html`,
      };
    }

    const rowHeight = 28;
    const height = Math.max(360, 220 + rows.length * rowHeight + 80);
    const svgRows = rows
      .map((r, i) => {
        const y = 215 + i * rowHeight;
        return `<text x="54" y="${y}" font-size="13" fill="#2d2540">${escXml(r.col1)}</text><text x="410" y="${y}" font-size="12" fill="#665c7a">${escXml(r.col2)}</text><text x="646" y="${y}" text-anchor="end" font-size="13" font-weight="700" fill="#2d2540">${escXml(r.col3)}</text><line x1="50" y1="${y + 8}" x2="650" y2="${y + 8}" stroke="#cbd5e1" stroke-dasharray="3 3" />`;
      })
      .join('');

    const totalY = 235 + rows.length * rowHeight;
    const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="700" height="${height}" viewBox="0 0 700 ${height}"><rect width="700" height="${height}" fill="#fff9f0"/><rect x="20" y="20" width="660" height="${height - 40}" fill="#ffffff" stroke="#2d2540" stroke-width="2.5"/><line x1="42" y1="20" x2="42" y2="${height - 20}" stroke="#e63950" stroke-opacity="0.45" stroke-width="2"/><rect x="20" y="20" width="660" height="66" fill="#f9d959" stroke="#2d2540" stroke-width="2.5"/><text x="350" y="48" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#2d2540">SỔ GIA SƯ · ${escXml(teacher)}</text><text x="350" y="74" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" font-weight="800" fill="#2d2540">${escXml(title)}</text><text x="54" y="118" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#2d2540">Học sinh: ${escXml(studentName)}</text><text x="646" y="118" text-anchor="end" font-family="Arial,sans-serif" font-size="13" fill="#665c7a">Kỳ ${escXml(periodLabel)} · ${isFinalized ? 'ĐÃ CHỐT' : 'DỰ KIẾN'}</text><line x1="50" y1="140" x2="650" y2="140" stroke="#2d2540" stroke-width="2"/><text x="54" y="164" font-family="Arial,sans-serif" font-size="12" font-weight="800" fill="#2d2540">NỘI DUNG</text><text x="410" y="164" font-family="Arial,sans-serif" font-size="12" font-weight="800" fill="#2d2540">TRẠNG THÁI</text><text x="646" y="164" text-anchor="end" font-family="Arial,sans-serif" font-size="12" font-weight="800" fill="#2d2540">THÀNH TIỀN</text><line x1="50" y1="176" x2="650" y2="176" stroke="#2d2540" stroke-width="1.5"/>${svgRows}<text x="646" y="${totalY}" text-anchor="end" font-family="Arial,sans-serif" font-size="20" font-weight="800" fill="#a52b69">Tổng học phí: ${totalDue.toLocaleString('vi-VN')} đ</text></svg>`;

    return {
      buffer: Buffer.from(svg, 'utf8'),
      mimeType: 'image/svg+xml; charset=utf-8',
      filename: `hoc-phi-${safeSlug}.svg`,
    };
  }
}

import { Injectable } from '@nestjs/common';
import { PaymentsService } from '../../payments/services/payments.service';
import { LessonStatus } from '../../schedule/constants/schedule.constant';
import { ScheduleService } from '../../schedule/services/schedule.service';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import { StudentStatus } from '../../students/constants/students.constant';
import { StudentsService } from '../../students/services/students.service';
import { TuitionService } from '../../tuition/services/tuition.service';

function currentYm(): string {
  return new Date()
    .toLocaleDateString('en-CA', { timeZone: DEFAULT_TIMEZONE })
    .slice(0, 7);
}

function monthRange(ym: string): { from: Date; to: Date } {
  const [y, m] = ym.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 1));
  return {
    from: new Date(`${start.toISOString().slice(0, 10)}T00:00:00+07:00`),
    to: new Date(`${end.toISOString().slice(0, 10)}T00:00:00+07:00`),
  };
}

@Injectable()
export class DashboardService {
  constructor(
    private readonly studentsService: StudentsService,
    private readonly scheduleService: ScheduleService,
    private readonly tuitionService: TuitionService,
    private readonly paymentsService: PaymentsService,
  ) {}

  async getTeachingOverview(userId: string, month?: string) {
    const ym = month || currentYm();
    const { from, to } = monthRange(ym);

    const students = await this.studentsService.listBasicForUser(userId);
    let activeStudents = 0;
    const today = new Date().toLocaleDateString('en-CA', {
      timeZone: DEFAULT_TIMEZONE,
    });
    for (const st of students) {
      const status = await this.studentsService.getStatusForDate(
        userId,
        st.id,
        today,
      );
      if (status === StudentStatus.ACTIVE) activeStudents += 1;
    }

    const lessons = await this.scheduleService.findLessonsInRange(
      userId,
      from,
      to,
    );
    const countsByStatus = {
      PENDING: 0,
      TAUGHT: 0,
      ABSENT: 0,
      CANCELLED: 0,
    };
    for (const l of lessons) {
      if (l.status in countsByStatus) {
        countsByStatus[l.status as keyof typeof countsByStatus] += 1;
      }
    }

    return {
      month: ym,
      active_students: activeStudents,
      total_students: students.length,
      counts_by_status: countsByStatus,
    };
  }

  async getTasks(userId: string) {
    const now = new Date();
    const horizon = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const students = await this.studentsService.listBasicForUser(userId);
    const nameMap = new Map(students.map((s) => [s.id, s.full_name]));

    const upcomingRaw = await this.scheduleService.findLessonsInRange(
      userId,
      now,
      horizon,
    );
    const upcomingLessons = upcomingRaw
      .filter((l) => l.status === LessonStatus.PENDING)
      .slice(0, 6)
      .map((l) => ({
        id: l.id,
        student_id: l.student_id,
        student_name: nameMap.get(l.student_id) ?? 'Học sinh',
        start_at: l.start_at,
        end_at: l.end_at,
        applied_fee: Number(l.applied_fee),
      }));

    const pendingConfirmation =
      await this.scheduleService.findPendingConfirmationLessons(userId, {
        page: 1,
        page_size: 5,
        skip: 0,
      });

    const debts = await this.paymentsService.listDebts(userId, {
      overdue: true,
      page: 1,
      page_size: 5,
      skip: 0,
    } as never);

    return {
      upcoming_lessons: upcomingLessons,
      pending_confirmation_lessons: pendingConfirmation.items.map((l) => ({
        id: l.id,
        student_id: l.student_id,
        student_name: l.student_name ?? nameMap.get(l.student_id) ?? 'Học sinh',
        start_at: l.start_at,
        end_at: l.end_at,
        applied_fee: Number(l.applied_fee ?? 0),
        row_version: l.row_version,
      })),
      pending_confirmation_count: pendingConfirmation.total,
      overdue_debts_count: debts.summary.overdue_count,
    };
  }

  async getFinanceOverview(userId: string, month?: string) {
    const ym = month || currentYm();
    const periods = await this.tuitionService.listBillingPeriods(userId, {});
    const period =
      periods.find((p) => p.label === ym || p.period_start.startsWith(ym)) ??
      null;

    let draftTotal = 0;
    let finalizedTotal = 0;
    let unclosedCount = 0;

    if (period) {
      const summary = await this.tuitionService.getTuitionSummary(userId, {
        period_id: period.id,
        page: 1,
        page_size: 100,
        skip: 0,
      } as never);
      for (const row of summary.items) {
        if (row.status === 'FINALIZED') {
          finalizedTotal += row.total_due;
        } else {
          draftTotal += row.total_due;
          if (row.taught_count > 0 || row.pending_count > 0) {
            unclosedCount += 1;
          }
        }
      }
    }

    const [y, m] = ym.split('-').map(Number);
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const receivedFrom = `${ym}-01`;
    const receivedTo = `${ym}-${String(lastDay).padStart(2, '0')}`;

    const payments = await this.paymentsService.listPayments(userId, {
      received_from: receivedFrom,
      received_to: receivedTo,
      page: 1,
      page_size: 1,
      skip: 0,
    } as never);

    const allDebts = await this.paymentsService.listDebts(userId, {
      page: 1,
      page_size: 1000,
      skip: 0,
    } as never);

    return {
      month: ym,
      period_id: period?.id ?? null,
      expected_total: draftTotal + finalizedTotal,
      draft_total: draftTotal,
      finalized_total: finalizedTotal,
      unclosed_tuition_count: unclosedCount,
      received_total: payments.total_collected,
      outstanding_balance: allDebts.summary.total_balance,
      unpaid_statements_count: allDebts.items.filter((d) => d.balance > 0)
        .length,
    };
  }
}

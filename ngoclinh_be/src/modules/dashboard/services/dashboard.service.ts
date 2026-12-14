import { Injectable } from '@nestjs/common';
import { Between, DataSource } from 'typeorm';
import { UserRole } from '../../../common/enums/user-role.enum';
import { AuditLog } from '../../audit/entities/audit-log.entity';
import { AdminBroadcastRecipient } from '../../broadcasts/entities/admin-broadcast-recipient.entity';
import { AdminBroadcast } from '../../broadcasts/entities/admin-broadcast.entity';
import { ChatConversation } from '../../chat/entities/chat-conversation.entity';
import { ChatMessage } from '../../chat/entities/chat-message.entity';
import { PaymentsService } from '../../payments/services/payments.service';
import { LessonStatus } from '../../schedule/constants/schedule.constant';
import { Lesson } from '../../schedule/entities/lesson.entity';
import { ScheduleService } from '../../schedule/services/schedule.service';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import { StudentStatus } from '../../students/constants/students.constant';
import { Student } from '../../students/entities/student.entity';
import { StudentsService } from '../../students/services/students.service';
import { TuitionService } from '../../tuition/services/tuition.service';
import { User } from '../../users/entities/user.entity';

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
    private readonly dataSource: DataSource,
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

  async getAdminOverview(adminId: string) {
    const ym = currentYm();
    const { from, to } = monthRange(ym);

    const [
      allUsers,
      recentUsers,
      unreadChatRaw,
      broadcasts,
      totalStudents,
      monthLessons,
      recentAudits,
    ] = await Promise.all([
      this.dataSource
        .getRepository(User)
        .find({ select: ['id', 'role', 'is_active'] }),
      this.dataSource.getRepository(User).find({
        order: { created_at: 'DESC' },
        take: 5,
        select: [
          'id',
          'full_name',
          'login_email',
          'role',
          'is_active',
          'created_at',
        ],
      }),
      this.dataSource
        .getRepository(ChatMessage)
        .createQueryBuilder('m')
        .innerJoin(ChatConversation, 'c', 'c.id = m.conversation_id')
        .where('c.admin_id = :adminId', { adminId })
        .andWhere('m.sender_id != :adminId', { adminId })
        .andWhere('m.read_at IS NULL')
        .getCount(),
      this.dataSource.getRepository(AdminBroadcast).find({
        order: { created_at: 'DESC' },
        take: 20,
      }),
      this.dataSource.getRepository(Student).count(),
      this.dataSource.getRepository(Lesson).find({
        where: { start_at: Between(from, to) },
        select: ['id', 'status'],
      }),
      this.dataSource.getRepository(AuditLog).find({
        order: { created_at: 'DESC' },
        take: 8,
        select: [
          'id',
          'actor_name',
          'actor_role',
          'module',
          'action',
          'summary',
          'created_at',
        ],
      }),
    ]);

    const recentBroadcastIds = broadcasts.slice(0, 5).map((b) => b.id);
    const recipients = recentBroadcastIds.length
      ? await this.dataSource
          .getRepository(AdminBroadcastRecipient)
          .createQueryBuilder('r')
          .where('r.broadcast_id IN (:...ids)', { ids: recentBroadcastIds })
          .select(['r.broadcast_id', 'r.acknowledged_at'])
          .getMany()
      : [];

    const recipientStats = new Map<
      string,
      { total: number; acknowledged: number }
    >();
    for (const r of recipients) {
      const cur = recipientStats.get(r.broadcast_id) ?? {
        total: 0,
        acknowledged: 0,
      };
      cur.total += 1;
      if (r.acknowledged_at) cur.acknowledged += 1;
      recipientStats.set(r.broadcast_id, cur);
    }

    const activeUsers = allUsers.filter((u) => u.is_active).length;
    const tutorCount = allUsers.filter((u) => u.role === UserRole.TUTOR).length;
    const adminCount = allUsers.filter((u) => u.role === UserRole.ADMIN).length;

    const activePopupsCount = broadcasts.filter(
      (b) => b.is_active && b.display_style === 'POPUP',
    ).length;
    const activeMinisCount = broadcasts.filter(
      (b) => b.is_active && b.display_style === 'MINI_MARQUEE',
    ).length;

    return {
      month: ym,
      users: {
        total: allUsers.length,
        active: activeUsers,
        locked: allUsers.length - activeUsers,
        tutors: tutorCount,
        admins: adminCount,
        recent: recentUsers,
      },
      support: {
        unread_chat_count: unreadChatRaw,
        active_popups_count: activePopupsCount,
        active_minis_count: activeMinisCount,
        recent_broadcasts: broadcasts.slice(0, 5).map((b) => {
          const stats = recipientStats.get(b.id) ?? {
            total: 0,
            acknowledged: 0,
          };
          return {
            id: b.id,
            title: b.title,
            display_style: b.display_style,
            blocking_mode: b.blocking_mode,
            is_active: b.is_active,
            created_at: b.created_at,
            total_recipients: stats.total,
            acknowledged_count: stats.acknowledged,
          };
        }),
      },
      platform: {
        total_students: totalStudents,
        lessons_this_month: monthLessons.length,
        lessons_taught: monthLessons.filter(
          (l) => l.status === LessonStatus.TAUGHT,
        ).length,
      },
      recent_audits: recentAudits,
    };
  }
}

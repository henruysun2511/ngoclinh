import { HttpStatus, Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { AppError } from '../../../common/errors/app.error';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { PaymentsService } from '../../payments/services/payments.service';
import { LessonStatus } from '../../schedule/constants/schedule.constant';
import { ScheduleService } from '../../schedule/services/schedule.service';
import {
  DEFAULT_TIMEZONE,
  ReminderType,
} from '../../settings/constants/settings.constant';
import { SettingsService } from '../../settings/services/settings.service';
import { StudentsService } from '../../students/services/students.service';
import { TuitionService } from '../../tuition/services/tuition.service';
import { UsersService } from '../../users/services/users.service';
import {
  NOTIFICATIONS_ERROR_CODE,
  NotificationStatus,
} from '../constants/notifications.constant';
import { NotificationQueryDto } from '../dto/request/notifications.dto';
import { Notification } from '../entities/notification.entity';
import { NotificationWriterService } from './notification-writer.service';

function todayYmd(): string {
  return new Date().toLocaleDateString('en-CA', {
    timeZone: DEFAULT_TIMEZONE,
  });
}

function formatTimeHm(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: DEFAULT_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function formatDateVi(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: DEFAULT_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export class NotificationNotFoundException extends AppError {
  constructor() {
    super({
      code: NOTIFICATIONS_ERROR_CODE.NOT_FOUND,
      message: 'Không tìm thấy thông báo',
      statusCode: HttpStatus.NOT_FOUND,
    });
  }
}

@Injectable()
export class NotificationsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly settingsService: SettingsService,
    private readonly scheduleService: ScheduleService,
    private readonly studentsService: StudentsService,
    private readonly tuitionService: TuitionService,
    private readonly paymentsService: PaymentsService,
    private readonly usersService: UsersService,
    private readonly writer: NotificationWriterService,
  ) {}

  private targetUrlFor(n: Notification): string {
    if (n.type === 'TASK_REMINDER') return `/tasks?task_id=${n.task_id ?? ''}`;
    if (n.type === ReminderType.BEFORE_LESSON) return '/schedule';
    if (n.type === ReminderType.CONFIRM_LESSON) return '/sessions';
    if (n.type === ReminderType.BILLING) return '/tuition';
    if (n.type === ReminderType.DEBT) return '/payments';
    return '/notifications';
  }

  private async upsertInAppNotification(input: {
    user_id: string;
    reminder_setting_id: string | null;
    lesson_id?: string | null;
    period_id?: string | null;
    statement_id?: string | null;
    type: ReminderType;
    scheduled_at: Date;
    dedup_key: string;
    title: string;
    body: string;
  }): Promise<void> {
    await this.writer.write(input);
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleReminderCron(): Promise<void> {
    const userIds = await this.usersService.listActiveTutorIds();
    for (const userId of userIds) {
      try {
        await this.syncRemindersForUser(userId);
      } catch {
        // Isolate per-user failures so other tutors still receive reminders.
      }
    }
  }

  async syncRemindersForUser(userId: string): Promise<{ synced: boolean }> {
    const reminders = await this.settingsService.getReminders(userId);
    const now = new Date();
    const nowMs = now.getTime();
    const today = todayYmd();

    const students = await this.studentsService.listBasicForUser(userId);
    const studentMap = new Map(students.map((s) => [s.id, s.full_name]));

    const beforeCfg = reminders.find(
      (r) => r.type === ReminderType.BEFORE_LESSON,
    );
    if (beforeCfg?.is_enabled) {
      const offsetMin = beforeCfg.offset_minutes ?? 30;
      const horizonEnd = new Date(nowMs + 24 * 60 * 60 * 1000);
      const upcoming = await this.scheduleService.findLessonsInRange(
        userId,
        now,
        horizonEnd,
      );
      for (const lesson of upcoming) {
        if (lesson.status !== LessonStatus.PENDING) continue;
        const scheduledAt = new Date(
          lesson.start_at.getTime() - offsetMin * 60 * 1000,
        );
        if (scheduledAt.getTime() <= nowMs) {
          const studentName = studentMap.get(lesson.student_id) ?? 'Học sinh';
          await this.upsertInAppNotification({
            user_id: userId,
            reminder_setting_id: beforeCfg.id,
            lesson_id: lesson.id,
            type: ReminderType.BEFORE_LESSON,
            scheduled_at: scheduledAt,
            dedup_key: `BEFORE_LESSON:${userId}:${lesson.id}:rev${lesson.schedule_revision}:off${offsetMin}`,
            title: `Sắp đến giờ dạy: ${studentName}`,
            body: `Buổi học lúc ${formatTimeHm(lesson.start_at)}–${formatTimeHm(lesson.end_at)} ngày ${formatDateVi(lesson.start_at)}.`,
          });
        }
      }
    }

    const confirmCfg = reminders.find(
      (r) => r.type === ReminderType.CONFIRM_LESSON,
    );
    if (confirmCfg?.is_enabled) {
      const offsetMin = confirmCfg.offset_minutes ?? 15;
      const cutoffIso = new Date(nowMs - offsetMin * 60 * 1000).toISOString();
      const pending = await this.scheduleService.findPendingConfirmationLessons(
        userId,
        {
          ended_before: cutoffIso,
          page: 1,
          page_size: 50,
          skip: 0,
        },
      );
      for (const lesson of pending.items) {
        const studentName =
          lesson.student_name ??
          studentMap.get(lesson.student_id) ??
          'Học sinh';
        const scheduledAt = new Date(
          new Date(lesson.end_at).getTime() + offsetMin * 60 * 1000,
        );
        await this.upsertInAppNotification({
          user_id: userId,
          reminder_setting_id: confirmCfg.id,
          lesson_id: lesson.id,
          type: ReminderType.CONFIRM_LESSON,
          scheduled_at: scheduledAt,
          dedup_key: `CONFIRM_LESSON:${userId}:${lesson.id}:rev${lesson.schedule_revision}`,
          title: `Cần xác nhận buổi học: ${studentName}`,
          body: `Buổi học ngày ${formatDateVi(new Date(lesson.start_at))} (${formatTimeHm(new Date(lesson.start_at))}–${formatTimeHm(new Date(lesson.end_at))}) đã kết thúc nhưng chưa xác nhận.`,
        });
      }
    }

    const nowHm = formatTimeHm(now);
    const billingCfg = reminders.find((r) => r.type === ReminderType.BILLING);
    if (billingCfg?.is_enabled) {
      const billingDay = billingCfg.billing_day ?? 1;
      const billingTime = billingCfg.local_time?.slice(0, 5) ?? '08:00';
      const curDay = Number(today.slice(8, 10));
      if (
        curDay > billingDay ||
        (curDay === billingDay && nowHm >= billingTime)
      ) {
        const periods = await this.tuitionService.listBillingPeriods(
          userId,
          {},
        );
        const curYm = today.slice(0, 7);
        const curPeriod = periods.find((p) => p.label === curYm);
        if (curPeriod) {
          const summary = await this.tuitionService.getTuitionSummary(userId, {
            period_id: curPeriod.id,
            page: 1,
            page_size: 100,
            skip: 0,
          } as never);
          const unclosed = summary.items.filter(
            (i) =>
              i.status !== 'FINALIZED' &&
              (i.taught_count > 0 || i.pending_count > 0),
          ).length;
          if (unclosed > 0) {
            await this.upsertInAppNotification({
              user_id: userId,
              reminder_setting_id: billingCfg.id,
              period_id: curPeriod.id,
              type: ReminderType.BILLING,
              scheduled_at: now,
              dedup_key: `BILLING:${userId}:${curPeriod.id}:${curYm}`,
              title: `Nhắc tổng kết học phí kỳ ${curPeriod.label}`,
              body: `Hiện còn ${unclosed} học sinh có buổi học trong kỳ ${curPeriod.label} chưa chốt bảng học phí.`,
            });
          }
        }
      }
    }

    const debtCfg = reminders.find((r) => r.type === ReminderType.DEBT);
    if (debtCfg?.is_enabled) {
      const debtTime = debtCfg.local_time?.slice(0, 5) ?? '09:00';
      const repeatMin = Math.max(1, debtCfg.repeat_minutes ?? 4320);
      const repeatBucket = Math.floor(nowMs / (repeatMin * 60 * 1000));
      const debts = await this.paymentsService.listDebts(userId, {
        page: 1,
        page_size: 100,
        skip: 0,
      } as never);
      for (const debt of debts.items) {
        if (debt.balance <= 0) continue;
        if (!debt.is_overdue) continue;
        if (
          !debtCfg.late_reminder_enabled &&
          debt.due_date === today &&
          nowHm < debtTime
        ) {
          continue;
        }
        if (nowHm < debtTime) continue;

        await this.upsertInAppNotification({
          user_id: userId,
          reminder_setting_id: debtCfg.id,
          statement_id: debt.statement_id,
          type: ReminderType.DEBT,
          scheduled_at: now,
          dedup_key: `DEBT:${userId}:${debt.statement_id}:b${repeatBucket}`,
          title: `Công nợ quá hạn: ${debt.student_name}`,
          body: `Kỳ ${debt.period_label} còn dư nợ ${debt.balance.toLocaleString('vi-VN')} đ (hạn thanh toán ${debt.due_date ?? '—'}).`,
        });
      }
    }

    return { synced: true };
  }

  async listNotifications(userId: string, query: NotificationQueryDto) {
    const qb = this.dataSource
      .getRepository(Notification)
      .createQueryBuilder('n')
      .where('n.user_id = :userId', { userId })
      .andWhere('n.status = :status', { status: NotificationStatus.SENT });

    if (query.type) {
      qb.andWhere('n.type = :type', { type: query.type });
    }
    if (query.read === true) {
      qb.andWhere('n.read_at IS NOT NULL');
    } else if (query.read === false) {
      qb.andWhere('n.read_at IS NULL');
    }
    if (query.from) {
      qb.andWhere('n.sent_at >= :from', {
        from: `${query.from}T00:00:00+07:00`,
      });
    }
    if (query.to) {
      qb.andWhere('n.sent_at <= :to', {
        to: `${query.to}T23:59:59+07:00`,
      });
    }

    const [items, total] = await qb
      .orderBy('n.sent_at', 'DESC')
      .addOrderBy('n.created_at', 'DESC')
      .skip(query.skip)
      .take(query.page_size)
      .getManyAndCount();

    return PaginatedResponse.of(
      items.map((n) => ({
        ...n,
        target_url: this.targetUrlFor(n),
      })),
      total,
      query.page,
      query.page_size,
    );
  }

  async getUnreadCount(userId: string) {
    const count = await this.dataSource
      .getRepository(Notification)
      .createQueryBuilder('n')
      .where('n.user_id = :userId', { userId })
      .andWhere('n.status = :status', { status: NotificationStatus.SENT })
      .andWhere('n.read_at IS NULL')
      .getCount();

    return { count };
  }

  async getNotificationDetail(userId: string, id: string) {
    const n = await this.dataSource
      .getRepository(Notification)
      .findOneBy({ id, user_id: userId });
    if (!n) throw new NotificationNotFoundException();
    return { ...n, target_url: this.targetUrlFor(n) };
  }

  async markAsRead(userId: string, id: string) {
    const repo = this.dataSource.getRepository(Notification);
    const n = await repo.findOneBy({ id, user_id: userId });
    if (!n) throw new NotificationNotFoundException();
    if (!n.read_at) {
      n.read_at = new Date();
      await repo.save(n);
    }
    const { count } = await this.getUnreadCount(userId);
    return { read_at: n.read_at, unread_count: count };
  }

  async markAllAsRead(userId: string) {
    await this.dataSource
      .getRepository(Notification)
      .createQueryBuilder()
      .update(Notification)
      .set({ read_at: new Date() })
      .where('user_id = :userId', { userId })
      .andWhere('status = :status', { status: NotificationStatus.SENT })
      .andWhere('read_at IS NULL')
      .execute();

    return { unread_count: 0 };
  }
}

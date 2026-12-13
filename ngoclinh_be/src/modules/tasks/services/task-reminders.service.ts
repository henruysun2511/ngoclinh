import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { NotificationWriterService } from '../../notifications/services/notification-writer.service';
import { User } from '../../users/entities/user.entity';
import { ACTIVE_TASK_STATUSES } from '../constants/tasks.constant';
import { TaskReminder } from '../entities/task-reminder.entity';
import { Task } from '../entities/task.entity';

@Injectable()
export class TaskRemindersService {
  private readonly logger = new Logger(TaskRemindersService.name);
  constructor(
    private readonly dataSource: DataSource,
    private readonly writer: NotificationWriterService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async deliverDue(): Promise<void> {
    const candidates = await this.dataSource
      .getRepository(TaskReminder)
      .createQueryBuilder('r')
      .innerJoin(Task, 't', 't.id = r.task_id')
      .innerJoin(User, 'u', 'u.id = t.user_id AND u.is_active = true')
      .where(
        "r.status = 'PENDING' AND r.is_current = true AND r.scheduled_at <= :now",
        { now: new Date() },
      )
      .andWhere(
        't.deleted_at IS NULL AND t.archived_at IS NULL AND t.status IN (:...statuses)',
        { statuses: ACTIVE_TASK_STATUSES },
      )
      .orderBy('r.scheduled_at', 'ASC')
      .addOrderBy('r.id', 'ASC')
      .take(100)
      .getMany();
    for (const candidate of candidates) {
      try {
        await this.dataSource.transaction(async (manager) => {
          // Always lock task before reminder, matching task mutations and avoiding lock inversion.
          const task = await manager
            .getRepository(Task)
            .createQueryBuilder('t')
            .where('t.id = :id', { id: candidate.task_id })
            .setLock('pessimistic_write')
            .setOnLocked('skip_locked')
            .getOne();
          if (
            !task ||
            task.deleted_at ||
            task.archived_at ||
            !ACTIVE_TASK_STATUSES.includes(task.status)
          )
            return;
          const reminder = await manager
            .getRepository(TaskReminder)
            .createQueryBuilder('r')
            .where('r.id = :id', { id: candidate.id })
            .setLock('pessimistic_write')
            .getOne();
          if (
            !reminder ||
            !reminder.is_current ||
            reminder.status !== 'PENDING' ||
            reminder.scheduled_at > new Date()
          )
            return;
          await this.writer.write(
            {
              user_id: task.user_id,
              task_id: task.id,
              type: 'TASK_REMINDER',
              scheduled_at: reminder.scheduled_at,
              dedup_key: `TASK_REMINDER:${task.id}:${reminder.id}:v${reminder.revision}`,
              title: `Nhắc việc: ${task.title}`,
              body: 'Mở công việc để xem chi tiết và cập nhật tiến độ.',
            },
            manager,
          );
          await manager
            .getRepository(TaskReminder)
            .update(reminder.id, { status: 'SENT' });
        });
      } catch {
        // Keep PENDING on rollback; the next tick retries without duplicate notifications.
        this.logger.error(
          `Không thể tạo nhắc việc ${candidate.id}; sẽ thử lại ở lượt sau.`,
        );
      }
    }
  }
}

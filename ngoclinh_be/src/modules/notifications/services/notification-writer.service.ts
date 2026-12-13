import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ReminderChannel } from '../../settings/constants/settings.constant';
import {
  NotificationStatus,
  NotificationType,
} from '../constants/notifications.constant';
import { Notification } from '../entities/notification.entity';

export interface InAppNotificationInput {
  user_id: string;
  reminder_setting_id?: string | null;
  lesson_id?: string | null;
  period_id?: string | null;
  statement_id?: string | null;
  task_id?: string | null;
  type: NotificationType;
  scheduled_at: Date;
  dedup_key: string;
  title: string;
  body: string;
}

@Injectable()
export class NotificationWriterService {
  constructor(private readonly dataSource: DataSource) {}

  async write(
    input: InAppNotificationInput,
    manager = this.dataSource.manager,
  ): Promise<void> {
    await manager
      .getRepository(Notification)
      .createQueryBuilder()
      .insert()
      .values({
        ...input,
        reminder_setting_id: input.reminder_setting_id ?? null,
        lesson_id: input.lesson_id ?? null,
        period_id: input.period_id ?? null,
        statement_id: input.statement_id ?? null,
        task_id: input.task_id ?? null,
        channel: ReminderChannel.IN_APP,
        status: NotificationStatus.SENT,
        sent_at: new Date(),
        attempt_count: 1,
      })
      .orIgnore()
      .execute();
  }
}

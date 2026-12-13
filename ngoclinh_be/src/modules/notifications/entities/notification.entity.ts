import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ReminderChannel } from '../../settings/constants/settings.constant';
import {
  NotificationStatus,
  NotificationType,
} from '../constants/notifications.constant';

@Entity('notifications')
@Index('idx_notifications_user_status_sent', ['user_id', 'status', 'sent_at'])
@Index('idx_notifications_user_read', ['user_id', 'read_at'])
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'uuid', nullable: true })
  reminder_setting_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  lesson_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  period_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  statement_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  task_id: string | null;

  @Column({ type: 'varchar', length: 24 })
  type: NotificationType;

  @Column({
    type: 'varchar',
    length: 20,
    default: ReminderChannel.IN_APP,
  })
  channel: ReminderChannel;

  @Column({ type: 'timestamptz' })
  scheduled_at: Date;

  @Column({ type: 'text', unique: true })
  dedup_key: string;

  @Column({
    type: 'varchar',
    length: 16,
    default: NotificationStatus.PENDING,
  })
  status: NotificationStatus;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'timestamptz', nullable: true })
  sent_at: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  read_at: Date | null;

  @Column({ type: 'integer', default: 0 })
  attempt_count: number;

  @Column({ type: 'timestamptz', nullable: true })
  next_retry_at: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  lease_until: Date | null;

  @Column({ type: 'text', nullable: true })
  last_error: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

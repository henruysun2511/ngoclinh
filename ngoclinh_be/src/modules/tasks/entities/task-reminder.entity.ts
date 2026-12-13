import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { TaskReminderKind } from '../constants/tasks.constant';

@Entity('task_reminders')
@Index('idx_task_reminders_status_scheduled', ['status', 'scheduled_at'])
export class TaskReminder extends BaseEntity {
  @Column({ type: 'uuid' }) task_id: string;
  @Column({ type: 'varchar', length: 16 }) kind: TaskReminderKind;
  @Column({ type: 'integer', nullable: true }) offset_minutes: number | null;
  @Column({ type: 'timestamptz', nullable: true }) remind_at: Date | null;
  @Column({ type: 'timestamptz' }) scheduled_at: Date;
  @Column({ type: 'integer', default: 1 }) revision: number;
  @Column({ type: 'varchar', length: 16, default: 'PENDING' }) status:
    | 'PENDING'
    | 'SENT'
    | 'CANCELLED';
  @Column({ type: 'boolean', default: true }) is_current: boolean;
}

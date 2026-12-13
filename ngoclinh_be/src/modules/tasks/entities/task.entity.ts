import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';
import {
  TaskCategory,
  TaskDueKind,
  TaskPriority,
  TaskStatus,
} from '../constants/tasks.constant';

@Entity('tasks')
@Index('uq_tasks_user_request', ['user_id', 'request_key'], { unique: true })
@Index('idx_tasks_user_status_due', ['user_id', 'status', 'due_at'])
export class Task extends VersionedBaseEntity {
  @Column({ type: 'uuid' }) user_id: string;
  @Column({ type: 'varchar', length: 150 }) title: string;
  @Column({ type: 'text', default: '' }) description: string;
  @Column({ type: 'varchar', length: 20, default: TaskStatus.TODO })
  status: TaskStatus;
  @Column({ type: 'varchar', length: 12, default: TaskPriority.MEDIUM })
  priority: TaskPriority;
  @Column({ type: 'varchar', length: 16, default: TaskCategory.OTHER })
  category: TaskCategory;
  @Column({ type: 'date', nullable: true }) start_date: string | null;
  @Column({ type: 'varchar', length: 12, default: TaskDueKind.NONE })
  due_kind: TaskDueKind;
  @Column({ type: 'date', nullable: true }) due_date: string | null;
  @Column({ type: 'timestamptz', nullable: true }) due_at: Date | null;
  @Column({ type: 'uuid', nullable: true }) student_id: string | null;
  @Column({ type: 'uuid', nullable: true }) lesson_id: string | null;
  @Column({ type: 'varchar', length: 12, default: 'MANUAL' }) source:
    | 'MANUAL'
    | 'SYSTEM';
  @Column({ type: 'timestamptz', nullable: true }) completed_at: Date | null;
  @Column({ type: 'timestamptz', nullable: true }) archived_at: Date | null;
  @Column({ type: 'timestamptz', nullable: true }) deleted_at: Date | null;
  @Column({ type: 'uuid' }) request_key: string;
  @Column({ type: 'varchar', length: 64 }) creation_hash: string;
}

import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';
import {
  FeeSource,
  LessonSource,
  LessonStatus,
} from '../constants/schedule.constant';

@Entity('lessons')
@Index('idx_lessons_user_start', ['user_id', 'start_at'])
@Index('idx_lessons_student_start', ['student_id', 'start_at'])
export class Lesson extends VersionedBaseEntity {
  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'uuid' })
  student_id: string;

  @Column({ type: 'uuid', nullable: true })
  recurring_schedule_id: string | null;

  @Column({ type: 'text', nullable: true })
  occurrence_key: string | null;

  @Column({ type: 'varchar', length: 16 })
  source: LessonSource;

  @Column({ type: 'timestamptz' })
  start_at: Date;

  @Column({ type: 'timestamptz' })
  end_at: Date;

  @Column({ type: 'varchar', length: 20, default: LessonStatus.PENDING })
  status: LessonStatus;

  @Column({ type: 'uuid', nullable: true })
  fee_rate_id: string | null;

  @Column({ type: 'bigint', nullable: true })
  base_fee: string | null;

  @Column({ type: 'bigint' })
  applied_fee: string;

  @Column({ type: 'varchar', length: 16, default: FeeSource.DEFAULT })
  fee_source: FeeSource;

  @Column({ type: 'bigint', nullable: true })
  charge_amount: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  subject: string | null;

  @Column({ type: 'text', nullable: true })
  lesson_content: string | null;

  @Column({ type: 'text', nullable: true })
  homework: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  confirmed_at: Date | null;

  @Column({ type: 'integer', default: 1 })
  schedule_revision: number;

  @Index('uq_lessons_request_key', { unique: true })
  @Column({ type: 'uuid' })
  request_key: string;
}

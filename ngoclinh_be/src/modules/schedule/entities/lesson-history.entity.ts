import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LessonChangeType } from '../constants/schedule.constant';

@Entity('lesson_history')
@Index('idx_lesson_history_lesson_created', ['lesson_id', 'created_at'])
export class LessonHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  lesson_id: string;

  @Column({ type: 'uuid', nullable: true })
  actor_id: string | null;

  @Column({ type: 'varchar', length: 24 })
  change_type: LessonChangeType;

  @Column({ type: 'jsonb' })
  before_data: Record<string, unknown>;

  @Column({ type: 'jsonb' })
  after_data: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

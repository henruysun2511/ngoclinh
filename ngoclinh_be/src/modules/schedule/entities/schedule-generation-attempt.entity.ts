import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { GenerationResult } from '../constants/schedule.constant';

@Entity('schedule_generation_attempts')
@Index('idx_gen_attempts_schedule_time', [
  'recurring_schedule_id',
  'attempted_at',
])
export class ScheduleGenerationAttempt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  recurring_schedule_id: string;

  @Column({ type: 'text' })
  occurrence_key: string;

  @Column({ type: 'uuid', nullable: true })
  lesson_id: string | null;

  @Column({ type: 'varchar', length: 20 })
  result: GenerationResult;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  attempted_at: Date;
}

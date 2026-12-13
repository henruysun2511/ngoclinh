import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('recurring_schedules')
@Index('uq_recurring_series_valid_from', ['series_key', 'valid_from'], {
  unique: true,
})
@Index('idx_recurring_student_valid', ['student_id', 'valid_from'])
export class RecurringSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  student_id: string;

  @Column({ type: 'uuid', nullable: true })
  previous_id: string | null;

  @Column({ type: 'uuid' })
  series_key: string;

  @Column({ type: 'smallint' })
  weekday: number;

  @Column({ type: 'time' })
  start_time: string;

  @Column({ type: 'time' })
  end_time: string;

  @Column({ type: 'date' })
  valid_from: string;

  @Column({ type: 'date', nullable: true })
  valid_to: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

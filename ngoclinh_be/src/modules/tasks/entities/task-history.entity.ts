import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('task_history')
@Index('idx_task_history_task_created', ['task_id', 'created_at'])
export class TaskHistory {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'uuid' }) task_id: string;
  @Column({ type: 'uuid', nullable: true }) actor_id: string | null;
  @Column({ type: 'varchar', length: 20 }) change_type: string;
  @Column({ type: 'jsonb', nullable: true }) before_data: Record<
    string,
    unknown
  > | null;
  @Column({ type: 'jsonb' }) after_data: Record<string, unknown>;
  @Column({ type: 'text', nullable: true }) reason: string | null;
  @CreateDateColumn({ type: 'timestamptz' }) created_at: Date;
}

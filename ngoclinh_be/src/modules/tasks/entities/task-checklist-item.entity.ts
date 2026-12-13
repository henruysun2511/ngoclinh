import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('task_checklist_items')
@Index('idx_task_checklist_task_position', ['task_id', 'position'])
export class TaskChecklistItem extends BaseEntity {
  @Column({ type: 'uuid' }) task_id: string;
  @Column({ type: 'varchar', length: 200 }) content: string;
  @Column({ type: 'integer' }) position: number;
  @Column({ type: 'boolean', default: false }) is_done: boolean;
  @Column({ type: 'timestamptz', nullable: true }) completed_at: Date | null;
}

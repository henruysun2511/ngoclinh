import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';
import { TuitionStatementStatus } from '../constants/tuition.constant';

@Entity('tuition_statements')
@Index('uq_tuition_statements_student_period', ['student_id', 'period_id'], {
  unique: true,
})
@Index('idx_tuition_statements_period_status', ['period_id', 'status'])
export class TuitionStatement extends VersionedBaseEntity {
  @Column({ type: 'uuid' })
  student_id: string;

  @Column({ type: 'uuid' })
  period_id: string;

  @Column({
    type: 'varchar',
    length: 16,
    default: TuitionStatementStatus.DRAFT,
  })
  status: TuitionStatementStatus;

  @Column({ type: 'timestamptz', nullable: true })
  closed_at: Date | null;

  @Column({ type: 'date', nullable: true })
  due_date: string | null;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import {
  TuitionAdjustmentKind,
  TuitionAdjustmentStatus,
} from '../constants/tuition.constant';

@Entity('tuition_adjustments')
@Index('uq_tuition_adjustments_key_ver', ['adjustment_key', 'version_no'], {
  unique: true,
})
@Index('idx_tuition_adjustments_statement', ['statement_id'])
export class TuitionAdjustment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  statement_id: string;

  @Column({ type: 'uuid' })
  adjustment_key: string;

  @Column({ type: 'integer' })
  version_no: number;

  @Column({ type: 'varchar', length: 12 })
  kind: TuitionAdjustmentKind;

  @Column({ type: 'bigint' })
  amount: string;

  @Column({ type: 'text' })
  reason: string;

  @Column({
    type: 'varchar',
    length: 12,
    default: TuitionAdjustmentStatus.ACTIVE,
  })
  status: TuitionAdjustmentStatus;

  @Column({ type: 'uuid' })
  created_by: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

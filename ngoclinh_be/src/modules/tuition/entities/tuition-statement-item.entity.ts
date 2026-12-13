import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { TuitionStatementItemKind } from '../constants/tuition.constant';

@Entity('tuition_statement_items')
@Index('uq_tuition_items_ver_line', ['statement_version_id', 'line_no'], {
  unique: true,
})
export class TuitionStatementItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  statement_version_id: string;

  @Column({ type: 'integer' })
  line_no: number;

  @Column({ type: 'varchar', length: 16 })
  kind: TuitionStatementItemKind;

  @Column({ type: 'uuid', nullable: true })
  lesson_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  adjustment_id: string | null;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'timestamptz', nullable: true })
  lesson_start_snapshot: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  lesson_end_snapshot: Date | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  lesson_status_snapshot: string | null;

  @Column({ type: 'bigint', nullable: true })
  applied_fee_snapshot: string | null;

  @Column({ type: 'bigint' })
  amount: string;
}

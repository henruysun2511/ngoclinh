import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('tuition_statement_versions')
@Index('uq_tuition_versions_stmt_ver', ['statement_id', 'version_no'], {
  unique: true,
})
export class TuitionStatementVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  statement_id: string;

  @Column({ type: 'integer' })
  version_no: number;

  @Column({ type: 'uuid', nullable: true })
  template_id: string | null;

  @Column({ type: 'varchar', length: 100 })
  student_name_snapshot: string;

  @Column({ type: 'varchar', length: 100 })
  teacher_name_snapshot: string;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  presentation_snapshot: Record<string, unknown>;

  @Column({ type: 'bigint' })
  lesson_total: string;

  @Column({ type: 'bigint' })
  adjustment_total: string;

  @Column({ type: 'bigint' })
  total_due: string;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @Column({ type: 'uuid' })
  closed_by: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

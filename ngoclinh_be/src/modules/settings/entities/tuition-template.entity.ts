import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export interface TuitionDisplayOptions {
  show_previous_debt: boolean;
  show_lesson_notes: boolean;
  show_unit_price: boolean;
}

@Entity('tuition_templates')
@Index('uq_tuition_templates_user_version', ['user_id', 'version_no'], {
  unique: true,
})
export class TuitionTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'integer' })
  version_no: number;

  @Column({ type: 'varchar', length: 150 })
  title: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  teacher_display_name: string | null;

  @Column({ type: 'text', nullable: true })
  payment_instructions: string | null;

  @Column({ type: 'jsonb' })
  display_options: TuitionDisplayOptions;

  @Column({ type: 'boolean', default: true })
  is_current: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

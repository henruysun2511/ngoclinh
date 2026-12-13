import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { StudentStatus } from '../constants/students.constant';

@Entity('student_status_history')
@Index('uq_student_status_effective', ['student_id', 'effective_from'], {
  unique: true,
})
export class StudentStatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  student_id: string;

  @Column({ type: 'varchar', length: 20 })
  status: StudentStatus;

  @Column({ type: 'date' })
  effective_from: string;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @Column({ type: 'uuid' })
  changed_by: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

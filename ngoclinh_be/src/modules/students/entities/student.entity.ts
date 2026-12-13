import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';

@Entity('students')
@Index('idx_students_user_created', ['user_id', 'created_at'])
export class Student extends VersionedBaseEntity {
  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'varchar', length: 100 })
  full_name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  class_name: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  subject: string | null;

  @Column({ type: 'date', nullable: true })
  start_date: string | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  student_phone: string | null;

  @Column({ type: 'varchar', length: 254, nullable: true })
  student_email: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  guardian_name: string | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  guardian_phone: string | null;

  @Column({ type: 'varchar', length: 254, nullable: true })
  guardian_email: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'text', nullable: true })
  avatar_url: string | null;

  @Column({ type: 'varchar', length: 512, nullable: true })
  avatar_key: string | null;
}

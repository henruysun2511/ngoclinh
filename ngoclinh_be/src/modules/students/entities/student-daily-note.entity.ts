import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';

@Entity('student_daily_notes')
@Index('uq_student_daily_notes_user_student_date', ['user_id', 'student_id', 'note_date'], {
  unique: true,
})
@Index('idx_student_daily_notes_student_date', ['student_id', 'note_date'])
export class StudentDailyNote extends VersionedBaseEntity {
  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'uuid' })
  student_id: string;

  @Column({ type: 'date' })
  note_date: string;

  @Column({ type: 'text' })
  note: string;
}

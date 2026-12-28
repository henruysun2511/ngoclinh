import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';

export type TutorContactStatus = 'NEW' | 'CONTACTED' | 'ARCHIVED';

@Entity('tutor_contacts')
@Index('idx_tutor_contacts_tutor_created', ['tutor_user_id', 'created_at'])
export class TutorContact extends VersionedBaseEntity {
  @Column({ type: 'uuid', nullable: true })
  tutor_user_id: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  slug: string | null;

  @Column({ type: 'varchar', length: 100 })
  sender_name: string;

  @Column({ type: 'varchar', length: 120 })
  contact_info: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  subject: string;

  @Column({ type: 'varchar', length: 120, default: '' })
  target: string;

  @Column({ type: 'text', default: '' })
  note: string;

  @Column({ type: 'varchar', length: 20, default: 'NEW' })
  status: TutorContactStatus;

  @Column({ type: 'text', default: '' })
  tutor_note: string;
}

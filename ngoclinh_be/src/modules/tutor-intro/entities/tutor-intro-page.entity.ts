import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';

@Entity('tutor_intro_pages')
@Index('idx_tutor_intro_slug_published', ['slug', 'is_published'])
export class TutorIntroPage extends VersionedBaseEntity {
  @Index('uq_tutor_intro_user', { unique: true })
  @Column({ type: 'uuid' })
  user_id: string;

  @Index('uq_tutor_intro_slug', { unique: true })
  @Column({ type: 'varchar', length: 80 })
  slug: string;

  @Column({ type: 'boolean', default: false })
  is_published: boolean;

  @Column({ type: 'jsonb', default: {} })
  landing_config: Record<string, unknown>;

  @Column({ type: 'integer', default: 0 })
  view_count: number;
}

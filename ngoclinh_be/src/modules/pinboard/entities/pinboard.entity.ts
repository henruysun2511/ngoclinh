import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';
import { PinboardDataDto } from '../dto/pinboard.dto';
@Entity('pinboards')
@Index('idx_pinboards_user_updated', ['user_id', 'updated_at'])
export class Pinboard extends VersionedBaseEntity {
  @Column({ type: 'uuid' }) user_id: string;
  @Column({ type: 'varchar', length: 120, default: 'Bảng ghi chú' })
  title: string;
  @Column({ type: 'jsonb' }) board: PinboardDataDto;
  @Column({ type: 'uuid' }) request_id: string;
  @Column({ type: 'varchar', length: 64 }) request_hash: string;
}

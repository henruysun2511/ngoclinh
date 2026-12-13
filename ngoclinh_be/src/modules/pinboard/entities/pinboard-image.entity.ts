import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
@Entity('pinboard_images')
@Index('idx_pinboard_images_user', ['user_id'])
export class PinboardImage extends BaseEntity {
  @Column({ type: 'uuid' }) user_id: string;
  @Column({ type: 'text' }) key: string;
  @Column({ type: 'text' }) url: string;
}

import {
  Check,
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { ProductStatus } from '../constants/products.constant';

/** Sample entity. This module is a code template, not part of the tutoring domain. */
@Entity('products')
@Index('uq_products_user_sku', ['user_id', 'sku'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
@Index('idx_products_user_created', ['user_id', 'created_at', 'id'], {
  where: '"deleted_at" IS NULL',
})
@Check(
  'ck_products_price',
  '"price_vnd" >= 0 AND "price_vnd" <= 999999999999999',
)
@Check('ck_products_stock', '"stock" >= 0')
@Check('ck_products_sku', `"sku" ~ '^[A-Z0-9][A-Z0-9_-]{0,63}$'`)
@Check('ck_products_name', 'length(btrim("name")) > 0')
export class Product extends VersionedBaseEntity {
  @Column('uuid')
  user_id: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 64 })
  sku: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string | null;

  // PostgreSQL bigint is deliberately represented as a string, never a floating-point number.
  @Column('bigint')
  price_vnd: string;

  @Column({ type: 'integer', default: 0 })
  stock: number;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    enumName: 'product_status',
    default: ProductStatus.DRAFT,
  })
  status: ProductStatus;

  @Column({ type: 'boolean', default: false })
  is_featured: boolean;

  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deleted_at: Date | null;
}

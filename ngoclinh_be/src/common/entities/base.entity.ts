import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';

/**
 * BaseEntity — Mọi entity đều kế thừa lớp này.
 * Chuẩn hóa UUID và thời gian tạo/cập nhật theo snake_case.
 */
export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;
}

/**
 * VersionedBaseEntity — Dùng cho các entity cần Optimistic Locking (row_version / If-Match).
 */
export abstract class VersionedBaseEntity extends BaseEntity {
  @VersionColumn({ name: 'row_version', default: 1 })
  row_version: number;
}

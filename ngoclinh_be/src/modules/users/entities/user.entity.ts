import { Column, Entity, Index } from 'typeorm';
import { Exclude } from 'class-transformer';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';
import { UserRole } from '../../../common/enums/user-role.enum';

@Entity('users')
export class User extends VersionedBaseEntity {
  @Index('uq_users_login_email', { unique: true })
  @Column({ type: 'varchar', length: 254 })
  login_email: string;

  @Index('uq_users_username', { unique: true })
  @Column({ type: 'varchar', length: 64, nullable: true })
  username: string | null;

  @Exclude()
  @Column({ type: 'text', select: false })
  password_hash: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    enumName: 'user_role',
    default: UserRole.TUTOR,
  })
  role: UserRole;

  @Column({ type: 'varchar', length: 100 })
  full_name: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 254, nullable: true })
  contact_email: string | null;

  @Column({ type: 'text', nullable: true })
  avatar_key: string | null;

  @Column({ type: 'text', nullable: true })
  avatar_url: string | null;

  @Column({ default: true })
  is_active: boolean;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

@Entity('admin_broadcast_recipients')
@Unique('uq_broadcast_recipient', ['broadcast_id', 'user_id'])
@Index('idx_broadcast_rec_user', ['user_id', 'acknowledged_at'])
export class AdminBroadcastRecipient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  broadcast_id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'timestamptz', nullable: true })
  acknowledged_at: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

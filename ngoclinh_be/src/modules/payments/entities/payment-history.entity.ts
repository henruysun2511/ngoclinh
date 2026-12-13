import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PaymentChangeType } from '../constants/payments.constant';

@Entity('payment_history')
@Index('idx_payment_history_payment_created', ['payment_id', 'created_at'])
export class PaymentHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  payment_id: string;

  @Column({ type: 'uuid' })
  actor_id: string;

  @Column({ type: 'varchar', length: 16 })
  change_type: PaymentChangeType;

  @Column({ type: 'jsonb', nullable: true })
  before_data: Record<string, unknown> | null;

  @Column({ type: 'jsonb' })
  after_data: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

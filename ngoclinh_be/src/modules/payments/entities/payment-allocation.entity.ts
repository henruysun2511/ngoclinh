import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('payment_allocations')
@Index('uq_payment_allocations_payment_stmt', ['payment_id', 'statement_id'], {
  unique: true,
})
@Index('idx_payment_allocations_statement', ['statement_id'])
export class PaymentAllocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  payment_id: string;

  @Column({ type: 'uuid' })
  statement_id: string;

  @Column({ type: 'bigint' })
  amount: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

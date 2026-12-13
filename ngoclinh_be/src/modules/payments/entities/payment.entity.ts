import { Column, Entity, Index } from 'typeorm';
import { VersionedBaseEntity } from '../../../common/entities/base.entity';
import { PaymentMethod, PaymentStatus } from '../constants/payments.constant';

@Entity('payments')
@Index('idx_payments_student_date', ['student_id', 'received_date'])
export class Payment extends VersionedBaseEntity {
  @Column({ type: 'uuid' })
  student_id: string;

  @Column({ type: 'date' })
  received_date: string;

  @Column({ type: 'bigint' })
  amount: string;

  @Column({ type: 'varchar', length: 24, nullable: true })
  method: PaymentMethod | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  reference_code: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({
    type: 'varchar',
    length: 12,
    default: PaymentStatus.ACTIVE,
  })
  status: PaymentStatus;

  @Column({ type: 'uuid', unique: true })
  request_key: string;

  @Column({ type: 'uuid' })
  recorded_by: string;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('billing_periods')
@Index('uq_billing_periods_user_start', ['user_id', 'period_start'], {
  unique: true,
})
export class BillingPeriod {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'uuid' })
  billing_setting_id: string;

  @Column({ type: 'date' })
  period_start: string;

  @Column({ type: 'date' })
  period_end: string;

  @Column({ type: 'varchar', length: 30 })
  label: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

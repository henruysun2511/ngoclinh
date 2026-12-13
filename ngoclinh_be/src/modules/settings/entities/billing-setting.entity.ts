import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import {
  BillingDueRule,
  BillingPeriodMode,
  DEFAULT_TIMEZONE,
} from '../constants/settings.constant';

@Entity('billing_settings')
@Index('idx_billing_settings_user_valid', ['user_id', 'valid_from'])
export class BillingSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'date' })
  valid_from: string;

  @Column({ type: 'date', nullable: true })
  valid_to: string | null;

  @Column({ type: 'varchar', length: 64, default: DEFAULT_TIMEZONE })
  timezone: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: BillingPeriodMode.CALENDAR_MONTH,
  })
  period_mode: BillingPeriodMode;

  @Column({
    type: 'varchar',
    length: 24,
    default: BillingDueRule.DAYS_AFTER_CLOSE,
  })
  due_rule: BillingDueRule;

  @Column({ type: 'smallint', default: 7 })
  due_value: number;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import {
  ReminderChannel,
  ReminderType,
} from '../constants/settings.constant';

@Entity('reminder_settings')
@Index('uq_reminder_settings_user_type_channel', ['user_id', 'type', 'channel'], {
  unique: true,
})
export class ReminderSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ type: 'varchar', length: 24 })
  type: ReminderType;

  @Column({ type: 'varchar', length: 20, default: ReminderChannel.IN_APP })
  channel: ReminderChannel;

  @Column({ type: 'boolean', default: true })
  is_enabled: boolean;

  @Column({ type: 'integer', nullable: true })
  offset_minutes: number | null;

  @Column({ type: 'integer', nullable: true })
  repeat_minutes: number | null;

  @Column({ type: 'smallint', nullable: true })
  billing_day: number | null;

  @Column({ type: 'time', nullable: true })
  local_time: string | null;

  @Column({ type: 'boolean', default: false })
  late_reminder_enabled: boolean;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  @VersionColumn({ default: 1 })
  row_version: number;
}

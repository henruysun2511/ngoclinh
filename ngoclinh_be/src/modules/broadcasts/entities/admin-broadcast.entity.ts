import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type BroadcastTone = 'fun' | 'formal';
export type BroadcastKind = 'info' | 'cheer' | 'warning';
export type BroadcastBlockingMode = 'BLOCKING' | 'DISMISSIBLE';
export type BroadcastTargetScope = 'ALL_TUTORS' | 'SELECTED';
export type BroadcastDisplayStyle = 'POPUP' | 'MINI_MARQUEE';
export type BroadcastMotionDirection =
  | 'LEFT_TO_RIGHT'
  | 'RIGHT_TO_LEFT'
  | 'TOP_TO_BOTTOM'
  | 'BOTTOM_TO_TOP';

@Entity('admin_broadcasts')
export class AdminBroadcast {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  created_by: string;

  @Column({ type: 'varchar', length: 16, default: 'fun' })
  tone: BroadcastTone;

  @Column({ type: 'varchar', length: 16, default: 'info' })
  kind: BroadcastKind;

  @Column({ type: 'varchar', length: 16, default: 'DISMISSIBLE' })
  blocking_mode: BroadcastBlockingMode;

  @Column({ type: 'varchar', length: 16, default: 'ALL_TUTORS' })
  target_scope: BroadcastTargetScope;

  @Column({ type: 'varchar', length: 20, default: 'POPUP' })
  display_style: BroadcastDisplayStyle;

  @Column({ type: 'varchar', length: 24, default: 'LEFT_TO_RIGHT' })
  motion_direction: BroadcastMotionDirection;

  @Column({ type: 'varchar', length: 60 })
  sender_name: string;

  @Column({ type: 'varchar', length: 80, default: 'Quản trị hệ thống' })
  sender_role: string;

  @Column({ type: 'text', nullable: true })
  sender_avatar_url: string | null;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  signature: string | null;

  @Column({ type: 'text', nullable: true })
  image_url: string | null;

  @Column({ type: 'varchar', length: 512, nullable: true })
  image_key: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;
}

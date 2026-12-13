import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AuditAction, AuditModuleName } from '../constants/audit.constant';

@Entity('audit_logs')
@Index('idx_audit_logs_created', ['created_at'])
@Index('idx_audit_logs_actor_created', ['actor_id', 'created_at'])
@Index('idx_audit_logs_module_entity', ['module', 'entity_id'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  actor_id: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  actor_name: string | null;

  @Column({ type: 'varchar', length: 24, nullable: true })
  actor_role: string | null;

  @Column({ type: 'varchar', length: 32 })
  module: AuditModuleName;

  @Column({ type: 'varchar', length: 32 })
  action: AuditAction;

  @Column({ type: 'varchar', length: 64 })
  entity_type: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  entity_id: string | null;

  @Column({ type: 'varchar', length: 500 })
  summary: string;

  @Column({ type: 'jsonb', nullable: true })
  before_data: Record<string, unknown> | null;

  @Column({ type: 'jsonb', nullable: true })
  after_data: Record<string, unknown> | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;
}

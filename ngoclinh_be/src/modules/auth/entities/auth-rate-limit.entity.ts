import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/** Technical counters shared across API instances; contains no raw email or IP. */
@Entity('auth_rate_limits')
export class AuthRateLimit {
  @PrimaryColumn('text')
  key_hash: string;

  @Column('integer')
  attempts: number;

  @Index('idx_auth_rate_limits_expiry')
  @Column('timestamptz')
  expires_at: Date;
}

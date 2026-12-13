import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { AuthRateLimit } from '../entities/auth-rate-limit.entity';

@Injectable()
export class AuthRateLimitRepository {
  constructor(
    @InjectRepository(AuthRateLimit)
    private readonly repo: Repository<AuthRateLimit>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<AuthRateLimit> {
    return manager ? manager.getRepository(AuthRateLimit) : this.repo;
  }

  /** Atomic fixed-window upsert also works when several API instances receive requests. */
  async increment(
    keyHash: string,
    seconds: number,
    manager?: EntityManager,
  ): Promise<number> {
    const rows: { attempts: number }[] = await this.getRepo(manager).query(
      `
      INSERT INTO auth_rate_limits (key_hash, attempts, expires_at)
      VALUES ($1, 1, now() + $2 * interval '1 second')
      ON CONFLICT (key_hash) DO UPDATE SET
        attempts = CASE WHEN auth_rate_limits.expires_at <= now() THEN 1 ELSE auth_rate_limits.attempts + 1 END,
        expires_at = CASE WHEN auth_rate_limits.expires_at <= now() THEN EXCLUDED.expires_at ELSE auth_rate_limits.expires_at END
      RETURNING attempts`,
      [keyHash, seconds],
    );
    return rows[0].attempts;
  }

  async deleteExpired(manager?: EntityManager): Promise<void> {
    await this.getRepo(manager)
      .createQueryBuilder()
      .delete()
      .where('expires_at < now()')
      .execute();
  }
}

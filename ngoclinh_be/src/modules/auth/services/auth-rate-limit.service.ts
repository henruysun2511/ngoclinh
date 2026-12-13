import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { tokenHash } from '../../../common/utils/token.util';
import { RateLimitPolicy } from '../constants/auth.constant';
import { AuthRateLimitedException } from '../exceptions/auth.exception';
import { AuthRateLimitRepository } from '../repositories/auth-rate-limit.repository';

@Injectable()
export class AuthRateLimitService {
  constructor(private readonly rateLimits: AuthRateLimitRepository) {}

  async consume(policy: RateLimitPolicy, key: string): Promise<boolean> {
    const attempts = await this.rateLimits.increment(
      tokenHash(policy.scope + ':' + key),
      policy.seconds,
    );
    return attempts <= policy.limit;
  }

  async enforce(policy: RateLimitPolicy, key: string): Promise<void> {
    if (!(await this.consume(policy, key)))
      throw new AuthRateLimitedException();
  }

  @Cron('0 * * * * *')
  cleanup(): Promise<void> {
    return this.rateLimits.deleteExpired();
  }
}

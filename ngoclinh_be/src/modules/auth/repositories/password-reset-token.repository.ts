import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, Repository } from 'typeorm';
import { PasswordResetToken } from '../entities/password-reset-token.entity';

@Injectable()
export class PasswordResetTokenRepository {
  constructor(
    @InjectRepository(PasswordResetToken)
    private readonly repo: Repository<PasswordResetToken>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<PasswordResetToken> {
    return manager ? manager.getRepository(PasswordResetToken) : this.repo;
  }

  findByHash(
    hash: string,
    manager?: EntityManager,
  ): Promise<PasswordResetToken | null> {
    return this.getRepo(manager).findOneBy({ token_hash: hash });
  }

  create(
    userId: string,
    hash: string,
    expiresAt: Date,
    manager?: EntityManager,
  ): Promise<PasswordResetToken> {
    const repo = this.getRepo(manager);
    return repo.save(
      repo.create({
        user_id: userId,
        token_hash: hash,
        expires_at: expiresAt,
        used_at: null,
        revoked_at: null,
      }),
    );
  }

  async markUsed(id: string, manager?: EntityManager): Promise<void> {
    await this.getRepo(manager).update({ id }, { used_at: new Date() });
  }

  async revoke(id: string, manager?: EntityManager): Promise<void> {
    await this.getRepo(manager).update(
      { id, used_at: IsNull(), revoked_at: IsNull() },
      { revoked_at: new Date() },
    );
  }

  async revokeAll(userId: string, manager?: EntityManager): Promise<void> {
    await this.getRepo(manager).update(
      { user_id: userId, used_at: IsNull(), revoked_at: IsNull() },
      { revoked_at: new Date() },
    );
  }
}

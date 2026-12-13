import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, Repository } from 'typeorm';
import { AuthSession } from '../entities/auth-session.entity';

@Injectable()
export class AuthSessionRepository {
  constructor(
    @InjectRepository(AuthSession)
    private readonly repo: Repository<AuthSession>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<AuthSession> {
    return manager ? manager.getRepository(AuthSession) : this.repo;
  }

  findByHash(
    hash: string,
    manager?: EntityManager,
  ): Promise<AuthSession | null> {
    return this.getRepo(manager).findOneBy({ refresh_token_hash: hash });
  }

  findById(
    id: string,
    userId: string,
    manager?: EntityManager,
  ): Promise<AuthSession | null> {
    return this.getRepo(manager).findOneBy({ id, user_id: userId });
  }

  findWithUser(
    id: string,
    userId: string,
    manager?: EntityManager,
  ): Promise<AuthSession | null> {
    return this.getRepo(manager).findOne({
      where: { id, user_id: userId },
      relations: { user: true },
    });
  }

  create(
    userId: string,
    hash: string,
    expiresAt: Date,
    manager?: EntityManager,
  ): Promise<AuthSession> {
    const repo = this.getRepo(manager);
    return repo.save(
      repo.create({
        user_id: userId,
        refresh_token_hash: hash,
        expires_at: expiresAt,
        revoked_at: null,
      }),
    );
  }

  async rotate(
    id: string,
    hash: string,
    manager?: EntityManager,
  ): Promise<void> {
    await this.getRepo(manager).update({ id }, { refresh_token_hash: hash });
  }

  async revoke(
    id: string,
    userId: string,
    manager?: EntityManager,
  ): Promise<void> {
    await this.getRepo(manager).update(
      { id, user_id: userId, revoked_at: IsNull() },
      { revoked_at: new Date() },
    );
  }

  async revokeAll(userId: string, manager?: EntityManager): Promise<void> {
    await this.getRepo(manager).update(
      { user_id: userId, revoked_at: IsNull() },
      { revoked_at: new Date() },
    );
  }
}

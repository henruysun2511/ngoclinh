import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, QueryFailedError, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserRole } from '../../../common/enums/user-role.enum';
import { UserQueryDto } from '../dto/request/user-query.dto';
import { UserSortBy } from '../constants/users.constant';
import {
  UserEmailAlreadyExistsException,
  UserUsernameAlreadyExistsException,
} from '../exceptions/user.exception';
import { AuthSession } from '../../auth/entities/auth-session.entity';
import { PasswordResetToken } from '../../auth/entities/password-reset-token.entity';

export type ProfileChanges = Partial<
  Pick<
    User,
    'full_name' | 'phone' | 'contact_email' | 'avatar_url' | 'avatar_key'
  >
>;

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<User> {
    return manager ? manager.getRepository(User) : this.repo;
  }

  /** PostgreSQL transaction-scoped lock shared by account admin APIs and bootstrap seeding. */
  async lockAdministration(manager: EntityManager): Promise<void> {
    await this.getRepo(manager).query(
      'SELECT pg_advisory_xact_lock($1::bigint)',
      [1797100001],
    );
  }

  /** Account access changes revoke credentials using the same transaction manager. */
  async revokeCredentials(
    userId: string,
    manager: EntityManager,
  ): Promise<void> {
    const revokedAt = new Date();
    await manager
      .getRepository(AuthSession)
      .update(
        { user_id: userId, revoked_at: IsNull() },
        { revoked_at: revokedAt },
      );
    await manager
      .getRepository(PasswordResetToken)
      .update(
        { user_id: userId, used_at: IsNull(), revoked_at: IsNull() },
        { revoked_at: revokedAt },
      );
  }

  countActiveAdmins(manager?: EntityManager): Promise<number> {
    return this.getRepo(manager).countBy({
      role: UserRole.ADMIN,
      is_active: true,
    });
  }

  create(data: Partial<User>, manager?: EntityManager): User {
    return this.getRepo(manager).create(data);
  }

  async save(user: User, manager?: EntityManager): Promise<User> {
    try {
      return await this.getRepo(manager).save(user);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const driver = error.driverError as {
          code?: string;
          constraint?: string;
        };
        if (
          driver.code === '23505' &&
          driver.constraint === 'uq_users_login_email'
        )
          throw new UserEmailAlreadyExistsException();
        if (
          driver.code === '23505' &&
          driver.constraint === 'uq_users_username'
        )
          throw new UserUsernameAlreadyExistsException();
      }
      throw error;
    }
  }

  findByEmail(email: string, manager?: EntityManager): Promise<User | null> {
    return this.getRepo(manager).findOneBy({ login_email: email });
  }

  findByUsername(
    username: string,
    manager?: EntityManager,
  ): Promise<User | null> {
    return this.getRepo(manager).findOneBy({ username });
  }

  findListForAdmin(
    filters: UserQueryDto,
    manager?: EntityManager,
  ): Promise<[User[], number]> {
    const query = this.getRepo(manager).createQueryBuilder('u');
    if (filters.q) {
      const escaped = filters.q.replace(
        /[!%_]/g,
        (character) => '!' + character,
      );
      query.andWhere(
        `(u.full_name ILIKE :search ESCAPE '!' OR u.login_email ILIKE :search ESCAPE '!' OR u.username ILIKE :search ESCAPE '!')`,
        { search: `%${escaped}%` },
      );
    }
    if (filters.role !== undefined)
      query.andWhere('u.role = :role', { role: filters.role });
    if (filters.is_active !== undefined)
      query.andWhere('u.is_active = :is_active', {
        is_active: filters.is_active,
      });
    const sortColumns: Record<UserSortBy, string> = {
      [UserSortBy.CREATED_AT]: 'u.created_at',
      [UserSortBy.LOGIN_EMAIL]: 'u.login_email',
      [UserSortBy.FULL_NAME]: 'u.full_name',
    };
    return query
      .orderBy(sortColumns[filters.sort_by], filters.sort_order)
      .addOrderBy('u.id', 'ASC')
      .skip(filters.skip)
      .take(filters.page_size)
      .getManyAndCount();
  }

  async updateAccess(
    id: string,
    version: number,
    changes: Partial<Pick<User, 'role' | 'is_active'>>,
    manager?: EntityManager,
  ): Promise<User | null> {
    const result = await this.getRepo(manager)
      .createQueryBuilder()
      .update(User)
      .set(changes)
      .where({ id, row_version: version })
      .returning('*')
      .execute();
    return result.affected ? (result.raw[0] as User) : null;
  }

  findById(id: string, manager?: EntityManager): Promise<User | null> {
    return this.getRepo(manager).findOneBy({ id });
  }

  findActiveByEmail(
    email: string,
    manager?: EntityManager,
  ): Promise<User | null> {
    return this.getRepo(manager).findOneBy({
      login_email: email,
      is_active: true,
    });
  }

  findForLogin(
    identifier: string,
    manager?: EntityManager,
  ): Promise<User | null> {
    return this.getRepo(manager)
      .createQueryBuilder('u')
      .addSelect('u.password_hash')
      .where('u.login_email = :identifier OR u.username = :identifier', {
        identifier,
      })
      .getOne();
  }

  /** Lock the user first in every credential transaction, then read session/reset token. */
  findForUpdate(id: string, manager: EntityManager): Promise<User | null> {
    return this.getRepo(manager)
      .createQueryBuilder('u')
      .addSelect('u.password_hash')
      .where('u.id = :id', { id })
      .setLock('pessimistic_write')
      .getOne();
  }

  async updatePassword(
    id: string,
    passwordHash: string,
    manager?: EntityManager,
  ): Promise<void> {
    await this.getRepo(manager).update({ id }, { password_hash: passwordHash });
  }

  async updateProfile(
    id: string,
    version: number,
    changes: ProfileChanges,
    manager?: EntityManager,
  ): Promise<User | null> {
    const result = await this.getRepo(manager)
      .createQueryBuilder()
      .update(User)
      .set(changes)
      .where('id = :id AND row_version = :version AND is_active = true', {
        id,
        version,
      })
      .returning('*')
      .execute();
    return result.affected ? (result.raw[0] as User) : null;
  }
}

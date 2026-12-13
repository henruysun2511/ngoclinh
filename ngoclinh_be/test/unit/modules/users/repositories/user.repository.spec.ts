import { AuthSession } from '@/modules/auth/entities/auth-session.entity';
import { PasswordResetToken } from '@/modules/auth/entities/password-reset-token.entity';
import {
  DataSource,
  EntityManager,
  QueryFailedError,
  Repository,
} from 'typeorm';
import { User } from '@/modules/users/entities/user.entity';
import { UserRepository } from '@/modules/users/repositories/user.repository';
import { UserQueryDto } from '@/modules/users/dto/request/user-query.dto';
import { UserRole } from '@/common/enums/user-role.enum';

class OfflineDataSource extends DataSource {
  prepareMetadata(): Promise<void> {
    return this.buildMetadatas();
  }
}

describe('User admin repository SQL (metadata only, no database connection)', () => {
  let source: OfflineDataSource;
  let orm: Repository<User>;
  let repository: UserRepository;
  beforeAll(async () => {
    source = new OfflineDataSource({
      type: 'postgres',
      entities: [User],
      invalidWhereValuesBehavior: { null: 'throw', undefined: 'throw' },
    });
    await source.prepareMetadata();
    orm = source.getRepository(User);
    repository = new UserRepository(orm);
  });
  afterEach(() => jest.restoreAllMocks());

  it('filters role/false status and escaped search without selecting a password hash', async () => {
    const query = orm.createQueryBuilder('u');
    jest.spyOn(orm, 'createQueryBuilder').mockReturnValue(query);
    jest.spyOn(query, 'getManyAndCount').mockResolvedValue([[], 0]);
    await repository.findListForAdmin(
      Object.assign(new UserQueryDto(), {
        q: '50%_off',
        role: UserRole.TUTOR,
        is_active: false,
      }),
    );
    const [sql, parameters] = query.getQueryAndParameters();
    expect(sql).not.toContain('password_hash');
    expect(parameters).toEqual(
      expect.arrayContaining(['%50!%!_off%', 'tutor', false]),
    );
    expect(sql).toContain('"u"."role" =');
    expect(sql).toContain('"u"."is_active" =');
    expect(sql).toContain('LIMIT 20');
  });

  it('takes a transaction-scoped PostgreSQL advisory lock using the supplied manager', async () => {
    const sql = jest.spyOn(orm, 'query').mockResolvedValue([]);
    const manager = {
      getRepository: jest.fn(() => orm),
    } as unknown as EntityManager;
    await repository.lockAdministration(manager);
    expect(sql).toHaveBeenCalledWith(
      'SELECT pg_advisory_xact_lock($1::bigint)',
      [1797100001],
    );
  });

  it('revokes sessions and reset tokens through the supplied transaction manager', async () => {
    const sessionTable = {
      update: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    const resetTable = { update: jest.fn().mockResolvedValue({ affected: 1 }) };
    const manager = {
      getRepository: jest.fn((entity) =>
        entity === AuthSession ? sessionTable : resetTable,
      ),
    } as unknown as EntityManager;
    await repository.revokeCredentials('target-id', manager);
    expect(manager.getRepository).toHaveBeenCalledWith(AuthSession);
    expect(manager.getRepository).toHaveBeenCalledWith(PasswordResetToken);
    expect(sessionTable.update).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 'target-id' }),
      { revoked_at: expect.any(Date) },
    );
    expect(resetTable.update).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 'target-id',
        used_at: expect.anything(),
      }),
      { revoked_at: expect.any(Date) },
    );
    expect(sessionTable.update.mock.calls[0][1].revoked_at).toEqual(
      resetTable.update.mock.calls[0][1].revoked_at,
    );
  });

  it('conditionally updates access and increments the expected row version', async () => {
    const query = orm.createQueryBuilder().update(User);
    jest.spyOn(orm, 'createQueryBuilder').mockReturnValue(query as never);
    jest.spyOn(query, 'execute').mockResolvedValue({
      affected: 1,
      raw: [{ role: UserRole.TUTOR, row_version: 8 }],
      generatedMaps: [],
    });
    await repository.updateAccess('target-id', 7, { role: UserRole.TUTOR });
    const [sql, parameters] = query.getQueryAndParameters();
    expect(sql).toContain('"row_version" = "row_version" + 1');
    expect(parameters).toEqual(
      expect.arrayContaining(['target-id', 7, 'tutor']),
    );
  });

  it('maps only the login email unique violation to a domain conflict', async () => {
    const error = new QueryFailedError(
      'INSERT',
      [],
      Object.assign(new Error('duplicate'), {
        code: '23505',
        constraint: 'uq_users_login_email',
      }),
    );
    jest.spyOn(orm, 'save').mockRejectedValueOnce(error);
    await expect(repository.save(new User())).rejects.toMatchObject({
      code: 'USER_EMAIL_ALREADY_EXISTS',
    });
  });

  it('fails closed on an accidentally missing user ID before querying a database', async () => {
    await expect(
      repository.findById(undefined as unknown as string),
    ).rejects.toThrow(/undefined/);
  });
});

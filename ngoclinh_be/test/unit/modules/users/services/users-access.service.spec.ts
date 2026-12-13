import { DataSource, EntityManager } from 'typeorm';
import { UsersService } from '@/modules/users/services/users.service';
import { UserRepository } from '@/modules/users/repositories/user.repository';
import { UserMapper } from '@/modules/users/mapper/user.mapper';
import { User } from '@/modules/users/entities/user.entity';
import { UserRole } from '@/common/enums/user-role.enum';

const account = (id: string, role: UserRole) =>
  Object.assign(new User(), {
    id,
    login_email: id + '@example.com',
    full_name: id,
    role,
    is_active: true,
    row_version: 1,
  });

describe('Admin account policy and transactional coordination (mock persistence)', () => {
  const records = new Map<string, User>();
  let gate: Promise<void>;
  const releases = new WeakMap<EntityManager, () => void>();
  const users = {
    lockAdministration: jest.fn(async (manager: EntityManager) => {
      const previous = gate;
      gate = new Promise<void>((resolve) => {
        releases.set(manager, resolve);
      });
      await previous;
    }),
    findForUpdate: jest.fn(async (id: string) => records.get(id) ?? null),
    countActiveAdmins: jest.fn(
      async () =>
        [...records.values()].filter(
          (user) => user.role === UserRole.ADMIN && user.is_active,
        ).length,
    ),
    updateAccess: jest.fn(
      async (id: string, version: number, changes: Partial<User>) => {
        const user = records.get(id);
        if (!user || user.row_version !== version) return null;
        Object.assign(user, changes, { row_version: version + 1 });
        return user;
      },
    ),
    revokeCredentials: jest.fn(),
    findByEmail: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };
  const dataSource = {
    transaction: async (
      _isolation: string,
      callback: (manager: EntityManager) => Promise<unknown>,
    ) => {
      const manager = {} as EntityManager;
      try {
        return await callback(manager);
      } finally {
        releases.get(manager)?.();
      }
    },
  };
  const service = new UsersService(
    users as unknown as UserRepository,
    new UserMapper(),
    dataSource as unknown as DataSource,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    records.clear();
    gate = Promise.resolve();
    records.set('admin', account('admin', UserRole.ADMIN));
    records.set('tutor', account('tutor', UserRole.TUTOR));
    users.findByEmail.mockResolvedValue(null);
    users.create.mockImplementation((data: Partial<User>) =>
      Object.assign(new User(), data),
    );
    users.save.mockImplementation(async (data: User) => ({
      ...data,
      id: 'created',
    }));
  });

  it('refuses to remove the last active admin through either role or status', async () => {
    await expect(
      service.changeRole('admin', 'admin', {
        role: UserRole.TUTOR,
        row_version: 1,
      }),
    ).rejects.toMatchObject({ code: 'LAST_ACTIVE_ADMIN' });
    await expect(
      service.changeStatus('admin', 'admin', {
        is_active: false,
        row_version: 1,
      }),
    ).rejects.toMatchObject({ code: 'LAST_ACTIVE_ADMIN' });
    expect(users.updateAccess).not.toHaveBeenCalled();
  });

  it('serializes two competing self-demotions and keeps an active administrator', async () => {
    records.set('admin2', account('admin2', UserRole.ADMIN));
    const results = await Promise.allSettled([
      service.changeRole('admin', 'admin', {
        role: UserRole.TUTOR,
        row_version: 1,
      }),
      service.changeRole('admin2', 'admin2', {
        role: UserRole.TUTOR,
        row_version: 1,
      }),
    ]);
    expect(
      results.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(1);
    expect(
      results.filter((result) => result.status === 'rejected'),
    ).toHaveLength(1);
    expect(
      [...records.values()].filter(
        (user) => user.is_active && user.role === UserRole.ADMIN,
      ),
    ).toHaveLength(1);
    expect(users.lockAdministration).toHaveBeenCalledTimes(2);
  });

  it('revokes sessions and reset tokens in the access-change transaction', async () => {
    const updated = await service.changeStatus('admin', 'tutor', {
      is_active: false,
      row_version: 1,
    });
    expect(updated.is_active).toBe(false);
    const manager = users.lockAdministration.mock.calls[0][0];
    expect(users.revokeCredentials).toHaveBeenCalledWith('tutor', manager);
  });

  it('does not change a stale account version', async () => {
    await expect(
      service.changeRole('admin', 'tutor', {
        role: UserRole.ADMIN,
        row_version: 2,
      }),
    ).rejects.toMatchObject({ code: 'USER_VERSION_CONFLICT' });
    expect(users.revokeCredentials).not.toHaveBeenCalled();
  });

  it('rechecks the actor role after the transaction lock, independent of JWT metadata', async () => {
    records.get('admin')!.role = UserRole.TUTOR;
    await expect(
      service.changeStatus('admin', 'tutor', {
        is_active: false,
        row_version: 1,
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN_ROLE' });
    expect(users.updateAccess).not.toHaveBeenCalled();
  });

  it('leaves sessions and versions unchanged on an idempotent no-op', async () => {
    const result = await service.changeRole('admin', 'tutor', {
      role: UserRole.TUTOR,
      row_version: 1,
    });
    expect(result.row_version).toBe(1);
    expect(users.revokeCredentials).not.toHaveBeenCalled();
    expect(users.updateAccess).not.toHaveBeenCalled();
  });

  it('only exposes safe fields from a newly provisioned account', async () => {
    const result = await service.create('admin', {
      login_email: 'new@example.com',
      full_name: 'New Tutor',
      password: 'Initial-password-2026',
      confirm_password: 'Initial-password-2026',
      role: UserRole.TUTOR,
    });
    expect(result.role).toBe(UserRole.TUTOR);
    expect(result).not.toHaveProperty('password_hash');
    expect(users.save.mock.calls[0][0].password_hash).toMatch(/^\$2[ab]\$12\$/);
  });

  it('rejects mismatched initial passwords without writing', async () => {
    await expect(
      service.create('admin', {
        login_email: 'new@example.com',
        full_name: 'Tutor',
        password: 'Initial-password-2026',
        confirm_password: 'different',
        role: UserRole.TUTOR,
      }),
    ).rejects.toMatchObject({ code: 'PASSWORD_CONFIRMATION_MISMATCH' });
    expect(users.save).not.toHaveBeenCalled();
  });
});

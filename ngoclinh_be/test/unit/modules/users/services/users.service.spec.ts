import { DataSource } from 'typeorm';
import { UsersService } from '@/modules/users/services/users.service';
import { UserRepository } from '@/modules/users/repositories/user.repository';
import { UserMapper } from '@/modules/users/mapper/user.mapper';
import { User } from '@/modules/users/entities/user.entity';

describe('UsersService profile rules', () => {
  const repo = { findById: jest.fn(), updateProfile: jest.fn() };
  const service = new UsersService(
    repo as unknown as UserRepository,
    new UserMapper(),
    {} as DataSource,
  );
  beforeEach(() => jest.resetAllMocks());

  it('does not expose credential fields', async () => {
    repo.findById.mockResolvedValue(
      Object.assign(new User(), {
        id: 'owner',
        is_active: true,
        password_hash: 'private',
        avatar_key: 'private',
      }),
    );
    const profile = await service.profile('owner');
    expect(profile).not.toHaveProperty('password_hash');
    expect(profile).not.toHaveProperty('avatar_key');
  });

  it('updates only supplied profile fields with the expected version', async () => {
    repo.updateProfile.mockResolvedValue(
      Object.assign(new User(), { id: 'owner', row_version: 3, phone: null }),
    );
    const updated = await service.updateProfile('owner', {
      phone: null,
      row_version: 2,
    });
    expect(repo.updateProfile).toHaveBeenCalledWith('owner', 2, {
      phone: null,
    });
    expect(updated.row_version).toBe(3);
  });

  it('rejects stale versions', async () => {
    repo.updateProfile.mockResolvedValue(null);
    await expect(
      service.updateProfile('owner', { full_name: 'Teacher', row_version: 1 }),
    ).rejects.toMatchObject({ code: 'PROFILE_VERSION_CONFLICT' });
  });

  it('rejects an empty change without writing', async () => {
    await expect(
      service.updateProfile('owner', { row_version: 1 }),
    ).rejects.toMatchObject({ code: 'EMPTY_PROFILE_UPDATE' });
    expect(repo.updateProfile).not.toHaveBeenCalled();
  });
});

import { DataSource } from 'typeorm';
import { isByteLength, isEmail, minLength } from 'class-validator';
import * as bcrypt from 'bcrypt';
import { User } from '../../modules/users/entities/user.entity';
import { UserRepository } from '../../modules/users/repositories/user.repository';
import { UserRole } from '../../common/enums/user-role.enum';
import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
  PASSWORD_HASH_ROUNDS,
} from '../../modules/auth/constants/auth.constant';

/** Explicit bootstrap only. Never changes an existing account or promotes the first tutor. */
export async function seedInitialAdmin(
  source: DataSource,
): Promise<'created' | 'already_exists'> {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase() || '';
  const name = process.env.BOOTSTRAP_ADMIN_FULL_NAME?.trim() || '';
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || '';
  if (
    !isEmail(email) ||
    email.length > 254 ||
    !name ||
    name.length > 100 ||
    !minLength(password, MIN_PASSWORD_LENGTH) ||
    !isByteLength(password, 0, MAX_PASSWORD_BYTES)
  ) {
    throw new Error(
      'Cần BOOTSTRAP_ADMIN_EMAIL hợp lệ, BOOTSTRAP_ADMIN_FULL_NAME và BOOTSTRAP_ADMIN_PASSWORD có ít nhất 8 ký tự, tối đa 72 byte UTF-8',
    );
  }
  const users = new UserRepository(source.getRepository(User));
  const hash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
  return source.transaction('READ COMMITTED', async (manager) => {
    await users.lockAdministration(manager);
    if ((await users.countActiveAdmins(manager)) > 0) return 'already_exists';
    if (await users.findByEmail(email, manager))
      throw new Error(
        'Email bootstrap đã thuộc tài khoản khác; không tự động nâng quyền hoặc đổi mật khẩu',
      );
    await users.save(
      users.create(
        {
          login_email: email,
          full_name: name,
          password_hash: hash,
          role: UserRole.ADMIN,
          is_active: true,
          phone: null,
          contact_email: null,
          avatar_key: null,
        },
        manager,
      ),
      manager,
    );
    return 'created';
  });
}

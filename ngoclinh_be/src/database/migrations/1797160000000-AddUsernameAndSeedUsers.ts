import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PASSWORD_HASH_ROUNDS } from '../../modules/auth/constants/auth.constant';

const SEED_ACCOUNTS = [
  {
    username: 'adminmeo',
    login_email: 'adminmeo@ngoclinh.local',
    full_name: 'Admin Mèo',
    role: 'admin',
  },
  {
    username: 'huysun',
    login_email: 'huysun@ngoclinh.local',
    full_name: 'Huy Sun',
    role: 'admin',
  },
  {
    username: 'nlinh1210',
    login_email: 'nlinh1210@ngoclinh.local',
    full_name: 'Ngọc Linh',
    role: 'tutor',
  },
] as const;

export class AddUsernameAndSeedUsers1797160000000
  implements MigrationInterface
{
  name = 'AddUsernameAndSeedUsers1797160000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "username" character varying(64)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "uq_users_username" ON "users" ("username")`,
    );

    const passwordHash = await bcrypt.hash('12345678', PASSWORD_HASH_ROUNDS);
    for (const account of SEED_ACCOUNTS) {
      await queryRunner.query(
        `INSERT INTO "users" ("login_email", "username", "password_hash", "role", "full_name", "is_active")
         VALUES ($1, $2, $3, $4::user_role, $5, true)
         ON CONFLICT ("login_email") DO NOTHING`,
        [
          account.login_email,
          account.username,
          passwordHash,
          account.role,
          account.full_name,
        ],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "users" WHERE "username" IN ('adminmeo', 'huysun', 'nlinh1210')`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_users_username"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN IF EXISTS "username"`,
    );
  }
}

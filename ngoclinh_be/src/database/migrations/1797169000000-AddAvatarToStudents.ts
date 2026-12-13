import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAvatarToStudents1797169000000 implements MigrationInterface {
  name = 'AddAvatarToStudents1797169000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "avatar_url" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "students" ADD COLUMN IF NOT EXISTS "avatar_key" character varying(512)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "students" DROP COLUMN IF EXISTS "avatar_key"`,
    );
    await queryRunner.query(
      `ALTER TABLE "students" DROP COLUMN IF EXISTS "avatar_url"`,
    );
  }
}

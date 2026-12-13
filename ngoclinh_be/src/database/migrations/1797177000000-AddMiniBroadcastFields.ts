import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMiniBroadcastFields1797177000000 implements MigrationInterface {
  name = 'AddMiniBroadcastFields1797177000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "admin_broadcasts" ADD COLUMN IF NOT EXISTS "display_style" character varying(20) NOT NULL DEFAULT 'POPUP'`,
    );
    await queryRunner.query(
      `ALTER TABLE "admin_broadcasts" ADD COLUMN IF NOT EXISTS "motion_direction" character varying(24) NOT NULL DEFAULT 'LEFT_TO_RIGHT'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "admin_broadcasts" DROP COLUMN IF EXISTS "motion_direction"`,
    );
    await queryRunner.query(
      `ALTER TABLE "admin_broadcasts" DROP COLUMN IF EXISTS "display_style"`,
    );
  }
}

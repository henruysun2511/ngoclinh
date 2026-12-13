import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSenderAvatarToBroadcasts1797172000000
  implements MigrationInterface
{
  name = 'AddSenderAvatarToBroadcasts1797172000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "admin_broadcasts" ADD COLUMN IF NOT EXISTS "sender_avatar_url" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "admin_broadcasts" DROP COLUMN IF EXISTS "sender_avatar_url"`,
    );
  }
}

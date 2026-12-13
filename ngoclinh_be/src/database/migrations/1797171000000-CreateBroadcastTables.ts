import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBroadcastTables1797171000000 implements MigrationInterface {
  name = 'CreateBroadcastTables1797171000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "admin_broadcasts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_by" uuid NOT NULL,
        "tone" character varying(16) NOT NULL DEFAULT 'fun',
        "kind" character varying(16) NOT NULL DEFAULT 'info',
        "blocking_mode" character varying(16) NOT NULL DEFAULT 'DISMISSIBLE',
        "target_scope" character varying(16) NOT NULL DEFAULT 'ALL_TUTORS',
        "sender_name" character varying(60) NOT NULL,
        "sender_role" character varying(80) NOT NULL DEFAULT 'Quản trị hệ thống',
        "title" character varying(120) NOT NULL,
        "message" text NOT NULL,
        "signature" character varying(100),
        "image_url" text,
        "image_key" character varying(512),
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_admin_broadcasts" PRIMARY KEY ("id"),
        CONSTRAINT "FK_broadcast_creator" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "admin_broadcast_recipients" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "broadcast_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "acknowledged_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_admin_broadcast_recipients" PRIMARY KEY ("id"),
        CONSTRAINT "uq_broadcast_recipient" UNIQUE ("broadcast_id", "user_id"),
        CONSTRAINT "FK_broadcast_rec_broadcast" FOREIGN KEY ("broadcast_id") REFERENCES "admin_broadcasts"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_broadcast_rec_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_broadcast_rec_user" ON "admin_broadcast_recipients" ("user_id", "acknowledged_at")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_broadcast_rec_user"`);
    await queryRunner.query(
      `DROP TABLE IF EXISTS "admin_broadcast_recipients"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "admin_broadcasts"`);
  }
}

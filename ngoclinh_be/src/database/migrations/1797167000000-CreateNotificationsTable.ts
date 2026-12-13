import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNotificationsTable1797167000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "notifications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "reminder_setting_id" uuid NULL,
        "lesson_id" uuid NULL,
        "period_id" uuid NULL,
        "statement_id" uuid NULL,
        "type" character varying(24) NOT NULL,
        "channel" character varying(20) NOT NULL DEFAULT 'IN_APP',
        "scheduled_at" timestamptz NOT NULL,
        "dedup_key" text NOT NULL,
        "status" character varying(16) NOT NULL DEFAULT 'PENDING',
        "title" character varying(200) NOT NULL,
        "body" text NOT NULL,
        "sent_at" timestamptz NULL,
        "read_at" timestamptz NULL,
        "attempt_count" integer NOT NULL DEFAULT 0,
        "next_retry_at" timestamptz NULL,
        "lease_until" timestamptz NULL,
        "last_error" text NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_notifications" PRIMARY KEY ("id"),
        CONSTRAINT "FK_notifications_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_notifications_reminder_setting" FOREIGN KEY ("reminder_setting_id") REFERENCES "reminder_settings"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_notifications_lesson" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_notifications_period" FOREIGN KEY ("period_id") REFERENCES "billing_periods"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_notifications_statement" FOREIGN KEY ("statement_id") REFERENCES "tuition_statements"("id") ON DELETE CASCADE,
        CONSTRAINT "UQ_notifications_dedup_key" UNIQUE ("dedup_key"),
        CONSTRAINT "CHK_notifications_type" CHECK ("type" IN ('BEFORE_LESSON', 'CONFIRM_LESSON', 'BILLING', 'DEBT')),
        CONSTRAINT "CHK_notifications_status" CHECK ("status" IN ('PENDING', 'PROCESSING', 'SENT', 'FAILED', 'CANCELLED'))
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_notifications_user_status_sent"
      ON "notifications" ("user_id", "status", "sent_at");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_notifications_user_read"
      ON "notifications" ("user_id", "read_at");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "notifications";`);
  }
}

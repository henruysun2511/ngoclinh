import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSettingsTables1797162000000 implements MigrationInterface {
  name = 'CreateSettingsTables1797162000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "billing_settings" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "valid_from" date NOT NULL,
        "valid_to" date,
        "timezone" character varying(64) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
        "period_mode" character varying(20) NOT NULL DEFAULT 'CALENDAR_MONTH',
        "due_rule" character varying(24) NOT NULL DEFAULT 'DAYS_AFTER_CLOSE',
        "due_value" smallint NOT NULL DEFAULT 7,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_billing_settings" PRIMARY KEY ("id"),
        CONSTRAINT "FK_billing_settings_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "CK_billing_settings_due_value" CHECK (
          ("due_rule" = 'DAYS_AFTER_CLOSE' AND "due_value" >= 0 AND "due_value" <= 365)
          OR ("due_rule" = 'FIXED_DAY' AND "due_value" >= 1 AND "due_value" <= 31)
        )
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_billing_settings_user_valid"
      ON "billing_settings" ("user_id", "valid_from")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "reminder_settings" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "type" character varying(24) NOT NULL,
        "channel" character varying(20) NOT NULL DEFAULT 'IN_APP',
        "is_enabled" boolean NOT NULL DEFAULT true,
        "offset_minutes" integer,
        "repeat_minutes" integer,
        "billing_day" smallint,
        "local_time" time,
        "late_reminder_enabled" boolean NOT NULL DEFAULT false,
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "row_version" integer NOT NULL DEFAULT 1,
        CONSTRAINT "PK_reminder_settings" PRIMARY KEY ("id"),
        CONSTRAINT "FK_reminder_settings_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_reminder_settings_user_type_channel"
      ON "reminder_settings" ("user_id", "type", "channel")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "tuition_templates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "version_no" integer NOT NULL,
        "title" character varying(150) NOT NULL,
        "teacher_display_name" character varying(100),
        "payment_instructions" text,
        "display_options" jsonb NOT NULL,
        "is_current" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tuition_templates" PRIMARY KEY ("id"),
        CONSTRAINT "FK_tuition_templates_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "CK_tuition_templates_version" CHECK ("version_no" > 0)
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_tuition_templates_user_version"
      ON "tuition_templates" ("user_id", "version_no")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_tuition_templates_user_version"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "tuition_templates"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_reminder_settings_user_type_channel"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "reminder_settings"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_billing_settings_user_valid"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "billing_settings"`);
  }
}

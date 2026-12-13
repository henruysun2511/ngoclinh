import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTuitionTables1797165000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "billing_periods" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "billing_setting_id" uuid NOT NULL,
        "period_start" date NOT NULL,
        "period_end" date NOT NULL,
        "label" character varying(30) NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_billing_periods" PRIMARY KEY ("id"),
        CONSTRAINT "FK_billing_periods_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_billing_periods_setting" FOREIGN KEY ("billing_setting_id") REFERENCES "billing_settings"("id") ON DELETE RESTRICT,
        CONSTRAINT "CHK_billing_periods_range" CHECK ("period_end" > "period_start"),
        CONSTRAINT "UQ_billing_periods_user_start" UNIQUE ("user_id", "period_start")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "tuition_statements" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "student_id" uuid NOT NULL,
        "period_id" uuid NOT NULL,
        "status" character varying(16) NOT NULL DEFAULT 'DRAFT',
        "closed_at" timestamptz NULL,
        "due_date" date NULL,
        "row_version" integer NOT NULL DEFAULT 1,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tuition_statements" PRIMARY KEY ("id"),
        CONSTRAINT "FK_tuition_statements_student" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_tuition_statements_period" FOREIGN KEY ("period_id") REFERENCES "billing_periods"("id") ON DELETE RESTRICT,
        CONSTRAINT "UQ_tuition_statements_student_period" UNIQUE ("student_id", "period_id"),
        CONSTRAINT "CHK_tuition_statements_status" CHECK ("status" IN ('DRAFT', 'FINALIZED'))
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_tuition_statements_period_status"
      ON "tuition_statements" ("period_id", "status");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "tuition_adjustments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "statement_id" uuid NOT NULL,
        "adjustment_key" uuid NOT NULL,
        "version_no" integer NOT NULL,
        "kind" character varying(12) NOT NULL,
        "amount" bigint NOT NULL,
        "reason" text NOT NULL,
        "status" character varying(12) NOT NULL DEFAULT 'ACTIVE',
        "created_by" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tuition_adjustments" PRIMARY KEY ("id"),
        CONSTRAINT "FK_tuition_adjustments_statement" FOREIGN KEY ("statement_id") REFERENCES "tuition_statements"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_tuition_adjustments_user" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "UQ_tuition_adjustments_key_ver" UNIQUE ("adjustment_key", "version_no"),
        CONSTRAINT "CHK_tuition_adjustments_ver" CHECK ("version_no" > 0),
        CONSTRAINT "CHK_tuition_adjustments_kind" CHECK ("kind" IN ('ADD', 'DISCOUNT')),
        CONSTRAINT "CHK_tuition_adjustments_amount" CHECK ("amount" > 0),
        CONSTRAINT "CHK_tuition_adjustments_status" CHECK ("status" IN ('ACTIVE', 'VOID'))
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_tuition_adjustments_statement"
      ON "tuition_adjustments" ("statement_id");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "tuition_statement_versions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "statement_id" uuid NOT NULL,
        "version_no" integer NOT NULL,
        "template_id" uuid NULL,
        "student_name_snapshot" character varying(100) NOT NULL,
        "teacher_name_snapshot" character varying(100) NOT NULL,
        "presentation_snapshot" jsonb NOT NULL DEFAULT '{}'::jsonb,
        "lesson_total" bigint NOT NULL,
        "adjustment_total" bigint NOT NULL,
        "total_due" bigint NOT NULL,
        "reason" text NULL,
        "closed_by" uuid NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_tuition_statement_versions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_tuition_versions_statement" FOREIGN KEY ("statement_id") REFERENCES "tuition_statements"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_tuition_versions_template" FOREIGN KEY ("template_id") REFERENCES "tuition_templates"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_tuition_versions_user" FOREIGN KEY ("closed_by") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "UQ_tuition_versions_stmt_ver" UNIQUE ("statement_id", "version_no"),
        CONSTRAINT "CHK_tuition_versions_ver" CHECK ("version_no" > 0),
        CONSTRAINT "CHK_tuition_versions_lesson_total" CHECK ("lesson_total" >= 0),
        CONSTRAINT "CHK_tuition_versions_total_due" CHECK ("total_due" >= 0)
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "tuition_statement_items" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "statement_version_id" uuid NOT NULL,
        "line_no" integer NOT NULL,
        "kind" character varying(16) NOT NULL,
        "lesson_id" uuid NULL,
        "adjustment_id" uuid NULL,
        "description" text NOT NULL,
        "lesson_start_snapshot" timestamptz NULL,
        "lesson_end_snapshot" timestamptz NULL,
        "lesson_status_snapshot" character varying(20) NULL,
        "applied_fee_snapshot" bigint NULL,
        "amount" bigint NOT NULL,
        CONSTRAINT "PK_tuition_statement_items" PRIMARY KEY ("id"),
        CONSTRAINT "FK_tuition_items_version" FOREIGN KEY ("statement_version_id") REFERENCES "tuition_statement_versions"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_tuition_items_lesson" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_tuition_items_adjustment" FOREIGN KEY ("adjustment_id") REFERENCES "tuition_adjustments"("id") ON DELETE SET NULL,
        CONSTRAINT "UQ_tuition_items_ver_line" UNIQUE ("statement_version_id", "line_no"),
        CONSTRAINT "CHK_tuition_items_line" CHECK ("line_no" > 0),
        CONSTRAINT "CHK_tuition_items_kind" CHECK ("kind" IN ('LESSON', 'ADJUSTMENT', 'CORRECTION'))
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "tuition_statement_items";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tuition_statement_versions";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tuition_adjustments";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tuition_statements";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "billing_periods";`);
  }
}

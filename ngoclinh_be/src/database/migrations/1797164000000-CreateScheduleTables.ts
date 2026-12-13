import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateScheduleTables1797164000000 implements MigrationInterface {
  name = 'CreateScheduleTables1797164000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "recurring_schedules" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "student_id" uuid NOT NULL,
        "previous_id" uuid,
        "series_key" uuid NOT NULL,
        "weekday" smallint NOT NULL,
        "start_time" time NOT NULL,
        "end_time" time NOT NULL,
        "valid_from" date NOT NULL,
        "valid_to" date,
        "notes" text,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_recurring_schedules" PRIMARY KEY ("id"),
        CONSTRAINT "FK_recurring_student" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_recurring_previous" FOREIGN KEY ("previous_id") REFERENCES "recurring_schedules"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "CK_recurring_weekday" CHECK ("weekday" >= 1 AND "weekday" <= 7),
        CONSTRAINT "CK_recurring_time" CHECK ("end_time" > "start_time"),
        CONSTRAINT "CK_recurring_valid_range" CHECK ("valid_to" IS NULL OR "valid_to" > "valid_from")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_recurring_series_valid_from"
      ON "recurring_schedules" ("series_key", "valid_from")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_recurring_student_valid"
      ON "recurring_schedules" ("student_id", "valid_from")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "lessons" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "row_version" integer NOT NULL DEFAULT 1,
        "user_id" uuid NOT NULL,
        "student_id" uuid NOT NULL,
        "recurring_schedule_id" uuid,
        "occurrence_key" text,
        "source" character varying(16) NOT NULL,
        "start_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "end_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'PENDING',
        "fee_rate_id" uuid,
        "base_fee" bigint,
        "applied_fee" bigint NOT NULL,
        "fee_source" character varying(16) NOT NULL DEFAULT 'DEFAULT',
        "charge_amount" bigint,
        "notes" text,
        "confirmed_at" TIMESTAMP WITH TIME ZONE,
        "schedule_revision" integer NOT NULL DEFAULT 1,
        "request_key" uuid NOT NULL,
        CONSTRAINT "PK_lessons" PRIMARY KEY ("id"),
        CONSTRAINT "FK_lessons_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_lessons_student" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_lessons_recurring" FOREIGN KEY ("recurring_schedule_id") REFERENCES "recurring_schedules"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_lessons_fee_rate" FOREIGN KEY ("fee_rate_id") REFERENCES "student_fee_rates"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "CK_lessons_time" CHECK ("end_at" > "start_at"),
        CONSTRAINT "CK_lessons_base_fee" CHECK ("base_fee" IS NULL OR "base_fee" >= 0),
        CONSTRAINT "CK_lessons_applied_fee" CHECK ("applied_fee" >= 0),
        CONSTRAINT "CK_lessons_charge_amount" CHECK ("charge_amount" IS NULL OR "charge_amount" >= 0)
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_lessons_occurrence_key"
      ON "lessons" ("occurrence_key") WHERE "occurrence_key" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_lessons_request_key"
      ON "lessons" ("request_key")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_lessons_user_start"
      ON "lessons" ("user_id", "start_at")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_lessons_student_start"
      ON "lessons" ("student_id", "start_at")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "lesson_history" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "lesson_id" uuid NOT NULL,
        "actor_id" uuid,
        "change_type" character varying(24) NOT NULL,
        "before_data" jsonb NOT NULL,
        "after_data" jsonb NOT NULL,
        "reason" text,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_lesson_history" PRIMARY KEY ("id"),
        CONSTRAINT "FK_lesson_history_lesson" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_lesson_history_actor" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_lesson_history_lesson_created"
      ON "lesson_history" ("lesson_id", "created_at")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "schedule_generation_attempts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "recurring_schedule_id" uuid NOT NULL,
        "occurrence_key" text NOT NULL,
        "lesson_id" uuid,
        "result" character varying(20) NOT NULL,
        "reason" text,
        "attempted_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_schedule_generation_attempts" PRIMARY KEY ("id"),
        CONSTRAINT "FK_gen_attempts_schedule" FOREIGN KEY ("recurring_schedule_id") REFERENCES "recurring_schedules"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_gen_attempts_lesson" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_gen_attempts_schedule_time"
      ON "schedule_generation_attempts" ("recurring_schedule_id", "attempted_at")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_gen_attempts_schedule_time"`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS "schedule_generation_attempts"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_lesson_history_lesson_created"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "lesson_history"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_lessons_student_start"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_lessons_user_start"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_lessons_request_key"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_lessons_occurrence_key"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "lessons"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_recurring_student_valid"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_recurring_series_valid_from"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "recurring_schedules"`);
  }
}

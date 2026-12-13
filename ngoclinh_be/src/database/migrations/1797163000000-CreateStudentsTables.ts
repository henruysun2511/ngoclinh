import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateStudentsTables1797163000000 implements MigrationInterface {
  name = 'CreateStudentsTables1797163000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "students" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "row_version" integer NOT NULL DEFAULT 1,
        "user_id" uuid NOT NULL,
        "full_name" character varying(100) NOT NULL,
        "class_name" character varying(100),
        "subject" character varying(150),
        "start_date" date,
        "student_phone" character varying(32),
        "student_email" character varying(254),
        "guardian_name" character varying(100),
        "guardian_phone" character varying(32),
        "guardian_email" character varying(254),
        "notes" text,
        CONSTRAINT "PK_students" PRIMARY KEY ("id"),
        CONSTRAINT "FK_students_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_students_user_created"
      ON "students" ("user_id", "created_at")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "student_status_history" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "student_id" uuid NOT NULL,
        "status" character varying(20) NOT NULL,
        "effective_from" date NOT NULL,
        "reason" text,
        "changed_by" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_student_status_history" PRIMARY KEY ("id"),
        CONSTRAINT "FK_student_status_student" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_student_status_actor" FOREIGN KEY ("changed_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_student_status_effective"
      ON "student_status_history" ("student_id", "effective_from")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "student_fee_rates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "student_id" uuid NOT NULL,
        "amount" bigint NOT NULL,
        "valid_from" date NOT NULL,
        "valid_to" date,
        "reason" text,
        "created_by" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_student_fee_rates" PRIMARY KEY ("id"),
        CONSTRAINT "FK_student_fee_student" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "FK_student_fee_actor" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT "CK_student_fee_amount" CHECK ("amount" >= 0),
        CONSTRAINT "CK_student_fee_range" CHECK ("valid_to" IS NULL OR "valid_to" > "valid_from")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_student_fee_rates_student_valid"
      ON "student_fee_rates" ("student_id", "valid_from")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_student_fee_rates_student_valid"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "student_fee_rates"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_student_status_effective"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "student_status_history"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_students_user_created"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "students"`);
  }
}

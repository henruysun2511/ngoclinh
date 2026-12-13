import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePaymentTables1797166000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "payments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "student_id" uuid NOT NULL,
        "received_date" date NOT NULL,
        "amount" bigint NOT NULL,
        "method" character varying(24) NULL,
        "reference_code" character varying(150) NULL,
        "notes" text NULL,
        "status" character varying(12) NOT NULL DEFAULT 'ACTIVE',
        "request_key" uuid NOT NULL,
        "recorded_by" uuid NOT NULL,
        "row_version" integer NOT NULL DEFAULT 1,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_payments" PRIMARY KEY ("id"),
        CONSTRAINT "FK_payments_student" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_payments_user" FOREIGN KEY ("recorded_by") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "UQ_payments_request_key" UNIQUE ("request_key"),
        CONSTRAINT "CHK_payments_amount" CHECK ("amount" > 0),
        CONSTRAINT "CHK_payments_status" CHECK ("status" IN ('ACTIVE', 'VOID'))
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_payments_student_date"
      ON "payments" ("student_id", "received_date");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "payment_allocations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "payment_id" uuid NOT NULL,
        "statement_id" uuid NOT NULL,
        "amount" bigint NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_payment_allocations" PRIMARY KEY ("id"),
        CONSTRAINT "FK_payment_allocations_payment" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_payment_allocations_statement" FOREIGN KEY ("statement_id") REFERENCES "tuition_statements"("id") ON DELETE RESTRICT,
        CONSTRAINT "UQ_payment_allocations_payment_stmt" UNIQUE ("payment_id", "statement_id"),
        CONSTRAINT "CHK_payment_allocations_amount" CHECK ("amount" > 0)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_payment_allocations_statement"
      ON "payment_allocations" ("statement_id");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "payment_history" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "payment_id" uuid NOT NULL,
        "actor_id" uuid NOT NULL,
        "change_type" character varying(16) NOT NULL,
        "before_data" jsonb NULL,
        "after_data" jsonb NOT NULL,
        "reason" text NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_payment_history" PRIMARY KEY ("id"),
        CONSTRAINT "FK_payment_history_payment" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_payment_history_user" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT,
        CONSTRAINT "CHK_payment_history_type" CHECK ("change_type" IN ('CREATE', 'UPDATE', 'VOID'))
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_payment_history_payment_created"
      ON "payment_history" ("payment_id", "created_at");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "payment_history";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "payment_allocations";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "payments";`);
  }
}

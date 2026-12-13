import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditLogsTable1797178000000 implements MigrationInterface {
  name = 'CreateAuditLogsTable1797178000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "audit_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "actor_id" uuid,
        "actor_name" character varying(120),
        "actor_role" character varying(24),
        "module" character varying(32) NOT NULL,
        "action" character varying(32) NOT NULL,
        "entity_type" character varying(64) NOT NULL,
        "entity_id" character varying(64),
        "summary" character varying(500) NOT NULL,
        "before_data" jsonb,
        "after_data" jsonb,
        "metadata" jsonb,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_audit_logs" PRIMARY KEY ("id"),
        CONSTRAINT "FK_audit_logs_actor" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL
      )
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_audit_logs_created" ON "audit_logs" ("created_at" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_audit_logs_actor_created" ON "audit_logs" ("actor_id", "created_at" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_audit_logs_module_entity" ON "audit_logs" ("module", "entity_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_audit_logs_module_entity"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_audit_logs_actor_created"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_audit_logs_created"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "audit_logs"`);
  }
}

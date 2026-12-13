import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateChatTables1797170000000 implements MigrationInterface {
  name = 'CreateChatTables1797170000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "chat_conversations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "tutor_id" uuid NOT NULL,
        "admin_id" uuid NOT NULL,
        "last_message_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_chat_conversations" PRIMARY KEY ("id"),
        CONSTRAINT "uq_chat_conversation_pair" UNIQUE ("tutor_id", "admin_id"),
        CONSTRAINT "FK_chat_conv_tutor" FOREIGN KEY ("tutor_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_chat_conv_admin" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "chat_messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "conversation_id" uuid NOT NULL,
        "sender_id" uuid NOT NULL,
        "content" text NOT NULL DEFAULT '',
        "attachment_url" text,
        "attachment_key" character varying(512),
        "attachment_name" character varying(255),
        "attachment_mime" character varying(128),
        "attachment_size" integer,
        "read_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_chat_messages" PRIMARY KEY ("id"),
        CONSTRAINT "FK_chat_msg_conv" FOREIGN KEY ("conversation_id") REFERENCES "chat_conversations"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_chat_msg_sender" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_chat_messages_conv_created" ON "chat_messages" ("conversation_id", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_chat_messages_unread" ON "chat_messages" ("conversation_id", "sender_id", "read_at")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_chat_messages_unread"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_chat_messages_conv_created"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "chat_messages"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "chat_conversations"`);
  }
}

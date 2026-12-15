import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateFeedback1797336000000 implements MigrationInterface {
  name = "CreateFeedback1797336000000";
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE feedback (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      request_id uuid NOT NULL CONSTRAINT uq_feedback_request_id UNIQUE,
      creation_hash varchar(64) NOT NULL,
      sender_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      sender_name varchar(100) NOT NULL,
      sender_email varchar(254),
      category varchar(16) NOT NULL CHECK (category IN ('FEATURE', 'FEEDBACK')),
      title varchar(120) NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
      content text NOT NULL CHECK (char_length(content) BETWEEN 10 AND 3000),
      status varchar(16) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REVIEWING', 'PLANNED', 'DONE', 'DECLINED')),
      admin_note text NOT NULL DEFAULT '' CHECK (char_length(admin_note) <= 3000),
      handled_by_id uuid REFERENCES users(id) ON DELETE SET NULL,
      row_version integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(
      "CREATE INDEX idx_feedback_status_created ON feedback(status, created_at DESC)",
    );
    await queryRunner.query(
      "CREATE INDEX idx_feedback_category_created ON feedback(category, created_at DESC)",
    );
  }
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP TABLE feedback");
  }
}

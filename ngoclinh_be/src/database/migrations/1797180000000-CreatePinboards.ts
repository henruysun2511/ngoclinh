import { MigrationInterface, QueryRunner } from 'typeorm';
export class CreatePinboards1797180000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE pinboards (
      id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      board jsonb NOT NULL DEFAULT '{"bg":"dots","items":[]}'::jsonb,
      request_id uuid NOT NULL,
      request_hash varchar(64) NOT NULL,
      row_version integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT uq_pinboards_user UNIQUE(user_id),
      CONSTRAINT chk_pinboard_items CHECK (jsonb_typeof(board->'items')='array' AND jsonb_array_length(board->'items')<=150)
    );
    CREATE TABLE pinboard_images (
      id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      key text NOT NULL,
      url text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX idx_pinboard_images_user ON pinboard_images(user_id);`);
  }
  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE pinboards; DROP TABLE pinboard_images;');
  }
}

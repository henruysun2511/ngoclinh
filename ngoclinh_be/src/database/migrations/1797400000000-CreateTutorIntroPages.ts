import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTutorIntroPages1797400000000 implements MigrationInterface {
  name = 'CreateTutorIntroPages1797400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE tutor_intro_pages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE CONSTRAINT uq_tutor_intro_user UNIQUE,
      slug varchar(80) NOT NULL CONSTRAINT uq_tutor_intro_slug UNIQUE,
      is_published boolean NOT NULL DEFAULT false,
      theme_preset varchar(32) NOT NULL DEFAULT 'pastel_pink',
      headline varchar(160) NOT NULL DEFAULT '',
      cover_image_url text,
      cover_image_key text,
      education varchar(200) NOT NULL DEFAULT '',
      bio text NOT NULL DEFAULT '',
      subjects jsonb NOT NULL DEFAULT '[]'::jsonb,
      highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
      teaching_methods jsonb NOT NULL DEFAULT '[]'::jsonb,
      tuition_note text NOT NULL DEFAULT '',
      schedule_note text NOT NULL DEFAULT '',
      gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
      testimonials jsonb NOT NULL DEFAULT '[]'::jsonb,
      contact_links jsonb NOT NULL DEFAULT '{}'::jsonb,
      view_count integer NOT NULL DEFAULT 0,
      row_version integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(
      'CREATE INDEX idx_tutor_intro_slug_published ON tutor_intro_pages(slug, is_published)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS tutor_intro_pages');
  }
}

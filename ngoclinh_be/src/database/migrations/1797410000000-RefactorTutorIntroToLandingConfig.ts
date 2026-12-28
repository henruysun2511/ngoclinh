import { MigrationInterface, QueryRunner } from 'typeorm';

export class RefactorTutorIntroToLandingConfig1797410000000
  implements MigrationInterface
{
  name = 'RefactorTutorIntroToLandingConfig1797410000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE tutor_intro_pages
      DROP COLUMN IF EXISTS theme_preset,
      DROP COLUMN IF EXISTS headline,
      DROP COLUMN IF EXISTS cover_image_url,
      DROP COLUMN IF EXISTS cover_image_key,
      DROP COLUMN IF EXISTS education,
      DROP COLUMN IF EXISTS bio,
      DROP COLUMN IF EXISTS subjects,
      DROP COLUMN IF EXISTS highlights,
      DROP COLUMN IF EXISTS teaching_methods,
      DROP COLUMN IF EXISTS tuition_note,
      DROP COLUMN IF EXISTS schedule_note,
      DROP COLUMN IF EXISTS gallery,
      DROP COLUMN IF EXISTS testimonials,
      DROP COLUMN IF EXISTS contact_links,
      ADD COLUMN IF NOT EXISTS landing_config jsonb NOT NULL DEFAULT '{}'::jsonb`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE tutor_intro_pages
      DROP COLUMN IF EXISTS landing_config`);
  }
}

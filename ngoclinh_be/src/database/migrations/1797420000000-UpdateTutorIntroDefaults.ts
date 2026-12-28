import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateTutorIntroDefaults1797420000000
  implements MigrationInterface
{
  name = 'UpdateTutorIntroDefaults1797420000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE tutor_intro_pages
      SET landing_config = jsonb_set(
        landing_config,
        '{about,avatarUrl}',
        '"/images/landing/ngoclinh-cat-default.jpg"'::jsonb,
        true
      )
      WHERE landing_config ? 'about'
        AND (
          landing_config->'about'->>'avatarUrl' IS NULL
          OR landing_config->'about'->>'avatarUrl' = ''
        )
    `);

    await queryRunner.query(`
      UPDATE tutor_intro_pages
      SET landing_config = jsonb_set(
        landing_config,
        '{hero,mascotUrl}',
        '"/images/landing/ngoclinh-cat-default.jpg"'::jsonb,
        true
      )
      WHERE landing_config ? 'hero'
        AND (
          landing_config->'hero'->>'mascotUrl' IS NULL
          OR landing_config->'hero'->>'mascotUrl' = ''
        )
    `);

    await queryRunner.query(`
      UPDATE tutor_intro_pages
      SET landing_config = jsonb_set(
        landing_config,
        '{about,fullName}',
        '"Trịnh Ngọc Linh"'::jsonb,
        true
      )
      WHERE landing_config->'about'->>'fullName' = 'Nguyễn Thị Linh'
    `);

    await queryRunner.query(`
      UPDATE tutor_intro_pages
      SET landing_config = jsonb_set(
        landing_config,
        '{brand,tagline}',
        '"gia sư tiếng Trung"'::jsonb,
        true
      )
      WHERE landing_config->'brand'->>'tagline' = 'góc học tập cùng cô'
    `);
  }

  async down(): Promise<void> {
    // Data backfill migration; no destructive rollback needed.
  }
}

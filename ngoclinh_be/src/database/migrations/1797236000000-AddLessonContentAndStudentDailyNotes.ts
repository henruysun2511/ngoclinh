import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLessonContentAndStudentDailyNotes1797236000000
  implements MigrationInterface
{
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      ALTER TABLE lessons
        ADD COLUMN IF NOT EXISTS subject varchar(120) NULL,
        ADD COLUMN IF NOT EXISTS lesson_content text NULL,
        ADD COLUMN IF NOT EXISTS homework text NULL;

      CREATE TABLE IF NOT EXISTS student_daily_notes (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        note_date date NOT NULL,
        note text NOT NULL,
        row_version integer NOT NULL DEFAULT 1,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_student_daily_notes_user_student_date UNIQUE (user_id, student_id, note_date)
      );

      CREATE INDEX IF NOT EXISTS idx_student_daily_notes_student_date
        ON student_daily_notes (student_id, note_date);
    `);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query(`
      DROP TABLE IF EXISTS student_daily_notes;
      ALTER TABLE lessons
        DROP COLUMN IF EXISTS homework,
        DROP COLUMN IF EXISTS lesson_content,
        DROP COLUMN IF EXISTS subject;
    `);
  }
}

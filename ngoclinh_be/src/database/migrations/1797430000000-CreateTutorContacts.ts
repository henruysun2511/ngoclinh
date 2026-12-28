import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTutorContacts1797430000000 implements MigrationInterface {
  name = 'CreateTutorContacts1797430000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE tutor_contacts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      tutor_user_id uuid REFERENCES users(id) ON DELETE CASCADE,
      slug varchar(80),
      sender_name varchar(100) NOT NULL,
      contact_info varchar(120) NOT NULL,
      subject varchar(120) NOT NULL DEFAULT '',
      target varchar(120) NOT NULL DEFAULT '',
      note text NOT NULL DEFAULT '',
      status varchar(20) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONTACTED', 'ARCHIVED')),
      tutor_note text NOT NULL DEFAULT '',
      row_version integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(
      'CREATE INDEX idx_tutor_contacts_tutor_created ON tutor_contacts(tutor_user_id, created_at DESC)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS tutor_contacts');
  }
}

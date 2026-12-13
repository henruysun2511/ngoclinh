import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTasks1797175000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE tasks (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title varchar(150) NOT NULL CHECK (length(trim(title)) > 0),
        description text NOT NULL DEFAULT '' CHECK (length(description) <= 3000),
        status varchar(20) NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO','IN_PROGRESS','DONE','PAUSED','CANCELLED')),
        priority varchar(12) NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('URGENT','HIGH','MEDIUM','LOW')),
        category varchar(16) NOT NULL DEFAULT 'OTHER' CHECK (category IN ('TEACHING','TUITION','LEARNING','PERSONAL','OTHER')),
        start_date date NULL,
        due_kind varchar(12) NOT NULL DEFAULT 'NONE' CHECK (due_kind IN ('NONE','DATE','DATETIME')),
        due_date date NULL,
        due_at timestamptz NULL,
        student_id uuid NULL REFERENCES students(id) ON DELETE SET NULL,
        lesson_id uuid NULL REFERENCES lessons(id) ON DELETE SET NULL,
        source varchar(12) NOT NULL DEFAULT 'MANUAL' CHECK (source IN ('MANUAL','SYSTEM')),
        completed_at timestamptz NULL,
        archived_at timestamptz NULL,
        deleted_at timestamptz NULL,
        request_key uuid NOT NULL,
        creation_hash varchar(64) NOT NULL,
        row_version integer NOT NULL DEFAULT 1,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_tasks_user_request UNIQUE (user_id, request_key),
        CONSTRAINT chk_tasks_due CHECK (
          (due_kind = 'NONE' AND due_date IS NULL AND due_at IS NULL) OR
          (due_kind IN ('DATE','DATETIME') AND due_date IS NOT NULL AND due_at IS NOT NULL)
        )
      );
      CREATE INDEX idx_tasks_user_status_due ON tasks (user_id,status,due_at);
      CREATE INDEX idx_tasks_active_user_created ON tasks (user_id,created_at,id) WHERE deleted_at IS NULL AND archived_at IS NULL;
      CREATE TABLE task_checklist_items (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        content varchar(200) NOT NULL CHECK (length(trim(content)) > 0),
        position integer NOT NULL,
        is_done boolean NOT NULL DEFAULT false,
        completed_at timestamptz NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX idx_task_checklist_task_position ON task_checklist_items (task_id,position);
      CREATE TABLE task_reminders (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        kind varchar(16) NOT NULL CHECK (kind IN ('BEFORE_DUE','AT')),
        offset_minutes integer NULL CHECK (offset_minutes BETWEEN 0 AND 525600),
        remind_at timestamptz NULL,
        scheduled_at timestamptz NOT NULL,
        revision integer NOT NULL DEFAULT 1,
        status varchar(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','SENT','CANCELLED')),
        is_current boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX idx_task_reminders_status_scheduled ON task_reminders (status,scheduled_at);
      CREATE INDEX idx_task_reminders_task_current ON task_reminders (task_id,is_current);
      CREATE TABLE task_history (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        actor_id uuid NULL REFERENCES users(id) ON DELETE SET NULL,
        change_type varchar(20) NOT NULL,
        before_data jsonb NULL,
        after_data jsonb NOT NULL,
        reason text NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX idx_task_history_task_created ON task_history (task_id,created_at);
      ALTER TABLE notifications ADD COLUMN task_id uuid NULL REFERENCES tasks(id) ON DELETE SET NULL;
      ALTER TABLE notifications DROP CONSTRAINT "CHK_notifications_type";
      ALTER TABLE notifications ADD CONSTRAINT "CHK_notifications_type" CHECK (type IN ('BEFORE_LESSON','CONFIRM_LESSON','BILLING','DEBT','TASK_REMINDER'));
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM notifications WHERE type = 'TASK_REMINDER';
      ALTER TABLE notifications DROP CONSTRAINT "CHK_notifications_type";
      ALTER TABLE notifications ADD CONSTRAINT "CHK_notifications_type" CHECK (type IN ('BEFORE_LESSON','CONFIRM_LESSON','BILLING','DEBT'));
      ALTER TABLE notifications DROP COLUMN task_id;
      DROP TABLE task_history, task_reminders, task_checklist_items, tasks;
    `);
  }
}

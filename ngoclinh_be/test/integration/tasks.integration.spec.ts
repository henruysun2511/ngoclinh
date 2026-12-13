import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import { AppConfig } from '@/config/app.config';
import { CreateTasks1797175000000 } from '@/database/migrations/1797175000000-CreateTasks';
import { Task } from '@/modules/tasks/entities/task.entity';
import { TaskChecklistItem } from '@/modules/tasks/entities/task-checklist-item.entity';
import { TaskReminder } from '@/modules/tasks/entities/task-reminder.entity';
import { TaskHistory } from '@/modules/tasks/entities/task-history.entity';
import { Notification } from '@/modules/notifications/entities/notification.entity';
import { NotificationWriterService } from '@/modules/notifications/services/notification-writer.service';
import { User } from '@/modules/users/entities/user.entity';
import { Student } from '@/modules/students/entities/student.entity';
import { Lesson } from '@/modules/schedule/entities/lesson.entity';
import { TasksService } from '@/modules/tasks/services/tasks.service';
import { TaskRemindersService } from '@/modules/tasks/services/task-reminders.service';
import {
  TaskDueKind,
  TaskReminderKind,
  TaskStatus,
} from '@/modules/tasks/constants/tasks.constant';
import { TaskQueryDto } from '@/modules/tasks/dto/request/tasks.dto';

dotenv.config();
jest.setTimeout(45000);
const databaseDescribe =
  process.env.RUN_TASKS_DB_TESTS === '1' ? describe : describe.skip;

// All writes are confined to a unique throwaway schema. The application's tables/data are never migrated here.
databaseDescribe('Tasks against PostgreSQL in an isolated schema', () => {
  const schema = `tasks_verify_${randomUUID().replace(/-/g, '')}`;
  let admin: DataSource;
  let db: DataSource;
  let tasks: TasksService;
  let worker: TaskRemindersService;
  const owner = randomUUID();
  const other = randomUUID();
  const student = randomUUID();
  const otherStudent = randomUUID();
  const query = (input = {}) => Object.assign(new TaskQueryDto(), input);
  const create = (input = {}) =>
    tasks.create(owner, {
      request_key: randomUUID(),
      title: 'Test task',
      ...input,
    });

  beforeAll(async () => {
    const connection = {
      type: 'postgres' as const,
      host: AppConfig.DB_HOST,
      port: AppConfig.DB_PORT,
      database: AppConfig.DB_NAME,
      username: AppConfig.DB_USER,
      password: AppConfig.DB_PASS,
      ssl: AppConfig.DB_SSL_OPTIONS,
      logging: false as const,
    };
    admin = await new DataSource(connection).initialize();
    if (!/^tasks_verify_[a-f0-9]{32}$/.test(schema))
      throw new Error('Invalid test namespace');
    await admin.query(`CREATE SCHEMA "${schema}"`);
    for (const table of ['users', 'students', 'lessons', 'notifications'])
      await admin.query(
        `CREATE TABLE "${schema}"."${table}" (LIKE public."${table}" INCLUDING ALL)`,
      );
    // Reconstruct the pre-task notification shape even when the app migration is already deployed.
    await admin.query(
      `ALTER TABLE "${schema}".notifications DROP COLUMN IF EXISTS task_id`,
    );
    await admin.query(
      `ALTER TABLE "${schema}".notifications DROP CONSTRAINT "CHK_notifications_type"`,
    );
    await admin.query(
      `ALTER TABLE "${schema}".notifications ADD CONSTRAINT "CHK_notifications_type" CHECK (type IN ('BEFORE_LESSON','CONFIRM_LESSON','BILLING','DEBT'))`,
    );
    db = await new DataSource({
      ...connection,
      schema,
      entities: [
        Task,
        TaskChecklistItem,
        TaskReminder,
        TaskHistory,
        Notification,
        User,
        Student,
        Lesson,
      ],
      extra: { options: `-c search_path=${schema},public` },
      invalidWhereValuesBehavior: { null: 'throw', undefined: 'throw' },
    }).initialize();
    const runner = db.createQueryRunner();
    await runner.connect();
    try {
      await runner.startTransaction();
      await runner.query(`SET LOCAL search_path TO "${schema}", public`);
      if (
        (await runner.query('SELECT current_schema() AS name'))[0].name !==
        schema
      )
        throw new Error('Test schema was not selected');
      await new CreateTasks1797175000000().up(runner);
      await runner.commitTransaction();
    } catch (error) {
      if (runner.isTransactionActive) await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
    for (const id of [owner, other])
      await db.query(
        `INSERT INTO "${schema}".users(id,login_email,password_hash,role,full_name,is_active) VALUES($1,$2,$3,$4,$5,true)`,
        [id, `${id}@example.com`, 'test-only', 'tutor', 'Test tutor'],
      );
    await db.query(
      `INSERT INTO "${schema}".students(id,user_id,full_name) VALUES($1,$2,$3),($4,$5,$6)`,
      [student, owner, 'Owner student', otherStudent, other, 'Other student'],
    );
    tasks = new TasksService(db);
    worker = new TaskRemindersService(db, new NotificationWriterService(db));
  }, 60000);

  afterAll(async () => {
    if (db?.isInitialized) await db.destroy();
    if (admin?.isInitialized) {
      if (/^tasks_verify_[a-f0-9]{32}$/.test(schema))
        await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      await admin.destroy();
    }
  }, 30000);

  it('applies the migration and deduplicates concurrent creation requests', async () => {
    const input = { request_key: randomUUID(), title: 'Idempotent task' };
    const results = await Promise.all([
      tasks.create(owner, input),
      tasks.create(owner, input),
    ]);
    expect(results[0].id).toBe(results[1].id);
    await expect(
      tasks.create(owner, { ...input, title: 'Different payload' }),
    ).rejects.toMatchObject({ code: 'TASKS_REQUEST_CONFLICT' });
  });

  it('isolates ownership for list/detail/mutations and linked students', async () => {
    const task = await create({ student_id: student });
    await expect(tasks.detail(other, task.id)).rejects.toMatchObject({
      code: 'TASKS_NOT_FOUND',
    });
    await expect(
      tasks.update(other, task.id, {
        row_version: task.row_version,
        title: 'Hijacked',
      }),
    ).rejects.toMatchObject({ code: 'TASKS_NOT_FOUND' });
    await expect(create({ student_id: otherStudent })).rejects.toMatchObject({
      code: 'TASKS_INVALID_LINK',
    });
    expect((await tasks.list(other, query())).total).toBe(0);
  });

  it('rejects stale concurrent writes and atomically records the successful mutation', async () => {
    const task = await create();
    const results = await Promise.allSettled([
      tasks.update(owner, task.id, {
        row_version: task.row_version,
        title: 'First writer',
      }),
      tasks.update(owner, task.id, {
        row_version: task.row_version,
        title: 'Second writer',
      }),
    ]);
    expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(
      1,
    );
    expect(results.find((item) => item.status === 'rejected')).toMatchObject({
      reason: { code: 'TASKS_VERSION_CONFLICT' },
    });
    expect((await tasks.history(owner, task.id, query())).total).toBe(2);
  });

  it('retains checklist independence and requires confirmation to complete unfinished work', async () => {
    const task = await create({
      checklist: [{ content: 'First', is_done: false }],
    });
    await expect(
      tasks.changeStatus(owner, task.id, {
        row_version: task.row_version,
        status: TaskStatus.DONE,
      }),
    ).rejects.toMatchObject({ code: 'TASKS_INCOMPLETE_CHECKLIST' });
    const done = await tasks.changeStatus(owner, task.id, {
      row_version: task.row_version,
      status: TaskStatus.DONE,
      confirm_incomplete: true,
    });
    expect(done.checklist[0].is_done).toBe(false);
    expect(done.completed_at).not.toBeNull();
    const reopened = await tasks.changeStatus(owner, task.id, {
      row_version: done.row_version,
      status: TaskStatus.TODO,
      reason: 'More work',
    });
    expect(reopened.completed_at).toBeNull();
    const ticked = await tasks.checklist(owner, task.id, reopened.row_version, [
      { id: reopened.checklist[0].id, content: 'First', is_done: true },
    ]);
    expect(ticked.status).toBe('TODO');
    expect(ticked.row_version).toBe(reopened.row_version + 1);
  });

  it('does not mutate on rejected reminders and preserves a date-only deadline', async () => {
    const task = await create({
      due_kind: TaskDueKind.DATE,
      due_date: '2035-01-15',
    });
    expect(task.due_at?.toISOString()).toBe('2035-01-15T16:59:59.999Z');
    await expect(
      tasks.update(owner, task.id, {
        row_version: task.row_version,
        title: 'Must roll back',
        reminders: [
          { kind: TaskReminderKind.AT, remind_at: '2000-01-01T00:00:00Z' },
        ],
      }),
    ).rejects.toMatchObject({ code: 'TASKS_REMINDER_IN_PAST' });
    expect((await tasks.detail(owner, task.id)).title).toBe('Test task');
  });

  it('handles multiple workers, changing deadlines, pausing and soft deletion safely', async () => {
    const task = await create({
      reminders: [
        {
          kind: TaskReminderKind.AT,
          remind_at: new Date(Date.now() + 3600000).toISOString(),
        },
      ],
    });
    await db
      .getRepository(TaskReminder)
      .update(
        { task_id: task.id },
        { scheduled_at: new Date(Date.now() - 1000) },
      );
    await Promise.all([worker.deliverDue(), worker.deliverDue()]);
    expect(
      await db.getRepository(Notification).countBy({ task_id: task.id }),
    ).toBe(1);
    const updated = await tasks.reminders(owner, task.id, task.row_version, [
      {
        kind: TaskReminderKind.AT,
        remind_at: new Date(Date.now() + 7200000).toISOString(),
      },
    ]);
    const paused = await tasks.changeStatus(owner, task.id, {
      row_version: updated.row_version,
      status: TaskStatus.PAUSED,
      reason: 'Later',
    });
    expect(paused.reminders.every((item) => item.status === 'CANCELLED')).toBe(
      true,
    );
    await tasks.remove(owner, task.id, paused.row_version, true);
    await expect(tasks.detail(owner, task.id)).rejects.toMatchObject({
      code: 'TASKS_NOT_FOUND',
    });
    expect(
      await db.getRepository(Student).exist({ where: { id: student } }),
    ).toBe(true);
  });

  it('returns totals over the entire filtered set and independently paginates columns', async () => {
    for (let i = 0; i < 3; i++) await create({ title: `Filter-specific ${i}` });
    const filter = query({ q: 'Filter-specific', page_size: 1 });
    expect((await tasks.list(owner, filter)).items).toHaveLength(1);
    expect((await tasks.summary(owner, filter)).total).toBe(3);
    const board = await tasks.board(owner, filter);
    expect(board.TODO.total).toBe(3);
    expect(board.DONE.total).toBe(0);
  });
});

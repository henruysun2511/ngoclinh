import { HttpStatus, Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { DataSource, EntityManager, In } from 'typeorm';
import { PaginatedResponse } from '../../../common/response/paginated-response';
import { Lesson } from '../../schedule/entities/lesson.entity';
import { Student } from '../../students/entities/student.entity';
import {
  ACTIVE_TASK_STATUSES,
  TaskCategory,
  TaskDueKind,
  TaskPriority,
  TaskStatus,
} from '../constants/tasks.constant';
import {
  CreateTaskDto,
  TaskChecklistInput,
  TaskQueryDto,
  TaskReminderInput,
  TaskStatusDto,
  UpdateTaskDto,
} from '../dto/request/tasks.dto';
import { TaskChecklistItem } from '../entities/task-checklist-item.entity';
import { TaskHistory } from '../entities/task-history.entity';
import { TaskReminder } from '../entities/task-reminder.entity';
import { Task } from '../entities/task.entity';
import {
  assertTaskTransition,
  localTaskDate,
  resolveTaskDue,
  resolveTaskReminder,
  taskError,
} from './task-rules';

@Injectable()
export class TasksService {
  constructor(private readonly dataSource: DataSource) {}

  private publicTask(task: Task) {
    return { ...task, creation_hash: undefined, request_key: undefined };
  }

  private baseQuery(userId: string, query: TaskQueryDto) {
    if (query.from && query.to && query.from > query.to)
      taskError('Ngày bắt đầu bộ lọc phải trước ngày kết thúc.');
    const qb = this.dataSource
      .getRepository(Task)
      .createQueryBuilder('t')
      .where('t.user_id = :userId', { userId })
      .andWhere('t.deleted_at IS NULL AND t.archived_at IS NULL');
    if (query.q)
      qb.andWhere(
        "(t.title ILIKE :q ESCAPE '!' OR t.description ILIKE :q ESCAPE '!')",
        { q: `%${query.q.replace(/[!%_]/g, '!$&')}%` },
      );
    for (const key of [
      'status',
      'priority',
      'category',
      'student_id',
      'source',
    ] as const) {
      if (query[key]) qb.andWhere(`t.${key} = :${key}`, { [key]: query[key] });
    }
    if (query.from)
      qb.andWhere('t.due_at >= :from', {
        from: `${query.from}T00:00:00+07:00`,
      });
    if (query.to)
      qb.andWhere('t.due_at <= :to', { to: `${query.to}T23:59:59.999+07:00` });
    const today = localTaskDate();
    const midnight = new Date(`${today}T00:00:00+07:00`);
    const tomorrow = new Date(midnight.getTime() + 86400000);
    if (query.scope)
      qb.andWhere('t.status NOT IN (:...terminal)', {
        terminal: [TaskStatus.DONE, TaskStatus.CANCELLED],
      });
    if (query.scope === 'overdue')
      qb.andWhere('t.due_at < :now', { now: new Date() });
    if (query.scope === 'today')
      qb.andWhere('t.due_at >= :scopeNow AND t.due_at < :tomorrow', {
        scopeNow: new Date(),
        tomorrow,
      });
    if (query.scope === 'upcoming')
      qb.andWhere('t.due_at >= :tomorrow AND t.due_at < :weekEnd', {
        tomorrow,
        weekEnd: new Date(tomorrow.getTime() + 7 * 86400000),
      });
    if (query.scope === 'undated') qb.andWhere('t.due_at IS NULL');
    return qb;
  }

  async list(userId: string, query: TaskQueryDto) {
    const qb = this.baseQuery(userId, query)
      .leftJoin(Student, 's', 's.id = t.student_id AND s.user_id = t.user_id')
      .addSelect('s.full_name', 'student_name')
      .addSelect(
        (sub) =>
          sub
            .select('COUNT(*)::int')
            .from(TaskChecklistItem, 'c')
            .where('c.task_id = t.id'),
        'checklist_total',
      )
      .addSelect(
        (sub) =>
          sub
            .select('COUNT(*)::int')
            .from(TaskChecklistItem, 'c')
            .where('c.task_id = t.id AND c.is_done = true'),
        'checklist_done',
      );
    const total = await qb.getCount();
    const order = query.order ?? 'ASC';
    if (!query.sort || query.sort === 'priority') {
      qb.addSelect(
        "CASE t.priority WHEN 'URGENT' THEN 0 WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END",
        'priority_rank',
      )
        .orderBy('priority_rank', order)
        .addOrderBy('t.due_at', 'ASC', 'NULLS LAST');
    } else
      qb.orderBy(
        `t.${query.sort}`,
        order,
        query.sort === 'due_at' ? 'NULLS LAST' : undefined,
      );
    const { entities, raw } = await qb
      .addOrderBy('t.id', 'ASC')
      .offset(query.skip)
      .limit(query.page_size)
      .getRawAndEntities();
    const items = entities.map((task, index) => ({
      ...this.publicTask(task),
      student_name: raw[index].student_name as string | null,
      checklist_total: Number(raw[index].checklist_total),
      checklist_done: Number(raw[index].checklist_done),
      is_overdue: Boolean(
        task.due_at &&
          task.due_at < new Date() &&
          ![TaskStatus.DONE, TaskStatus.CANCELLED].includes(task.status),
      ),
    }));
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  async summary(userId: string, query: TaskQueryDto) {
    const today = localTaskDate();
    const row = await this.baseQuery(userId, query)
      .select('COUNT(*)::int', 'total')
      .addSelect("COUNT(*) FILTER (WHERE t.status = 'TODO')::int", 'todo')
      .addSelect(
        "COUNT(*) FILTER (WHERE t.status = 'IN_PROGRESS')::int",
        'in_progress',
      )
      .addSelect("COUNT(*) FILTER (WHERE t.status = 'DONE')::int", 'done')
      .addSelect("COUNT(*) FILTER (WHERE t.status = 'PAUSED')::int", 'paused')
      .addSelect(
        "COUNT(*) FILTER (WHERE t.due_at < :summaryNow AND t.status NOT IN ('DONE','CANCELLED'))::int",
        'overdue',
      )
      .addSelect(
        "COUNT(*) FILTER (WHERE t.due_date = :summaryToday AND t.status NOT IN ('DONE','CANCELLED'))::int",
        'today',
      )
      .addSelect(
        "COUNT(*) FILTER (WHERE t.due_at IS NULL AND t.status NOT IN ('DONE','CANCELLED'))::int",
        'undated',
      )
      .setParameters({ summaryNow: new Date(), summaryToday: today })
      .getRawOne<Record<string, number>>();
    return row!;
  }

  async board(userId: string, query: TaskQueryDto) {
    const statuses = query.status ? [query.status] : Object.values(TaskStatus);
    return Object.fromEntries(
      await Promise.all(
        statuses.map(async (status) => [
          status,
          await this.list(
            userId,
            Object.assign(new TaskQueryDto(), query, { status }),
          ),
        ]),
      ),
    );
  }

  private async findOwned(
    manager: EntityManager,
    userId: string,
    id: string,
    lock = false,
  ) {
    const qb = manager
      .getRepository(Task)
      .createQueryBuilder('t')
      .where('t.id = :id AND t.user_id = :userId', { id, userId })
      .andWhere('t.deleted_at IS NULL AND t.archived_at IS NULL');
    if (lock) qb.setLock('pessimistic_write');
    const task = await qb.getOne();
    if (!task)
      taskError(
        'Không tìm thấy công việc hoặc công việc không còn khả dụng.',
        'TASKS_NOT_FOUND',
        HttpStatus.NOT_FOUND,
      );
    return task;
  }

  async detail(userId: string, id: string) {
    const task = await this.findOwned(this.dataSource.manager, userId, id);
    const [checklist, reminders, student, lesson] = await Promise.all([
      this.dataSource
        .getRepository(TaskChecklistItem)
        .find({ where: { task_id: id }, order: { position: 'ASC' } }),
      this.dataSource
        .getRepository(TaskReminder)
        .find({
          where: { task_id: id, is_current: true },
          order: { scheduled_at: 'ASC' },
        }),
      task.student_id
        ? this.dataSource
            .getRepository(Student)
            .findOneBy({ id: task.student_id, user_id: userId })
        : null,
      task.lesson_id
        ? this.dataSource
            .getRepository(Lesson)
            .findOneBy({ id: task.lesson_id, user_id: userId })
        : null,
    ]);
    return {
      ...this.publicTask(task),
      student_name: student?.full_name ?? null,
      student: student
        ? { id: student.id, full_name: student.full_name }
        : null,
      lesson: lesson
        ? {
            id: lesson.id,
            start_at: lesson.start_at,
            end_at: lesson.end_at,
            status: lesson.status,
          }
        : null,
      checklist,
      reminders,
      checklist_total: checklist.length,
      checklist_done: checklist.filter((item) => item.is_done).length,
      is_overdue: Boolean(
        task.due_at &&
          task.due_at < new Date() &&
          ![TaskStatus.DONE, TaskStatus.CANCELLED].includes(task.status),
      ),
    };
  }

  async history(userId: string, id: string, query: TaskQueryDto) {
    await this.findOwned(this.dataSource.manager, userId, id);
    const [items, total] = await this.dataSource
      .getRepository(TaskHistory)
      .findAndCount({
        where: { task_id: id },
        order: { created_at: 'DESC', id: 'DESC' },
        skip: query.skip,
        take: query.page_size,
      });
    return PaginatedResponse.of(items, total, query.page, query.page_size);
  }

  private async validateLinks(
    manager: EntityManager,
    userId: string,
    studentId: string | null,
    lessonId: string | null,
  ) {
    let resolvedStudentId = studentId;
    if (lessonId) {
      const lesson = await manager
        .getRepository(Lesson)
        .findOneBy({ id: lessonId, user_id: userId });
      if (!lesson || (studentId && studentId !== lesson.student_id))
        taskError(
          'Buổi học không hợp lệ hoặc không thuộc học sinh đã chọn.',
          'TASKS_INVALID_LINK',
        );
      resolvedStudentId = lesson.student_id;
    }
    if (
      resolvedStudentId &&
      !(await manager
        .getRepository(Student)
        .exist({ where: { id: resolvedStudentId, user_id: userId } }))
    )
      taskError(
        'Học sinh không thuộc tài khoản hiện tại.',
        'TASKS_INVALID_LINK',
      );
    return resolvedStudentId;
  }

  private assertDates(task: Task, allowPast: boolean, checkPast: boolean) {
    if (task.start_date && task.due_date && task.start_date > task.due_date)
      taskError('Thời hạn không được trước ngày bắt đầu.');
    if (checkPast && task.due_at && task.due_at < new Date() && !allowPast)
      taskError(
        'Thời hạn đã qua. Vui lòng xác nhận nếu vẫn muốn lưu.',
        'TASKS_PAST_DUE_CONFIRMATION',
      );
  }

  private async writeHistory(
    manager: EntityManager,
    task: Task,
    userId: string,
    type: string,
    before: Record<string, unknown> | null,
    extra: Record<string, unknown> = {},
    reason?: string,
  ) {
    await manager
      .getRepository(TaskHistory)
      .save({
        task_id: task.id,
        actor_id: userId,
        change_type: type,
        before_data: before,
        after_data: { ...this.publicTask(task), ...extra },
        reason: reason ?? null,
      });
  }

  private async replaceChecklist(
    manager: EntityManager,
    taskId: string,
    items: TaskChecklistInput[],
  ) {
    const repo = manager.getRepository(TaskChecklistItem);
    const old = await repo.findBy({ task_id: taskId });
    const ids = items.flatMap((item) => (item.id ? [item.id] : []));
    if (
      new Set(ids).size !== ids.length ||
      ids.some((id) => !old.some((item) => item.id === id))
    )
      taskError('Mục checklist không hợp lệ.');
    const next = items.map((item, position) => {
      const previous = old.find((entry) => entry.id === item.id);
      const isDone = item.is_done ?? false;
      return repo.create({
        ...previous,
        task_id: taskId,
        content: item.content,
        position,
        is_done: isDone,
        completed_at: isDone ? (previous?.completed_at ?? new Date()) : null,
      });
    });
    const removed = old.filter((item) => !ids.includes(item.id));
    if (removed.length)
      await repo.delete({ id: In(removed.map((item) => item.id)) });
    if (next.length) await repo.save(next);
    return { old, next };
  }

  private async replaceReminders(
    manager: EntityManager,
    task: Task,
    inputs: TaskReminderInput[],
  ) {
    const repo = manager.getRepository(TaskReminder);
    const current = await repo.findBy({ task_id: task.id, is_current: true });
    const resolved = inputs.map((input) =>
      resolveTaskReminder(input, task.due_at),
    );
    const keys = resolved.map((item) => item.scheduled_at.toISOString());
    if (new Set(keys).size !== keys.length)
      taskError('Các mốc nhắc không được trùng nhau.');
    await repo.update(
      { task_id: task.id, is_current: true, status: 'PENDING' },
      { status: 'CANCELLED' },
    );
    await repo.update(
      { task_id: task.id, is_current: true },
      { is_current: false },
    );
    if (resolved.length)
      await repo.save(
        resolved.map((item) =>
          repo.create({
            ...item,
            task_id: task.id,
            revision:
              Math.max(0, ...current.map((entry) => entry.revision)) + 1,
            status: ACTIVE_TASK_STATUSES.includes(task.status)
              ? 'PENDING'
              : 'CANCELLED',
            is_current: true,
          }),
        ),
      );
  }

  async create(userId: string, dto: CreateTaskDto) {
    const normalized = {
      title: dto.title,
      description: dto.description ?? '',
      status: dto.status ?? TaskStatus.TODO,
      priority: dto.priority ?? TaskPriority.MEDIUM,
      category: dto.category ?? TaskCategory.OTHER,
      start_date: dto.start_date ?? null,
      due_kind: dto.due_kind ?? TaskDueKind.NONE,
      due_date: dto.due_date ?? null,
      due_at: dto.due_at ?? null,
      student_id: dto.student_id ?? null,
      lesson_id: dto.lesson_id ?? null,
      checklist: dto.checklist ?? [],
      reminders: dto.reminders ?? [],
    };
    const hash = createHash('sha256')
      .update(JSON.stringify(normalized))
      .digest('hex');
    const id = await this.dataSource.transaction(async (manager) => {
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
        [`task:${userId}:${dto.request_key}`],
      );
      const repo = manager.getRepository(Task);
      const existing = await repo.findOneBy({
        user_id: userId,
        request_key: dto.request_key,
      });
      if (existing) {
        if (existing.creation_hash !== hash)
          taskError(
            'Khóa tạo công việc đã được dùng cho nội dung khác.',
            'TASKS_REQUEST_CONFLICT',
            HttpStatus.CONFLICT,
          );
        if (existing.deleted_at || existing.archived_at)
          taskError(
            'Công việc đã tạo trước đó không còn hoạt động.',
            'TASKS_REQUEST_CONFLICT',
            HttpStatus.CONFLICT,
          );
        return existing.id;
      }
      const studentId = await this.validateLinks(
        manager,
        userId,
        normalized.student_id,
        normalized.lesson_id,
      );
      const task = repo.create({
        ...normalized,
        ...resolveTaskDue(
          normalized.due_kind,
          normalized.due_date,
          normalized.due_at,
        ),
        user_id: userId,
        student_id: studentId,
        request_key: dto.request_key,
        creation_hash: hash,
        source: 'MANUAL',
        completed_at: null,
        archived_at: null,
        deleted_at: null,
      });
      this.assertDates(task, dto.allow_past_due === true, true);
      await repo.save(task);
      await this.replaceChecklist(manager, task.id, normalized.checklist);
      await this.replaceReminders(manager, task, normalized.reminders);
      await this.writeHistory(manager, task, userId, 'CREATE', null, {
        checklist: normalized.checklist,
        reminders: normalized.reminders,
      });
      return task.id;
    });
    return this.detail(userId, id);
  }

  private async mutate(
    userId: string,
    id: string,
    version: number,
    type: string,
    action: (
      task: Task,
      manager: EntityManager,
    ) => Promise<{
      skip?: boolean;
      reason?: string;
      before?: Record<string, unknown>;
      after?: Record<string, unknown>;
    } | void>,
  ) {
    await this.dataSource.transaction(async (manager) => {
      const task = await this.findOwned(manager, userId, id, true);
      if (task.row_version !== version)
        taskError(
          'Công việc vừa được thay đổi ở nơi khác. Hãy tải lại trước khi lưu.',
          'TASKS_VERSION_CONFLICT',
          HttpStatus.CONFLICT,
        );
      const before = this.publicTask(task);
      const audit = await action(task, manager);
      if (audit?.skip) return;
      // A checklist/reminder-only change must also increment the aggregate version.
      await manager
        .getRepository(Task)
        .update(
          { id, user_id: userId, row_version: version },
          { ...task, row_version: version + 1, updated_at: new Date() },
        );
      task.row_version = version + 1;
      await this.writeHistory(
        manager,
        task,
        userId,
        type,
        { ...before, ...audit?.before },
        audit?.after,
        audit?.reason,
      );
    });
  }

  async update(userId: string, id: string, dto: UpdateTaskDto) {
    await this.mutate(
      userId,
      id,
      dto.row_version,
      'UPDATE',
      async (task, manager) => {
        for (const key of [
          'title',
          'priority',
          'category',
          'due_kind',
        ] as const)
          if (dto[key] === null)
            taskError('Trường bắt buộc không được để trống.');
        const requestedDue =
          dto.due_kind !== undefined ||
          dto.due_date !== undefined ||
          dto.due_at !== undefined;
        const nextDue = requestedDue
          ? resolveTaskDue(
              dto.due_kind ?? task.due_kind,
              dto.due_date === undefined ? task.due_date : dto.due_date,
              dto.due_at === undefined ? task.due_at : dto.due_at,
            )
          : null;
        const changedDue = Boolean(
          nextDue &&
            (nextDue.due_kind !== task.due_kind ||
              nextDue.due_at?.getTime() !== task.due_at?.getTime()),
        );
        const currentReminders = await manager
          .getRepository(TaskReminder)
          .findBy({ task_id: id, is_current: true });
        Object.assign(task, {
          title: dto.title ?? task.title,
          description: dto.description ?? task.description,
          priority: dto.priority ?? task.priority,
          category: dto.category ?? task.category,
          start_date:
            dto.start_date === undefined ? task.start_date : dto.start_date,
        });
        if (nextDue) Object.assign(task, nextDue);
        task.student_id = await this.validateLinks(
          manager,
          userId,
          dto.student_id === undefined ? task.student_id : dto.student_id,
          dto.lesson_id === undefined ? task.lesson_id : dto.lesson_id,
        );
        if (dto.lesson_id !== undefined) task.lesson_id = dto.lesson_id;
        this.assertDates(task, dto.allow_past_due === true, changedDue);
        let checklistAudit;
        if (dto.checklist !== undefined) {
          if (!Array.isArray(dto.checklist))
            taskError('Checklist không hợp lệ.');
          checklistAudit = await this.replaceChecklist(
            manager,
            id,
            dto.checklist,
          );
        }
        if (dto.reminders !== undefined) {
          if (!Array.isArray(dto.reminders))
            taskError('Lịch nhắc không hợp lệ.');
          await this.replaceReminders(manager, task, dto.reminders);
        } else if (changedDue && currentReminders.length) {
          await this.replaceReminders(
            manager,
            task,
            currentReminders
              .filter((item) => item.status !== 'SENT')
              .map((item) => ({
                kind: item.kind,
                offset_minutes: item.offset_minutes ?? undefined,
                remind_at: item.remind_at?.toISOString(),
              })),
          );
        }
        return {
          before: {
            checklist: checklistAudit?.old,
            reminders: currentReminders,
          },
          after: {
            checklist: checklistAudit?.next,
            reminders: await manager
              .getRepository(TaskReminder)
              .findBy({ task_id: id, is_current: true }),
          },
        };
      },
    );
    return this.detail(userId, id);
  }

  async changeStatus(userId: string, id: string, dto: TaskStatusDto) {
    await this.mutate(
      userId,
      id,
      dto.row_version,
      'STATUS',
      async (task, manager) => {
        assertTaskTransition(task.status, dto.status, dto.reason);
        if (task.status === dto.status) return { skip: true };
        if (
          dto.status === TaskStatus.DONE &&
          !dto.confirm_incomplete &&
          (await manager
            .getRepository(TaskChecklistItem)
            .exist({ where: { task_id: id, is_done: false } }))
        )
          taskError(
            'Checklist còn mục chưa hoàn thành. Vui lòng xác nhận.',
            'TASKS_INCOMPLETE_CHECKLIST',
          );
        task.status = dto.status;
        task.completed_at = dto.status === TaskStatus.DONE ? new Date() : null;
        const repo = manager.getRepository(TaskReminder);
        if (!ACTIVE_TASK_STATUSES.includes(dto.status))
          await repo.update(
            { task_id: id, is_current: true, status: 'PENDING' },
            { status: 'CANCELLED' },
          );
        else {
          const reminders = await repo.findBy({
            task_id: id,
            is_current: true,
            status: 'CANCELLED',
          });
          for (const reminder of reminders)
            if (reminder.scheduled_at > new Date())
              await repo.update(reminder.id, {
                status: 'PENDING',
                revision: reminder.revision + 1,
              });
        }
        return { reason: dto.reason };
      },
    );
    return this.detail(userId, id);
  }

  async remove(
    userId: string,
    id: string,
    version: number,
    confirmed: boolean,
  ) {
    if (!confirmed) taskError('Vui lòng xác nhận xóa công việc.');
    await this.mutate(userId, id, version, 'DELETE', async (task, manager) => {
      task.deleted_at = new Date();
      await manager
        .getRepository(TaskReminder)
        .update({ task_id: id, status: 'PENDING' }, { status: 'CANCELLED' });
    });
    return { deleted: true };
  }

  async checklist(
    userId: string,
    id: string,
    version: number,
    items: TaskChecklistInput[],
  ) {
    return this.update(userId, id, { row_version: version, checklist: items });
  }

  async reminders(
    userId: string,
    id: string,
    version: number,
    reminders: TaskReminderInput[],
  ) {
    return this.update(userId, id, { row_version: version, reminders });
  }
}

import { expect, test } from '@playwright/test';
import { testSession, tutorProfile } from '../fixtures/session';
import type {
  TaskDetail,
  TaskInput,
  TaskQuery,
} from '@/features/tasks/types/tasks.types';

test('task lifecycle works across dialogs, checklist, Kanban and mobile', async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const tasks: TaskDetail[] = [];
  let sequence = 0;
  let failNextStatus = false;
  const makeTask = (input: TaskInput): TaskDetail => ({
    id: `00000000-0000-4000-8000-${String(++sequence).padStart(12, '0')}`,
    ...input,
    student_name: null,
    source: 'MANUAL',
    status: 'TODO',
    completed_at: null,
    row_version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    checklist: (input.checklist ?? []).map((item, position) => ({
      ...item,
      id: `item-${position}`,
      position,
      completed_at: null,
    })),
    reminders: [],
    student: null,
    lesson: null,
    checklist_total: input.checklist?.length ?? 0,
    checklist_done: 0,
    is_overdue: false,
  });
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace('/api/v1', '');
    const headers = {
      'Access-Control-Allow-Origin': new URL(baseURL!).origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'content-type,authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    };
    const reply = (data: unknown, status = 200) =>
      route.fulfill({ status, headers, json: { success: status < 400, data } });
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    if (path === '/auth/refresh') return reply(testSession);
    if (path === '/users/me') return reply(tutorProfile);
    if (path === '/students')
      return reply({ items: [], total: 0, page: 1, page_size: 20 });
    if (path.includes('unread-count'))
      return reply({ count: 0, unread_count: 0 });
    if (!path.startsWith('/tasks')) return reply([]);
    const parts = path.split('/').filter(Boolean);
    const params = Object.fromEntries(url.searchParams) as TaskQuery;
    const filtered = tasks.filter(
      (task) =>
        (!params.status || task.status === params.status) &&
        (!params.q || task.title.includes(params.q)) &&
        (!params.scope ||
          (!['DONE', 'CANCELLED'].includes(task.status) &&
            (params.scope === 'undated'
              ? !task.due_at
              : Boolean(task.due_at)))),
    );
    if (path === '/tasks/summary')
      return reply({
        total: filtered.length,
        todo: filtered.filter((item) => item.status === 'TODO').length,
        in_progress: filtered.filter((item) => item.status === 'IN_PROGRESS')
          .length,
        done: filtered.filter((item) => item.status === 'DONE').length,
        paused: 0,
        overdue: 0,
        today: 0,
        undated: filtered.filter((item) => !item.due_at).length,
      });
    if (path === '/tasks' && request.method() === 'GET')
      return reply({
        items: filtered,
        total: filtered.length,
        page: 1,
        page_size: 12,
      });
    if (path === '/tasks' && request.method() === 'POST') {
      const input = request.postDataJSON();
      expect(input.request_key).toMatch(/^[a-f0-9-]{36}$/);
      const task = makeTask(input);
      tasks.push(task);
      return reply(task, 201);
    }
    const task = tasks.find((item) => item.id === parts[1]);
    if (!task) return reply(null, 404);
    if (parts[2] === 'history')
      return reply({ items: [], total: 0, page: 1, page_size: 10 });
    if (request.method() === 'GET') return reply(task);
    const input = request.postDataJSON();
    expect(input.row_version).toBe(task.row_version);
    if (request.method() === 'DELETE') {
      expect(input.confirmed).toBe(true);
      tasks.splice(tasks.indexOf(task), 1);
      return reply({ deleted: true });
    }
    if (parts[2] === 'status') {
      if (failNextStatus) {
        failNextStatus = false;
        return route.fulfill({
          status: 409,
          headers,
          json: {
            code: 'TASKS_VERSION_CONFLICT',
            message: 'Công việc vừa thay đổi. Hãy tải lại.',
          },
        });
      }
      if (task.status === 'DONE')
        expect(input.reason).toBe('Cần bổ sung bài tập');
      task.status = input.status;
      task.completed_at =
        input.status === 'DONE' ? new Date().toISOString() : null;
    } else if (input.checklist) {
      task.checklist = input.checklist;
      task.checklist_done = task.checklist.filter(
        (item) => item.is_done,
      ).length;
    }
    task.row_version++;
    return reply(task);
  });

  await page.goto('/tasks?view=board');
  await page.getByRole('button', { name: 'Thêm việc', exact: true }).click();
  const form = page.getByRole('dialog', {
    name: 'Một việc mới, một bước tiến',
  });
  await form
    .getByLabel('Tên công việc', { exact: true })
    .fill('Chuẩn bị giáo án kiểm thử');
  await form.locator('summary').filter({ hasText: 'Checklist' }).click();
  await form.getByRole('button', { name: 'Thêm mục', exact: true }).click();
  await form.getByLabel('Nội dung mục 1').fill('Soạn bài tập');
  await form
    .getByRole('button', { name: 'Thêm công việc', exact: true })
    .click();

  const detail = page.getByRole('dialog', {
    name: 'Chuẩn bị giáo án kiểm thử',
    exact: true,
  });
  await expect(detail).toBeVisible();
  await detail.getByRole('checkbox', { name: 'Soạn bài tập' }).check();
  await expect(detail.getByText('1/1 · 100%')).toBeVisible();
  await expect(detail.getByText('Cần làm', { exact: true })).toBeVisible();
  await detail
    .getByRole('button', { name: 'Đổi trạng thái', exact: true })
    .click();
  const status = page.getByRole('dialog', { name: 'Cập nhật trạng thái' });
  await status.getByLabel('Chuyển sang').click();
  await status.getByRole('option', { name: 'Hoàn thành', exact: true }).click();
  await status.getByRole('button', { name: 'Lưu trạng thái' }).click();
  await expect(
    detail.getByRole('button', { name: 'Mở lại', exact: true }),
  ).toBeVisible();
  await detail.getByRole('button', { name: 'Mở lại', exact: true }).click();
  const reopen = page.getByRole('dialog', { name: 'Mở lại công việc' });
  await reopen.getByLabel('Lý do').fill('Cần bổ sung bài tập');
  await reopen.getByRole('button', { name: 'Lưu trạng thái' }).click();
  await expect(detail.getByText('Cần làm', { exact: true })).toBeVisible();
  await detail.getByRole('button', { name: 'Đóng', exact: true }).click();
  await expect(
    page.getByRole('button', {
      name: 'Chuẩn bị giáo án kiểm thử',
      exact: true,
    }),
  ).toBeVisible();
  const todo = page.getByRole('region', { name: 'Cột Cần làm', exact: true });
  const doing = page.getByRole('region', { name: 'Cột Đang làm', exact: true });
  failNextStatus = true;
  await todo.getByRole('article').dragTo(doing);
  await status.getByRole('button', { name: 'Lưu trạng thái' }).click();
  await expect(status.getByRole('alert')).toContainText(
    'Công việc vừa thay đổi',
  );
  await status.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect(
    todo.getByRole('button', {
      name: 'Chuẩn bị giáo án kiểm thử',
      exact: true,
    }),
  ).toBeVisible();
  await todo.getByRole('article').dragTo(doing);
  await status.getByRole('button', { name: 'Lưu trạng thái' }).click();
  await expect(
    doing.getByRole('button', {
      name: 'Chuẩn bị giáo án kiểm thử',
      exact: true,
    }),
  ).toBeVisible();
  await page.screenshot({
    path: 'test-results/tasks-kanban-desktop.png',
    fullPage: true,
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Danh sách', exact: true }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: 'test-results/tasks-list-mobile.png',
    fullPage: true,
  });
  await page
    .getByRole('button', { name: 'Chuẩn bị giáo án kiểm thử', exact: true })
    .click();
  await detail
    .getByRole('button', { name: 'Xóa công việc', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: 'Xóa công việc này?' })
    .getByRole('button', { name: 'Xóa công việc', exact: true })
    .click();
  await expect(
    page.getByRole('heading', {
      name: 'Ở đây không có việc gì ngoài sự bình yên.',
    }),
  ).toBeVisible();
  expect(tasks).toHaveLength(0);
  expect(errors).toEqual([]);
});

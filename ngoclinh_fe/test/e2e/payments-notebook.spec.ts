import { expect, test } from '@playwright/test';
import { testSession, tutorProfile } from '../fixtures/session';
import type { DebtItem } from '@/features/payments/types/payments.types';

test('notebook totals cover the whole period and collecting from a row refreshes the stamp', async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const periodId = '00000000-0000-4000-8000-000000000001';
  const otherPeriod = '00000000-0000-4000-8000-000000000002';
  const debts: DebtItem[] = Array.from({ length: 120 }, (_, index) => {
    const total =
      index === 0
        ? 900000
        : index === 1
          ? 600000
          : index === 2
            ? 800000
            : 100000;
    const paid =
      index === 0
        ? total
        : index === 2
          ? 200000
          : index >= 3 && index < 8
            ? total
            : 0;
    return {
      statement_id: `statement-${index}`,
      student_id: `student-${index}`,
      student_name:
        ['Nguyễn Minh Anh', 'Trần Gia Bảo', 'Lê Thu Cúc'][index] ??
        `Học sinh ${index + 1}`,
      period_id: periodId,
      period_label: '2026-12',
      total_due: total,
      paid_amount: paid,
      balance: total - paid,
      due_date: '2026-12-31',
      closed_at: null,
      payment_status: paid === total ? 'PAID' : paid > 0 ? 'PARTIAL' : 'UNPAID',
      is_overdue: false,
    };
  });
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace('/api/v1', '');
    const headers = {
      'Access-Control-Allow-Origin': new URL(baseURL!).origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'content-type,authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    };
    const reply = (data: unknown) => route.fulfill({ json: { data }, headers });
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    if (path === '/auth/refresh') return reply(testSession);
    if (path === '/users/me') return reply(tutorProfile);
    if (path === '/billing-periods')
      return reply([
        {
          id: periodId,
          label: '2026-12',
          period_start: '2026-12-01',
          period_end: '2026-12-31',
        },
        {
          id: otherPeriod,
          label: '2026-11',
          period_start: '2026-11-01',
          period_end: '2026-11-30',
        },
      ]);
    if (path === '/students')
      return reply({
        items: debts
          .slice(0, 3)
          .map((item) => ({
            id: item.student_id,
            full_name: item.student_name,
          })),
        total: 3,
        page: 1,
        page_size: 100,
      });
    if (path === '/debts') {
      let all = debts.filter(
        (item) =>
          (!url.searchParams.get('period_id') ||
            item.period_id === url.searchParams.get('period_id')) &&
          (!url.searchParams.get('student_id') ||
            item.student_id === url.searchParams.get('student_id')),
      );
      const summary = {
        total_due: all.reduce((sum, item) => sum + item.total_due, 0),
        total_paid: all.reduce((sum, item) => sum + item.paid_amount, 0),
        total_balance: all.reduce((sum, item) => sum + item.balance, 0),
        overdue_count: 0,
        collectible_count: all.filter((item) => item.total_due > 0).length,
        fully_paid_count: all.filter(
          (item) => item.total_due > 0 && item.balance === 0,
        ).length,
        partial_count: all.filter((item) => item.payment_status === 'PARTIAL')
          .length,
        outstanding_count: all.filter((item) => item.balance > 0).length,
      };
      if (url.searchParams.get('outstanding') === 'true')
        all = all.filter((item) => item.balance > 0);
      const pageNo = Number(url.searchParams.get('page') || 1);
      const size = Number(url.searchParams.get('page_size') || 100);
      return reply({
        items: all.slice((pageNo - 1) * size, pageNo * size),
        total: all.length,
        page: pageNo,
        page_size: size,
        summary,
      });
    }
    if (path.startsWith('/debts/'))
      return reply(
        debts.find((item) => item.statement_id === path.split('/').at(-1)),
      );
    if (path === '/payments' && request.method() === 'POST') {
      const input = request.postDataJSON();
      expect(input.student_id).toBe('student-1');
      expect(input.amount).toBe(600000);
      expect(input.allocations).toEqual([
        { statement_id: 'statement-1', amount: 600000 },
      ]);
      const debt = debts[1];
      debt.paid_amount = debt.total_due;
      debt.balance = 0;
      debt.payment_status = 'PAID';
      return reply({ id: 'payment-1', amount: '600000' });
    }
    if (path === '/payments')
      return reply({
        items: [],
        total: 0,
        page: 1,
        page_size: 100,
        total_collected: 0,
      });
    if (path.includes('unread-count'))
      return reply({ count: 0, unread_count: 0 });
    return reply([]);
  });
  await page.goto('/payments');
  const notebook = page.getByRole('region', { name: 'Sổ thu học phí theo kỳ' });
  const stamp = page.getByRole('status', { name: 'Tổng kết thu học phí' });
  await expect(stamp).toHaveText('Đã thu đủ 6/120 bạn');
  await expect(
    notebook.getByRole('button', { name: 'Xem thanh toán: Nguyễn Minh Anh' }),
  ).toBeVisible();
  await expect(
    notebook.getByText('Thu một phần', { exact: true }),
  ).toBeVisible();
  await expect(notebook.getByRole('listitem')).toHaveCount(15);
  await notebook
    .getByRole('button', { name: 'Xem thanh toán: Nguyễn Minh Anh' })
    .click();
  const collected = page.getByRole('dialog', {
    name: 'Đối chiếu khoản học phí',
    exact: true,
  });
  await expect(
    collected.getByText('Nguyễn Minh Anh · Kỳ 2026-12', { exact: true }),
  ).toBeVisible();
  await collected
    .getByRole('button', { name: 'Đóng', exact: true })
    .last()
    .click();
  await page.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(
    notebook.getByText('16. Học sinh 16', { exact: true }),
  ).toBeVisible();
  await expect(stamp).toHaveText('Đã thu đủ 6/120 bạn');
  await page.getByRole('button', { name: 'Trang trước', exact: true }).click();
  await page.screenshot({
    path: 'test-results/payments-notebook-desktop.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Lọc còn nợ', exact: true }).click();
  await expect(
    notebook.getByRole('button', { name: 'Xem thanh toán: Nguyễn Minh Anh' }),
  ).toHaveCount(0);
  await expect(
    notebook.getByRole('button', { name: 'Thu học phí: Lê Thu Cúc' }),
  ).toBeVisible();
  await expect(stamp).toHaveText('Đã thu đủ 6/120 bạn');
  await notebook
    .getByRole('button', { name: 'Thu học phí: Trần Gia Bảo' })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Ghi nhận thanh toán',
    exact: true,
  });
  await expect(dialog.getByRole('spinbutton')).toHaveValue('600000');
  await dialog.getByRole('button', { name: /Xác nhận thu/ }).click();
  await expect(dialog).toHaveCount(0);
  await expect(stamp).toHaveText('Đã thu đủ 7/120 bạn');
  await expect(
    notebook.getByRole('button', { name: 'Thu học phí: Trần Gia Bảo' }),
  ).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: 'test-results/payments-notebook-mobile.png',
    fullPage: true,
  });
  await page.getByLabel('Kỳ học phí').click();
  await page.getByRole('option', { name: 'Kỳ 2026-11', exact: true }).click();
  await expect(stamp).toHaveText('Đã thu đủ 0/0 bạn');
  await expect(notebook.getByRole('listitem')).toHaveCount(0);
  expect(errors).toEqual([]);
});

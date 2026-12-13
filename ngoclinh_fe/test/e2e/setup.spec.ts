import { expect, test } from '@playwright/test';
import { tutorProfile, testSession } from '../fixtures/session';

test('light UI guide filters, paginates and confirms a sample deletion', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/dev/ui');
  await expect(
    page.getByRole('heading', { name: 'Góc nhỏ, việc lớn.' }),
  ).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await page.getByRole('button', { name: 'Trang sau' }).click();
  await expect(
    page.getByRole('cell', { name: 'Đỗ Ngọc Hà', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('searchbox', { name: 'Tìm học sinh minh họa' })
    .fill('Minh An');
  await expect(
    page.getByRole('cell', { name: 'Nguyễn Minh An', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Xóa mẫu Nguyễn Minh An' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Xóa mẫu', exact: true }).click();
  await expect(
    page.getByRole('cell', { name: 'Nguyễn Minh An', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Khôi phục mẫu' }).click();
  await page.getByRole('button', { name: 'Tạm nghỉ', exact: true }).click();
  await expect(
    page.getByRole('cell', { name: 'Lê Thu Cúc', exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('mobile UI has no page overflow and exposes account navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/dev/ui');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole('button', { name: 'Mở menu' }).click();
  await expect(
    page.getByRole('link', { name: 'Đến trang đăng nhập' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Đóng menu' }).click();
  await page.screenshot({ path: 'test-results/ui-mobile.png', fullPage: true });
});

test('login connects to the current snake_case API contract', async ({
  page,
}) => {
  await page.route('http://localhost:4000/api/v1/**', async (route) => {
    const url = route.request().url();
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': 'http://127.0.0.1:3100',
          'Access-Control-Allow-Credentials': 'true',
          'Access-Control-Allow-Headers': 'content-type,authorization',
          'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
        },
      });
    if (url.endsWith('/auth/login')) {
      expect(route.request().postDataJSON()).toEqual({
        login_email: 'tutor@example.com',
        password: 'a-valid-password',
      });
      return route.fulfill({ json: { data: testSession } });
    }
    if (url.endsWith('/users/me'))
      return route.fulfill({ json: { data: tutorProfile } });
    return route.abort();
  });
  await page.goto('/login');
  await page.getByLabel('Email đăng nhập').fill('tutor@example.com');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('a-valid-password');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(
    page.getByRole('heading', { name: 'Một ngày thật tốt!' }),
  ).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('expired cookie redirects protected routes to login', async ({ page }) => {
  await page.route('http://localhost:4000/api/v1/**', (route) =>
    route.fulfill({ status: 401, json: { message: 'Phiên không hợp lệ' } }),
  );
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login\?returnTo=%2Fprofile/);
});

test('reset token is removed from the URL before submitting', async ({
  page,
}) => {
  await page.goto(`/reset-password#token=${'a'.repeat(64)}`);
  await expect(page.getByLabel('Mật khẩu mới', { exact: true })).toBeVisible();
  await expect(page).toHaveURL('/reset-password');
});

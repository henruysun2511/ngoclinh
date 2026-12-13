import { expect, test } from '@playwright/test';
import { testSession, tutorProfile } from '../fixtures/session';

test('multiple mini broadcasts run together with the message left and avatar right', async ({
  page,
  baseURL,
}) => {
  let acknowledged: string | null = null;
  const messages = [
    {
      id: 'one',
      sender_name: 'Admin Một',
      message: 'Thông điệp thứ nhất',
      motion_direction: 'LEFT_TO_RIGHT',
      blocking_mode: 'DISMISSIBLE',
    },
    {
      id: 'two',
      sender_name: 'Admin Hai',
      message: 'Thông điệp thứ hai',
      motion_direction: 'RIGHT_TO_LEFT',
      blocking_mode: 'DISMISSIBLE',
    },
    {
      id: 'three',
      sender_name: 'Admin Ba',
      message: 'Thông điệp thứ ba',
      motion_direction: 'TOP_TO_BOTTOM',
      blocking_mode: 'BLOCKING',
    },
  ];
  await page.route('**/api/v1/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const headers = {
      'Access-Control-Allow-Origin': new URL(baseURL!).origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'content-type,authorization',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    };
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    let data: unknown = [];
    if (path.endsWith('/auth/refresh')) data = testSession;
    else if (path.endsWith('/users/me')) data = tutorProfile;
    else if (path.endsWith('/broadcasts/active'))
      data = messages
        .filter((item) => item.id !== acknowledged)
        .map((item) => ({
          ...item,
          display_style: 'MINI_MARQUEE',
          sender_avatar_url: '/images/admin-meo-avatar.svg',
        }));
    else if (path.endsWith('/ack')) {
      acknowledged = path.split('/').at(-2)!;
      data = { acknowledged: true };
    } else if (path.endsWith('/tasks/summary'))
      data = {
        total: 0,
        todo: 0,
        in_progress: 0,
        done: 0,
        paused: 0,
        overdue: 0,
      };
    else if (path.endsWith('/students') || path.endsWith('/tasks'))
      data = { items: [], total: 0, page: 1, page_size: 20 };
    else if (path.includes('unread-count'))
      data = { count: 0, unread_count: 0 };
    await route.fulfill({ json: { data }, headers });
  });
  await page.goto('/tasks');
  const regions = page.getByRole('region', { name: /^Thông điệp mini từ/ });
  await expect(regions).toHaveCount(3);
  const first = page.getByRole('region', {
    name: 'Thông điệp mini từ Admin Một',
    exact: true,
  });
  const second = page.getByRole('region', {
    name: 'Thông điệp mini từ Admin Hai',
    exact: true,
  });
  expect((await first.boundingBox())!.y).not.toBe(
    (await second.boundingBox())!.y,
  );
  await page.locator('[data-mini-track]').evaluateAll((elements) =>
    elements.forEach((element) => {
      (element as HTMLElement).style.animationPlayState = 'paused';
    }),
  );
  for (const region of await regions.all()) {
    const text = (await region.locator('p').boundingBox())!;
    const avatar = (await region.getByRole('img').boundingBox())!;
    expect(text.x + text.width).toBeLessThan(avatar.x);
  }
  await expect(
    page
      .getByRole('region', { name: 'Thông điệp mini từ Admin Ba' })
      .getByRole('button', { name: 'Đóng thông điệp mini' }),
  ).toHaveCount(0);
  await first.getByRole('button', { name: 'Đóng thông điệp mini' }).click();
  await expect(regions).toHaveCount(2);
  expect(acknowledged).toBe('one');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByText('Thông điệp thứ hai', { exact: true }),
  ).toBeAttached();
  await expect(
    page.getByText('Thông điệp thứ ba', { exact: true }),
  ).toBeAttached();
  await page.screenshot({
    path: 'test-results/mini-broadcast-mobile.png',
    fullPage: true,
  });
});

for (const direction of [
  'LEFT_TO_RIGHT',
  'RIGHT_TO_LEFT',
  'TOP_TO_BOTTOM',
  'BOTTOM_TO_TOP',
] as const) {
  test(`mini messages form a sequential line along ${direction}`, async ({
    page,
    baseURL,
  }) => {
    await page.route('**/api/v1/**', async (route) => {
      const path = new URL(route.request().url()).pathname;
      const headers = {
        'Access-Control-Allow-Origin': new URL(baseURL!).origin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Headers': 'content-type,authorization',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      };
      if (route.request().method() === 'OPTIONS')
        return route.fulfill({ status: 204, headers });
      let data: unknown = [];
      if (path.endsWith('/auth/refresh')) data = testSession;
      else if (path.endsWith('/users/me')) data = tutorProfile;
      else if (path.endsWith('/broadcasts/active'))
        data = ['one', 'two'].map((id) => ({
          id,
          sender_name: `Admin ${id}`,
          message: `Mini ${id}`,
          display_style: 'MINI_MARQUEE',
          blocking_mode: 'BLOCKING',
          motion_direction: direction,
        }));
      else if (path.endsWith('/tasks/summary'))
        data = {
          total: 0,
          todo: 0,
          in_progress: 0,
          done: 0,
          paused: 0,
          overdue: 0,
        };
      else if (path.endsWith('/students') || path.endsWith('/tasks'))
        data = { items: [], total: 0, page: 1, page_size: 20 };
      else if (path.includes('unread-count'))
        data = { count: 0, unread_count: 0 };
      await route.fulfill({ json: { data }, headers });
    });
    await page.goto('/tasks');
    const track = page.locator(`[data-mini-track="${direction}"]`);
    await expect(track.getByRole('region')).toHaveCount(2);
    await track.evaluate((element) => {
      (element as HTMLElement).style.animationPlayState = 'paused';
    });
    const positions = await track.getByRole('region').evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return { x: rect.x, y: rect.y, right: rect.right, bottom: rect.bottom };
      }),
    );
    const [first, second] = positions;
    if (direction === 'TOP_TO_BOTTOM' || direction === 'BOTTOM_TO_TOP') {
      expect(first.x).toBeCloseTo(second.x, 1);
      expect(Math.min(first.bottom, second.bottom)).toBeLessThanOrEqual(
        Math.max(first.y, second.y),
      );
      expect(
        direction === 'TOP_TO_BOTTOM' ? first.y > second.y : first.y < second.y,
      ).toBe(true);
    } else {
      expect(first.bottom).toBeCloseTo(second.bottom, 1);
      expect(Math.min(first.right, second.right)).toBeLessThanOrEqual(
        Math.max(first.x, second.x),
      );
      expect(
        direction === 'LEFT_TO_RIGHT' ? first.x > second.x : first.x < second.x,
      ).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

import { expect, test } from '@playwright/test';
import { testSession, tutorProfile } from '../fixtures/session';
import type { Board } from '@/features/pinboard/lib/board';

test('pinboard saves notes, layout, checklist and photos through API and reloads them', async ({
  page,
  baseURL,
}) => {
  let saved: { board: Board; row_version: number; updated_at: string | null } =
    { board: { bg: 'dots', items: [] }, row_version: 0, updated_at: null };
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request(),
      path = new URL(request.url()).pathname;
    const headers = {
      'Access-Control-Allow-Origin': new URL(baseURL!).origin,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'content-type,authorization',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
    };
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    let data: unknown = [];
    if (path.endsWith('/auth/refresh')) data = testSession;
    else if (path.endsWith('/users/me')) data = tutorProfile;
    else if (path.endsWith('/pinboard/images'))
      data = {
        id: 'f604dfde-ec06-484b-ab75-42acc9f050bc',
        url: 'https://images.example.com/photo.png',
      };
    else if (path.endsWith('/pinboard')) {
      if (request.method() === 'PUT') {
        const input = request.postDataJSON();
        expect(input.row_version).toBe(saved.row_version);
        expect(input.request_id).toMatch(/^[a-f0-9-]{36}$/);
        saved = {
          board: input.board,
          row_version: saved.row_version + 1,
          updated_at: new Date().toISOString(),
        };
      }
      data = saved;
    } else if (path.includes('unread-count'))
      data = { count: 0, unread_count: 0 };
    return route.fulfill({ json: { data }, headers });
  });
  const pixel = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aPrsAAAAASUVORK5CYII=',
    'base64',
  );
  await page.route('https://images.example.com/**', (route) =>
    route.fulfill({
      body: pixel,
      contentType: 'image/png',
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto('/pinboard');
  await expect(
    page.getByRole('heading', { name: 'Góc ghi chú đang trống' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  const emptyHeading = page.getByRole('heading', {
    name: 'Góc ghi chú đang trống',
  });
  await expect(emptyHeading).toBeVisible();
  const emptyBox = (await emptyHeading.boundingBox())!;
  expect(emptyBox.x).toBeGreaterThanOrEqual(0);
  expect(emptyBox.x + emptyBox.width).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.reload();
  await page.getByRole('button', { name: 'Giấy note', exact: true }).click();
  await page.getByLabel('Tiêu đề', { exact: true }).fill('Ý tưởng buổi học');
  await page
    .getByLabel('Nội dung', { exact: true })
    .fill('Chơi trò từ vựng cuối giờ');
  await page.getByRole('button', { name: 'Nơ', exact: true }).click();
  await page.getByLabel('Góc xoay', { exact: true }).fill('12');
  await page.getByLabel('Nền bảng').selectOption('mint');
  const note = page.locator('.pinboard .item').first();
  await expect(note.locator('.attachment.bow')).toHaveCount(1);
  await page.getByRole('button', { name: 'Bật/tắt tùy chỉnh' }).click();
  const before = await note.evaluate((el) => ({
    left: parseFloat((el as HTMLElement).style.left),
    top: parseFloat((el as HTMLElement).style.top),
  }));
  const b = (await note.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + 30);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 70, b.y + 70, { steps: 8 });
  await page.mouse.up();
  await expect
    .poll(() =>
      note.evaluate((el) => parseFloat((el as HTMLElement).style.left)),
    )
    .toBeGreaterThan(before.left);
  const handle = note.getByRole('button', { name: 'Thay đổi kích thước' });
  const handleBox = (await handle.boundingBox())!;
  const width = await note.evaluate((el) =>
    parseFloat((el as HTMLElement).style.width),
  );
  await page.mouse.move(
    handleBox.x + handleBox.width / 2,
    handleBox.y + handleBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(handleBox.x + 60, handleBox.y + 50, { steps: 5 });
  await page.mouse.up();
  await expect
    .poll(() =>
      note.evaluate((el) => parseFloat((el as HTMLElement).style.width)),
    )
    .toBeGreaterThan(width);
  await page.getByRole('button', { name: 'Checklist', exact: true }).click();
  await page.getByLabel('Mỗi dòng là một việc').fill('Soạn bài\nIn đề');
  await page.getByRole('button', { name: 'Bật/tắt tùy chỉnh' }).click();
  await page.getByRole('checkbox', { name: 'Soạn bài', exact: true }).check();
  await page
    .locator('input[type=file][accept="image/*"]')
    .setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: pixel });
  await expect(page.locator('.pinboard .item.photo')).toHaveCount(1);
  await page.getByLabel('Chú thích ảnh').fill('Góc nhỏ bình yên');
  await expect.poll(() => saved.board.items.length).toBe(3);
  await expect(
    page.getByRole('status').filter({ hasText: 'Đã đồng bộ' }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator('.pinboard .item')).toHaveCount(3);
  await expect(
    page.getByRole('checkbox', { name: 'Soạn bài', exact: true }),
  ).toBeChecked();
  await expect(page.locator('.pinboard .board')).toHaveAttribute(
    'data-bg',
    'mint',
  );
  await expect(
    page.getByText('Góc nhỏ bình yên', { exact: true }),
  ).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Sao lưu bảng' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('so-gia-su-pinboard');
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(chunk);
  const backup = JSON.parse(Buffer.concat(chunks).toString());
  expect(
    backup.items.find((i: { type: string }) => i.type === 'photo').image,
  ).toMatch(/^data:image\/jpeg;base64,/);
  await page.locator('.pinboard .item').first().focus();
  await page.keyboard.press('Delete');
  await expect(page.locator('.pinboard .item')).toHaveCount(2);
  await page.getByRole('button', { name: 'Hoàn tác', exact: true }).click();
  await expect(page.locator('.pinboard .item')).toHaveCount(3);
  await page.locator('input[accept=".json,application/json"]').setInputFiles({
    name: 'board.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Khôi phục', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(
    page.getByRole('status').filter({ hasText: 'Đã đồng bộ' }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.locator('.pinboard .item')).toHaveCount(3);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: 'test-results/pinboard-mobile.png',
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

import { expect, test, type Page } from "@playwright/test";
import { testSession, tutorProfile } from "../fixtures/session";

const feedbackId = "11111111-2222-4333-8444-555555555555";
const entry = {
  id: feedbackId,
  category: "FEATURE",
  title: "Lọc lịch theo học sinh",
  content:
    "Mình muốn xem lịch riêng của từng học sinh.\n<img src=x onerror=alert(1)>",
  sender_user_id: null,
  sender_name: "Bạn góp ý",
  sender_email: "guest@example.com",
  status: "NEW",
  admin_note: "",
  handled_by_id: null,
  row_version: 1,
  created_at: "2026-12-15T09:00:00.000Z",
  updated_at: "2026-12-15T09:00:00.000Z",
};
async function guest(page: Page) {
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, json: { message: "Chưa đăng nhập" } }),
  );
}
async function draft(page: Page) {
  await page
    .getByRole("button", { name: "Góp ý cho Admin Mèo", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Góp ý cho Admin Mèo" });
  await dialog.getByLabel("Tên của bạn").fill("Bạn góp ý");
  await dialog.getByLabel("Email liên hệ").fill("guest@example.com");
  await dialog.getByLabel("Tiêu đề", { exact: true }).fill(entry.title);
  await dialog.getByLabel("Nội dung", { exact: true }).fill(entry.content);
  return dialog;
}

test("guest can retry without losing the draft or creating a new request ID", async ({
  page,
}) => {
  await guest(page);
  const attempts: Record<string, unknown>[] = [];
  await page.route("**/api/v1/feedback", (route) => {
    attempts.push(route.request().postDataJSON());
    return attempts.length === 1
      ? route.fulfill({
          status: 503,
          json: { message: "Lỗi tạm thời, hãy thử lại." },
        })
      : route.fulfill({ status: 201, json: { data: { received: true } } });
  });
  await page.goto("/");
  await expect(page.locator("#discover .discover-primary")).toHaveCSS(
    "background-color",
    "rgb(45, 37, 64)",
  );
  const dialog = await draft(page);
  await dialog.getByRole("button", { name: "Gửi cho Admin Mèo" }).click();
  await expect(dialog.getByRole("alert")).toContainText("Lỗi tạm thời");
  await expect(dialog.getByLabel("Nội dung", { exact: true })).toHaveValue(
    entry.content,
  );
  await dialog.getByRole("button", { name: "Gửi cho Admin Mèo" }).click();
  await expect(
    dialog.getByRole("heading", { name: "Cảm ơn bạn đã góp ý!" }),
  ).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[0].request_id).toBe(attempts[1].request_id);
  expect(attempts[0]).toMatchObject({
    category: "FEATURE",
    sender_name: "Bạn góp ý",
    sender_email: "guest@example.com",
  });
  expect(attempts[0]).not.toHaveProperty("sender_user_id");
});

test("guest validation and rate limiting retain the form on mobile", async ({
  page,
}) => {
  await guest(page);
  let submissions = 0;
  await page.route("**/api/v1/feedback", (route) => {
    submissions += 1;
    return route.fulfill({
      status: 429,
      json: { message: "Vui lòng thử lại sau 10 phút." },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Góp ý cho Admin Mèo", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Góp ý cho Admin Mèo" });
  await dialog.getByRole("button", { name: "Gửi cho Admin Mèo" }).click();
  await expect(
    dialog.getByText("Vui lòng nhập tên của bạn.", { exact: true }),
  ).toBeVisible();
  expect(submissions).toBe(0);
  await dialog.getByLabel("Tên của bạn").fill("Người gửi");
  await dialog.getByLabel("Tiêu đề", { exact: true }).fill("Một góp ý nhỏ");
  await dialog
    .getByLabel("Nội dung", { exact: true })
    .fill("Mình muốn có thêm bộ lọc học sinh.");
  await dialog.getByLabel("Bạn muốn gửi").selectOption("FEEDBACK");
  await dialog.getByRole("button", { name: "Gửi cho Admin Mèo" }).click();
  await expect(dialog.getByRole("alert")).toContainText("10 phút");
  await expect(dialog.getByLabel("Tiêu đề", { exact: true })).toHaveValue(
    "Một góp ý nhỏ",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("signed-in sender uses bearer authentication and has a dashboard CTA", async ({
  page,
}) => {
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ json: { data: testSession } }),
  );
  let sent: Record<string, unknown> | null = null;
  let authorization: string | undefined;
  await page.route("**/api/v1/feedback", (route) => {
    sent = route.request().postDataJSON();
    authorization = route.request().headers().authorization;
    return route.fulfill({ status: 201, json: { data: { received: true } } });
  });
  await page.goto("/");
  await expect(
    page.locator("#discover").getByRole("link", { name: "Vào tổng quan" }),
  ).toHaveAttribute("href", "/dashboard");
  await page
    .getByRole("button", { name: "Góp ý cho Admin Mèo", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Góp ý cho Admin Mèo" });
  await expect(dialog.getByText("Ngọc Linh", { exact: true })).toBeVisible();
  await expect(dialog.getByLabel("Tên của bạn")).toHaveCount(0);
  await dialog.getByLabel("Tiêu đề", { exact: true }).fill(entry.title);
  await dialog.getByLabel("Nội dung", { exact: true }).fill(entry.content);
  await dialog.getByRole("button", { name: "Gửi cho Admin Mèo" }).click();
  await expect(
    dialog.getByRole("heading", { name: "Cảm ơn bạn đã góp ý!" }),
  ).toBeVisible();
  expect(authorization).toBe(`Bearer ${testSession.access_token}`);
  expect(sent).not.toHaveProperty("sender_name");
  expect(sent).not.toHaveProperty("sender_user_id");
});

test("admin can filter, paginate, inspect safe text and resolve an edit conflict", async ({
  page,
  baseURL,
}) => {
  let record = { ...entry };
  let conflict = true;
  const filters: URLSearchParams[] = [];
  const admin = { ...tutorProfile, role: "admin" };
  await page.route("**/socket.io/**", (route) => route.abort());
  await page.route("**/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    const headers = {
      "Access-Control-Allow-Origin": new URL(baseURL!).origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "content-type,authorization",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    };
    if (route.request().method() === "OPTIONS")
      return route.fulfill({ status: 204, headers });
    let data: unknown = [];
    if (url.pathname.endsWith("/auth/refresh"))
      data = { ...testSession, user: admin };
    else if (url.pathname.endsWith("/users/me")) data = admin;
    else if (url.pathname.endsWith(`/admin/feedback/${feedbackId}`)) {
      if (route.request().method() === "PATCH") {
        if (conflict) {
          conflict = false;
          record = {
            ...record,
            row_version: 2,
            status: "REVIEWING",
            admin_note: "Admin khác đang xem.",
          };
          return route.fulfill({
            status: 409,
            headers,
            json: { message: "Góp ý đã được admin khác cập nhật." },
          });
        }
        expect(route.request().postDataJSON().row_version).toBe(2);
        record = {
          ...record,
          ...route.request().postDataJSON(),
          row_version: 3,
        };
      }
      data = record;
    } else if (url.pathname.endsWith("/admin/feedback")) {
      filters.push(url.searchParams);
      data = {
        items: [record],
        page: Number(url.searchParams.get("page") || 1),
        page_size: 10,
        total: 11,
      };
    } else if (url.pathname.includes("unread-count"))
      data = { count: 0, unread_count: 0 };
    await route.fulfill({ headers, json: { data } });
  });
  await page.goto("/admin/feedback");
  await expect(
    page.getByRole("heading", { name: "Góp ý & đề xuất" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Góp ý & đề xuất" }),
  ).toBeVisible();
  await page.getByLabel("Loại góp ý").selectOption("FEATURE");
  await page.getByLabel("Trạng thái", { exact: true }).selectOption("NEW");
  await page.getByLabel("Tìm kiếm", { exact: true }).fill("Lọc lịch");
  await page.getByRole("button", { name: "Tìm góp ý" }).click();
  await expect
    .poll(() =>
      filters.some(
        (f) =>
          f.get("q") === "Lọc lịch" &&
          f.get("category") === "FEATURE" &&
          f.get("status") === "NEW",
      ),
    )
    .toBe(true);
  await page.getByRole("button", { name: "Trang sau" }).click();
  await expect
    .poll(() => filters.some((f) => f.get("page") === "2"))
    .toBe(true);
  await page.getByRole("button", { name: `Xem góp ý: ${entry.title}` }).click();
  const dialog = page.getByRole("dialog", { name: "Chi tiết góp ý" });
  await expect(
    dialog.getByText("<img src=x onerror=alert(1)>", { exact: false }),
  ).toBeVisible();
  await expect(dialog.locator('img[src="x"]')).toHaveCount(0);
  await dialog.getByLabel("Trạng thái xử lý").selectOption("PLANNED");
  await dialog.getByLabel("Ghi chú nội bộ").fill("Sẽ bổ sung bộ lọc.");
  await dialog.getByRole("button", { name: "Lưu xử lý" }).click();
  await expect(dialog.getByRole("alert")).toContainText("admin khác");
  await expect(dialog.getByLabel("Ghi chú nội bộ")).toHaveValue(
    "Sẽ bổ sung bộ lọc.",
  );
  await dialog.getByRole("button", { name: "Tải bản mới" }).click();
  await expect(dialog.getByLabel("Ghi chú nội bộ")).toHaveValue(
    "Admin khác đang xem.",
  );
  await dialog.getByLabel("Trạng thái xử lý").selectOption("PLANNED");
  await dialog.getByLabel("Ghi chú nội bộ").fill("Sẽ bổ sung bộ lọc.");
  await dialog.getByRole("button", { name: "Lưu xử lý" }).click();
  await expect.poll(() => record.row_version).toBe(3);
  await expect(
    dialog.getByText("Dự kiến làm", { exact: true }).first(),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("tutor cannot open the admin feedback page or its navigation item", async ({
  page,
}) => {
  let adminCalls = 0;
  await page.route("**/socket.io/**", (route) => route.abort());
  await page.route("**/api/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    let data: unknown = [];
    if (path.endsWith("/auth/refresh")) data = testSession;
    else if (path.endsWith("/users/me")) data = tutorProfile;
    else if (path.includes("/admin/feedback")) {
      adminCalls += 1;
      return route.fulfill({
        status: 403,
        json: { message: "Không có quyền." },
      });
    } else if (path.includes("unread-count"))
      data = { count: 0, unread_count: 0 };
    return route.fulfill({ json: { data } });
  });
  await page.goto("/admin/feedback");
  await expect(
    page.getByRole("heading", { name: "Không có quyền truy cập" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Góp ý & đề xuất" })).toHaveCount(
    0,
  );
  expect(adminCalls).toBe(0);
});

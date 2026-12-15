import { expect, test } from "@playwright/test";
import { testSession, tutorProfile } from "../fixtures/session";

async function hideDevIndicator(page: import("@playwright/test").Page) {
  // The developer's movable Next.js badge can sit over the mobile menu.
  // Hide only that badge in tests; keep runtime error overlays visible.
  try {
    await page
      .locator("nextjs-portal [data-nextjs-toast]")
      .first()
      .waitFor({ state: "attached", timeout: 2000 });
  } catch {
    return; // Production builds have no developer badge.
  }
  await page.locator("nextjs-portal").evaluateAll((portals) => {
    for (const portal of portals) {
      const badge = portal.shadowRoot?.querySelector<HTMLElement>(
        "[data-nextjs-toast]",
      );
      if (badge) badge.style.setProperty("display", "none", "important");
    }
  });
}

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({
      status: 401,
      json: { message: "Chưa đăng nhập" },
    }),
  );
});

test("homepage is public, indexable and never connects to business APIs", async ({
  page,
}) => {
  const errors: string[] = [];
  const apiRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (
      /\/api\/v1\/|socket\.io/.test(request.url()) &&
      !request.url().endsWith("/auth/refresh")
    )
      apiRequests.push(request.url());
  });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL("/");
  await expect(page).toHaveTitle("Mèo Béo · Sổ tay gia sư");
  await expect(page.locator("h1")).toContainText("gia sư.");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "index, follow",
  );
  await expect(page.locator("main section")).toHaveCount(29);
  await expect(page.locator(".v4-feature .copy-module")).toHaveCount(12);
  expect(
    await page.locator("#nav-links").evaluate((nav) => {
      const bounds = nav.getBoundingClientRect();
      return Math.abs(bounds.left + bounds.width / 2 - innerWidth / 2);
    }),
  ).toBeLessThan(2);
  await page.locator("#chat-text").fill("Xin chào Mèo");
  await page.locator("#chat-send").click();
  await expect(page.getByRole("log")).toContainText("Xin chào Mèo");
  await page.getByRole("button", { name: "Xem thử thông điệp mini" }).click();
  await expect(page.locator(".landing").getByRole("status")).toContainText(
    "uống nước",
  );
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Đóng thông điệp" }),
  ).toBeHidden();
  expect(errors).toEqual([]);
  expect(apiRequests).toEqual([]);
});

test("teaching and financial demos update and reset locally", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-session="taught"]').click();
  await expect(page.locator("#session-result")).toContainText("150.000đ");
  await page.locator('[data-session="absent"]').click();
  await expect(page.locator("#session-result")).toContainText(
    "Nghỉ học · Phí phát sinh 0đ",
  );
  await page.locator('[data-session="reset"]').click();
  await expect(page.locator("#session-result")).toContainText("Chờ xác nhận");
  await page.locator("#fee-preview").click();
  await expect(page.locator("#fee-result")).toContainText(
    "Xem trước: 1.100.000đ",
  );
  await page.locator("#fee-close").click();
  await expect(page.locator("#fee-result")).toContainText(
    "Khoản phải thu 1.100.000đ",
  );
  await page.locator("#fee-close").click();
  await expect(page.locator("#fee-result")).toHaveText(
    "Chưa tạo khoản phải thu.",
  );
  await page.locator("#pay-demo").click();
  await expect(page.locator("#pay-result")).toContainText("Còn nợ 0đ");
  await expect(page.locator("#pay-meter")).toHaveAttribute(
    "style",
    "width: 100%;",
  );
  await page.locator("#pay-demo").click();
  await expect(page.locator("#pay-result")).toHaveText(
    "Còn phải thu 500.000đ.",
  );
});

test("pinboard supports keyboard, pointer, checklist, strings and envelope", async ({
  page,
}) => {
  await page.goto("/");
  const note = page.locator("#board-note");
  await note.scrollIntoViewIfNeeded();
  await note.focus();
  const before = await note.evaluate(
    (element) => (element as HTMLElement).offsetLeft,
  );
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => note.evaluate((element) => (element as HTMLElement).offsetLeft))
    .toBe(before + 10);
  await expect(page.locator("#string-path")).toHaveAttribute("d", /^M.+ Q.+/);
  const box = await note.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + 25);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 40, box!.y + 45, {
    steps: 5,
  });
  await page.mouse.up();
  await expect
    .poll(() => note.evaluate((element) => (element as HTMLElement).offsetLeft))
    .toBeGreaterThan(before + 10);
  await note.getByRole("checkbox", { name: "Đọc sách" }).check();
  await expect(note.getByRole("checkbox", { name: "Đọc sách" })).toBeChecked();
  await page.locator("#toggle-string").click();
  await expect(page.locator("#strings")).toHaveCSS("visibility", "hidden");
  await page.locator("#toggle-string").click();
  await expect(page.locator("#strings")).toHaveCSS("visibility", "visible");
  await page.locator("#envelope").click();
  await expect(page.locator("#envelope")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.locator("#envelope").click();
  await expect(page.locator("#envelope")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

test("mobile menu, anchors, login link and responsive layout work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await hideDevIndicator(page);
  await page.getByRole("button", { name: "Mở menu" }).click();
  await page
    .locator("#nav-links")
    .getByRole("link", { name: "Góc ghi chú" })
    .click();
  await expect(page.getByRole("button", { name: "Mở menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect
    .poll(() =>
      page
        .locator("#pinboard")
        .evaluate((element) => element.getBoundingClientRect().top),
    )
    .toBeGreaterThan(60);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Mở menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Mở menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await page.getByRole("button", { name: "Mở menu" }).click();
  await page
    .locator(".landing .nav")
    .getByRole("link", { name: "Đăng nhập" })
    .click();
  await expect(page).toHaveURL("/login");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});

test("authenticated header restores the avatar after reload and opens the workspace", async ({
  page,
}) => {
  let refreshes = 0;
  let profileRequests = 0;
  const user = { ...tutorProfile, avatar_url: "/images/teacher-avatar.jpg" };
  await page.route("**/api/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/refresh")) {
      refreshes += 1;
      return route.fulfill({ json: { data: { ...testSession, user } } });
    }
    if (path.endsWith("/users/me")) {
      profileRequests += 1;
      return route.fulfill({ json: { data: user } });
    }
    return route.fulfill({
      status: 503,
      json: { message: "Không có dữ liệu nghiệp vụ trong kiểm thử header." },
    });
  });
  await page.goto("/");
  const header = page.locator(".landing .nav");
  await expect(
    header.getByRole("img", { name: "Ảnh đại diện của Ngọc Linh" }),
  ).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toHaveCount(0);
  await expect(
    header.getByRole("link", { name: "Tổng quan sổ gia sư" }),
  ).toHaveAttribute("href", "/dashboard");
  expect(
    await page.locator("#nav-links").evaluate((nav) => {
      const bounds = nav.getBoundingClientRect();
      return Math.abs(bounds.left + bounds.width / 2 - innerWidth / 2);
    }),
  ).toBeLessThan(2);
  expect(refreshes).toBe(1);
  expect(profileRequests).toBe(0);
  await page.reload();
  await expect(
    header.getByRole("img", { name: "Ảnh đại diện của Ngọc Linh" }),
  ).toBeVisible();
  expect(refreshes).toBe(2);
  await header.getByRole("link", { name: "Tổng quan sổ gia sư" }).click();
  await expect(page).toHaveURL("/dashboard");
});

test("mobile account has an avatar fallback and returns to login when the session expires", async ({
  page,
}) => {
  let expired = false;
  await page.route("**/api/v1/auth/refresh", (route) =>
    expired
      ? route.fulfill({ status: 401, json: { message: "Phiên hết hạn" } })
      : route.fulfill({
          json: {
            data: {
              ...testSession,
              user: { ...tutorProfile, avatar_url: "/broken-avatar.jpg" },
            },
          },
        }),
  );
  await page.route("**/broken-avatar.jpg", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");
  const header = page.locator(".landing .nav");
  await expect(
    header.getByRole("link", { name: "Hồ sơ của Ngọc Linh" }),
  ).toHaveText("NL");
  await expect(
    header.getByRole("link", { name: "Tổng quan sổ gia sư" }),
  ).toBeVisible();
  await hideDevIndicator(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await header.getByRole("button", { name: "Mở menu" }).click();
  await page
    .locator("#nav-links")
    .getByRole("link", { name: "Góc ghi chú" })
    .click();
  await expect(header.getByRole("button", { name: "Mở menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  expired = true;
  await page.reload();
  await expect(
    header.getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await expect(
    header.getByRole("link", { name: "Tổng quan sổ gia sư" }),
  ).toHaveCount(0);
  await expect(page).toHaveURL(/\/#pinboard/);
});

test("public homepage stays usable when session restoration is unavailable", async ({
  page,
}) => {
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({
      status: 503,
      json: { message: "Tạm thời không kết nối được." },
    }),
  );
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("gia sư.");
  await expect(
    page
      .locator(".landing .nav")
      .getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await page.locator("#fee-preview").click();
  await expect(page.locator("#fee-result")).toContainText("1.100.000đ");
  await expect(page).toHaveURL("/");
});

test("public content is rendered without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("gia sư.");
  await expect(page.locator("#tuition h2")).toContainText("tổng");
  await expect(
    page.locator("#hero").getByRole("link", { name: "Đăng nhập" }),
  ).toHaveAttribute("href", "/login");
  await context.close();
});


test("three product-object showcases match the sample business UI and stay local", async ({ page }) => {
  await page.goto("/");
  for (const id of ["schedule", "tuition", "tasks"]) {
    await expect(page.locator(`#${id} .window.source-preview`)).toHaveCount(0);
    await expect(page.locator(`#${id} .copy-module`)).toHaveCount(1);
  }
  await expect(page.locator("#schedule .weekly-day")).toHaveCount(7);
  await expect(page.locator("#schedule [data-status=PENDING]")).toHaveCount(3);
  await expect(page.locator("#schedule [data-status=TAUGHT]")).toHaveCSS("background-color", "rgb(105, 223, 225)");
  await expect(page.locator("#tuition .tuition-paper-table tbody tr")).toHaveCount(11);
  await expect(page.locator("#tuition .tuition-paper-total")).toContainText("1.100.000đ");
  await page.locator("#fee-close").click();
  await expect(page.locator("#tuition .tuition-stamp")).toBeVisible();
  await page.locator("#fee-close").click();
  await expect(page.locator("#tuition .tuition-stamp")).toHaveCount(0);
  const board = page.getByTestId("task-board-demo");
  await expect(board.locator("[data-column]")).toHaveCount(3);
  await board.getByRole("button", { name: "Bắt đầu: Soạn bài cho An" }).click();
  await expect(board.locator('[data-column="IN_PROGRESS"] [data-task="prep"]')).toBeVisible();
  await board.getByRole("button", { name: "Hoàn thành: Soạn bài cho An" }).click();
  await expect(board.locator('[data-column="DONE"] [data-task="prep"]')).toBeVisible();
  await board.getByRole("button", { name: "Đặt lại", exact: true }).click();
  await expect(board.locator('[data-column="TODO"] [data-task="prep"]')).toBeVisible();
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("remaining desk showcases use standalone components and work locally", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const id of ["students","sessions","payments","reports","notifications","chat","settings"]) {
    await expect(page.locator(`#${id} .window.source-preview`)).toHaveCount(0);
    await expect(page.locator(`#${id} .copy-module`)).toHaveCount(1);
  }
  const folders = page.getByTestId("student-folders-demo");
  await folders.getByRole("button", { name: /Bảo Bình/ }).click();
  await expect(folders.locator(".desk-folder-sheet")).toContainText("200.000đ");
  await folders.getByRole("button", { name: /Minh Chi/ }).click();
  await expect(folders.locator(".desk-folder-sheet")).toContainText("Tạm nghỉ");
  await page.locator('[data-session="taught"]').click();
  await expect(page.locator(".desk-ticket-stamp")).toContainText("ĐÃ DẠY");
  await page.locator("#pay-demo").click();
  await expect(page.locator(".desk-receipt")).toHaveCount(2);
  await expect(page.locator("#pay-result")).toContainText("Còn nợ 0đ");
  await expect(page.getByTestId("report-posters-demo").locator(".desk-report-card")).toHaveCount(4);
  const notices = page.getByTestId("notification-cards-demo");
  await notices.getByRole("button", { name: /Sắp đến giờ dạy/ }).click();
  await expect(notices.locator(".desk-notice-heading")).toContainText("3 chưa đọc");
  await notices.getByRole("button", { name: "Đọc tất cả" }).click();
  await expect(notices.locator(".desk-notice-heading")).toContainText("0 chưa đọc");
  await notices.getByRole("button", { name: "Đặt lại" }).click();
  await expect(notices.locator(".desk-notice-heading")).toContainText("4 chưa đọc");
  const settings = page.getByTestId("personal-settings-demo");
  await settings.getByLabel("Nhắc trước mỗi buổi").selectOption("60");
  await settings.getByLabel("Hiển thị nợ kỳ trước").check();
  await expect(settings.getByLabel("Hiển thị nợ kỳ trước")).toBeChecked();
  await settings.getByRole("button",{name:"Đặt lại",exact:true}).click();
  await expect(settings.getByLabel("Nhắc trước mỗi buổi")).toHaveValue("30");
  await expect(settings.getByLabel("Hiển thị nợ kỳ trước")).not.toBeChecked();
  for (const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test("future roadmap previews are local, clearly labeled and responsive", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  const requests:string[]=[];
  page.on("request", request=>{
    if ((request.url().includes("/api/v1/") || request.url().includes("socket.io")) && !request.url().endsWith("/auth/refresh")) requests.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator("#coming-soon .future-feature")).toHaveCount(12);
  await expect(page.locator(".future-disclaimer")).toContainText("Chưa phát hành");
  await page.locator(".future-index-link").click();
  await expect(page).toHaveURL(/#coming-soon$/);
  const attendance=page.getByTestId("future-attendance-demo");
  const score=attendance.locator(".future-attendance-score");
  await expect(attendance.locator(".future-attendance-row")).toHaveCount(8);
  await expect(score).toHaveText("Có mặt 6/8");
  const row=attendance.locator(".future-attendance-row").first();
  await expect(row).toHaveAccessibleName("Nguyễn Minh An: có mặt");
  await row.click();
  await expect(row).toHaveAccessibleName("Nguyễn Minh An: vắng");
  await expect(score).toHaveText("Có mặt 5/8");
  await row.click();
  await expect(row).toHaveAccessibleName("Nguyễn Minh An: muộn");
  await expect(score).toHaveText("Có mặt 5/8");
  await row.focus();
  await page.keyboard.press("Enter");
  await expect(row).toHaveAccessibleName("Nguyễn Minh An: có mặt");
  await expect(score).toHaveText("Có mặt 6/8");
  await attendance.getByRole("button",{name:"Cả lớp có mặt",exact:true}).click();
  await expect(score).toHaveText("Có mặt 8/8");
  await attendance.getByRole("button",{name:"Đặt lại",exact:true}).click();
  await expect(score).toHaveText("Có mặt 6/8");
  await expect(attendance.getByRole("button",{name:"Phạm Quốc Dũng: vắng"})).toBeVisible();
  await expect(attendance.getByRole("button",{name:"Bùi Tuấn Kiệt: muộn"})).toBeVisible();
  const library=page.getByTestId("future-library-demo");
  await library.getByRole("button",{name:/Đề kiểm tra/}).click();
  await expect(library.locator(".future-library-list")).toContainText("Đáp án.docx");
  await expect(page.locator(".future-intro-cards a")).toHaveCount(5);
  const notebook=page.getByTestId("future-notebook-demo");
  await notebook.scrollIntoViewIfNeeded();
  await expect(notebook.locator(".journal-leaves")).toContainText("Thứ Ba, 15 tháng 12 ✦");
  await expect(notebook.locator(".journal-leaves")).toContainText("Nhật ký giảng dạy");
  await expect(notebook.locator("input,textarea,select")).toHaveCount(0);
  await expect(notebook.locator("button")).toHaveCount(4);
  const layout=await page.locator("#future-notebook").evaluate(el=>{
    const copy=el.querySelector(".feature-copy")!.getBoundingClientRect();
    const visual=el.querySelector(".visual")!.getBoundingClientRect();
    return visual.left>=copy.right;
  });
  expect(layout).toBe(true);
  await notebook.getByRole("button",{name:"Trang sau",exact:true}).click();
  await expect(notebook.locator(".journal-leaves")).toContainText("Kế hoạch tuần tới");
  await expect(notebook.locator(".journal-navigation")).toContainText("Trang 3–4 / 4");
  await notebook.getByRole("button",{name:"Trang trước",exact:true}).click();
  await expect(notebook.locator(".journal-navigation")).toContainText("Trang 1–2 / 4");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await notebook.getByRole("button",{name:"Lật góc trang sang trang sau"}).click();
  await expect(notebook.getByTestId("notebook-spread")).toHaveAttribute("data-flipping","true");
  await expect(notebook.getByTestId("notebook-spread")).toHaveAttribute("data-flipping","false");
  await expect(notebook.locator(".journal-leaves .journal-title").filter({hasText:"Kế hoạch tuần tới"})).toBeVisible();
  const previousCorner=notebook.getByRole("button",{name:"Lật góc trang về trang trước"});
  await previousCorner.scrollIntoViewIfNeeded();
  const cornerBox=await previousCorner.boundingBox();
  const bookBox=await notebook.getByTestId("notebook-spread").boundingBox();
  if(!cornerBox||!bookBox)throw new Error("Notebook corner not visible");
  await page.mouse.move(cornerBox.x+cornerBox.width/2,cornerBox.y+cornerBox.height/2);
  await page.mouse.down();
  await page.mouse.move(cornerBox.x+bookBox.width*.28,cornerBox.y+cornerBox.height/2,{steps:12});
  await expect(notebook.getByTestId("notebook-spread")).toHaveAttribute("data-flipping","true");
  await page.mouse.up();
  await expect(notebook.locator(".journal-leaves .journal-title").filter({hasText:"Thứ Ba, 15 tháng 12"})).toBeVisible();
  await expect(notebook.getByTestId("notebook-spread")).toHaveAttribute("data-flipping","false");
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(page.getByTestId("ai-roadmap").locator("section")).toHaveCount(8);
  const hero=page.getByTestId("ai-interactive-hero");
  await expect(hero.locator(".ai-lab-option")).toHaveCount(7);
  await expect(hero.locator("h2")).toContainText("Có Gầy đây!");
  await expect(hero.getByRole("img",{name:/Mèo Gầy AI, tai dài/})).toBeVisible();
  await expect(hero.locator(".ai-lab-chat header img")).toHaveAttribute("src",/meo-gay/);
  await expect(hero.getByRole("img",{name:"Admin Mèo Béo"})).toHaveAttribute("src",/ec5cce034e/);
  await hero.getByRole("button",{name:/Hành động/}).click();
  await expect(hero.locator(".ai-lab-thread")).toContainText("150.000đ");
  await hero.getByRole("button",{name:"Cô xác nhận",exact:true}).click();
  await expect(hero.getByRole("status")).toContainText("Đã ghi nhận buổi học");
  await expect(hero.locator(".ai-lab-chat header img")).toHaveAttribute("src",/done\.svg/);
  await hero.getByRole("button",{name:/Thử câu khác/}).click();
  await expect(hero.locator(".ai-lab-thread")).toContainText("giáo án 30 phút");
  await expect(hero.getByRole("link",{name:"Xem chi tiết"})).toHaveAttribute("href","#ai-teaching");
  await hero.getByRole("button",{name:/Hiểu dữ liệu/}).click();
  await expect(hero.locator(".ai-lab-thread")).toContainText("2 buổi");
  const data=page.getByTestId("ai-data-demo");
  await data.getByRole("button",{name:"Học sinh",exact:true}).click();
  await expect(data.locator(".ai-answer")).toContainText("8 buổi");
  const finance=page.getByTestId("ai-finance-demo");
  await finance.getByRole("button",{name:"Tháng 11",exact:true}).click();
  await expect(finance.locator(".ai-finance-stats")).toContainText("600.000đ");
  const action=page.getByTestId("ai-action-demo");
  await action.getByRole("button",{name:"Xác nhận chuyển lịch"}).click();
  await expect(action.getByRole("status")).toContainText("Đã chuyển lịch");
  await action.getByRole("button",{name:"Đặt lại"}).click();
  await action.getByRole("button",{name:"Hủy",exact:true}).click();
  await expect(action.getByRole("status")).toContainText("Đã hủy");
  const teaching=page.getByTestId("ai-teaching-demo");
  await teaching.getByRole("button",{name:"Lật flashcard"}).click();
  await expect(teaching.locator(".ai-flashcard")).toContainText("Quả táo");
  await teaching.getByRole("button",{name:/goes/}).click();
  await expect(teaching.getByRole("status")).toContainText("Chính xác");
  const aiLibrary=page.getByTestId("ai-library-demo");
  await aiLibrary.getByRole("button",{name:/Bài tập hiện tại đơn/}).click();
  await expect(aiLibrary.getByRole("status")).toContainText("Bài chia động từ");
  const briefing=page.getByTestId("ai-briefing-demo");
  await briefing.getByRole("button",{name:/Gấp thư/}).click();
  await expect(briefing.locator(".ai-letter")).toHaveCount(0);
  await briefing.getByRole("button",{name:/Mở thư/}).click();
  await expect(briefing.locator(".ai-letter")).toBeVisible();
  await expect(page.getByTestId("ai-modes-demo").locator("article")).toHaveCount(4);
  const office=page.getByTestId("future-office-demo");
  await expect(office.locator(".office-station")).toHaveCount(9);
  await expect(office.locator("button")).toHaveCount(9);
  await expect(office.locator(".office-greeting-bubble")).toHaveCount(0);
  const cats=[["Mèo Béo","Admin hỗ trợ thật"],["Mèo Gầy","điều phối các trợ lý"],["Mèo Mướp","sắp xếp lịch dạy"],["Mèo Mun","công nợ"],["Mèo Mọt","soạn giáo án"],["Mèo Tí","chuyên cần"],["Mèo Bông","tìm lại giáo án"],["Mèo Tam Thể","flashcard"],["Mèo Gác","xác thực đăng nhập"]];
  for(const [name,mission] of cats){
    const station=office.getByRole("button",{name:"Gặp "+name,exact:true});
    await station.click();
    await expect(station).toHaveAttribute("aria-expanded","true");
    await expect(office.locator(".office-greeting-bubble")).toHaveCount(1);
    await expect(office.locator(".office-greeting-bubble")).toContainText(mission);
  }
  await expect(office.locator(".office-greeting-bubble")).toContainText("quản lý và thu hồi phiên");
  await expect(office.locator(".office-greeting-bubble")).toContainText("kiểm soát quyền truy cập");
  await expect(office.locator(".office-security .office-avatar")).toHaveAttribute("src",/meo-gac\/idle\.svg/);
  await expect(office.getByRole("button",{name:"Gặp Mèo Mơ",exact:true})).toHaveCount(0);
  await office.getByRole("button",{name:"Gặp Mèo Gác",exact:true}).click();
  await expect(office.locator(".office-greeting-bubble")).toHaveCount(0);
  await expect(page.locator("#future-office .office-heading h2")).toContainText("Mỗi người một việc, cùng cô mỗi ngày.");
  const officeLayout=await page.locator("#future-office").evaluate(el=>{
    const heading=el.querySelector(".office-heading")!.getBoundingClientRect();
    const scene=el.querySelector(".office-scene")!.getBoundingClientRect();
    return heading.bottom<=scene.top;
  });
  expect(officeLayout).toBe(true);

  for(const width of [320,390,768,1024,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  expect(requests).toEqual([]);
});

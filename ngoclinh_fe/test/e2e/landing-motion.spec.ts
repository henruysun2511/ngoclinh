import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({ status: 401, json: { message: "Guest" } }),
  );
});

test("hero is wider and sections replay on downward and upward scroll", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".landing")).toHaveAttribute(
    "data-scroll-motion",
    "ready",
  );
  const preview = await page
    .locator(".hero-art .app-mini-shell")
    .evaluate((element) => ({
      width: (element as HTMLElement).offsetWidth,
      height: (element as HTMLElement).offsetHeight,
    }));
  expect(preview.width).toBeGreaterThanOrEqual(690);
  expect(preview.width).toBeGreaterThan(preview.height);
  expect(preview.height).toBeLessThan(720);
  const target = page.locator("#dashboard .feature-copy");
  await target.scrollIntoViewIfNeeded();
  await expect(target).toHaveAttribute("data-scroll-visible", "true");
  const first = Number(await target.getAttribute("data-scroll-entry"));
  expect(first).toBeGreaterThan(0);
  await page.locator("#reports").scrollIntoViewIfNeeded();
  await expect(target).toHaveAttribute("data-scroll-visible", "false");
  await target.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => Number(await target.getAttribute("data-scroll-entry")))
    .toBeGreaterThan(first);
  const second = Number(await target.getAttribute("data-scroll-entry"));
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(target).toHaveAttribute("data-scroll-visible", "false");
  await target.scrollIntoViewIfNeeded();
  await expect
    .poll(async () => Number(await target.getAttribute("data-scroll-entry")))
    .toBeGreaterThan(second);
  await page.locator(".footer-author-profile").scrollIntoViewIfNeeded();
  await expect(page.locator(".footer-author-profile")).toHaveAttribute(
    "data-scroll-visible",
    "true",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("reduced motion keeps all content visible and turns off scroll animations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".landing")).toHaveAttribute(
    "data-scroll-motion",
    "reduced",
  );
  const target = page.locator("#dashboard .feature-copy");
  await target.scrollIntoViewIfNeeded();
  await expect(target).toHaveCSS("opacity", "1");
  expect(
    await target.evaluate((element) => element.getAnimations().length),
  ).toBe(0);
  await expect(target).not.toHaveAttribute("data-scroll-entry");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".landing")).toHaveAttribute(
    "data-scroll-motion",
    "ready",
  );
  await expect(target).toHaveAttribute("data-scroll-visible", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".landing")).toHaveAttribute(
    "data-scroll-motion",
    "reduced",
  );
  expect(
    await target.evaluate((element) => element.getAnimations().length),
  ).toBe(0);
});

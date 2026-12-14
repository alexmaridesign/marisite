import { expect, test } from "@playwright/test";

test("sheet shows once per session and closes with Esc", async ({ page }) => {
  await page.goto("/");
  const notice = page.locator(".dev-notice");
  await expect(notice).toHaveClass(/is-open/);
  await expect(notice.locator(".dev-notice-title")).toHaveText("Сайт в разработке");
  await page.keyboard.press("Escape");
  await expect(notice).not.toHaveClass(/is-open/);
  await expect(notice).toBeHidden();
  await page.reload();
  await page.waitForTimeout(1800);
  await expect(page.locator(".dev-notice")).not.toHaveClass(/is-open/);
  await expect(page.locator(".dev-notice")).toBeHidden();
});

test("sheet closes with the cross", async ({ page }) => {
  await page.goto("/");
  const notice = page.locator(".dev-notice");
  await expect(notice).toHaveClass(/is-open/);
  await notice.locator(".dev-notice-close").click();
  await expect(notice).not.toHaveClass(/is-open/);
});

test("Подробнее in the strip brings the sheet back", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("mari-dev-notice-seen", "1"));
  await page.goto("/");
  await expect(page.locator(".dev-notice")).toBeHidden();
  await page.locator(".dev-strip-more").click();
  await expect(page.locator(".dev-notice")).toHaveClass(/is-open/);
});

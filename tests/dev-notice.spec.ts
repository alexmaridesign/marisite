import { expect, test, type Page } from "@playwright/test";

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

test.describe("sheet dragged up when the release never arrives", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".dev-notice")).toHaveClass(/is-open/);
    // Let the slide-in end, so the drag starts from the open position.
    await page.waitForTimeout(700);
  });

  const expectPageFree = async (page: Page) => {
    await expect(page.locator(".dev-notice")).toBeHidden({ timeout: 2500 });
    await expect(page.locator(".dev-notice-backdrop")).toBeHidden({ timeout: 2500 });
    await expect(page.locator("html")).not.toHaveClass(/dev-notice-open/);
  };

  test("pulled past the top edge, it closes and takes the blur away", async ({ page }) => {
    await page.mouse.move(150, 200);
    await page.mouse.down();
    await page.mouse.move(150, -120, { steps: 12 });
    await expectPageFree(page);
  });

  test("window loses focus mid-drag: it closes and takes the blur away", async ({ page }) => {
    await page.mouse.move(150, 200);
    await page.mouse.down();
    await page.mouse.move(150, 60, { steps: 12 });
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await expectPageFree(page);
  });

  test("pointer comes back with the button already up: it closes and takes the blur away", async ({ page }) => {
    await page.mouse.move(150, 200);
    await page.mouse.down();
    await page.mouse.move(150, 60, { steps: 12 });
    await page.evaluate(() =>
      document.body.dispatchEvent(
        new PointerEvent("pointermove", { pointerId: 1, buttons: 0, clientX: 150, clientY: 500, bubbles: true }),
      ),
    );
    await expectPageFree(page);
  });
});

test("a short pull up springs back and the sheet stays open", async ({ page }) => {
  await page.goto("/");
  const notice = page.locator(".dev-notice");
  await expect(notice).toHaveClass(/is-open/);
  await page.waitForTimeout(700);
  await page.mouse.move(150, 200);
  await page.mouse.down();
  await page.mouse.move(150, 180, { steps: 4 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect(notice).not.toHaveClass(/is-dragging/);
  await expect(notice).toHaveClass(/is-open/);
  await expect(page.locator(".dev-notice-backdrop")).toHaveClass(/is-open/);
});

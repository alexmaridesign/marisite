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

// Open and at rest: the slide-in has ended, so a drag starts from the open position.
const openSheet = async (page: Page) => {
  await page.goto("/");
  const notice = page.locator(".dev-notice");
  await expect(notice).toHaveClass(/is-open/);
  await expect.poll(() => notice.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
  return notice;
};

const expectPageFree = async (page: Page) => {
  await expect(page.locator(".dev-notice")).toBeHidden({ timeout: 2500 });
  await expect(page.locator(".dev-notice-backdrop")).toBeHidden({ timeout: 2500 });
  await expect(page.locator("html")).not.toHaveClass(/dev-notice-open/);
};

const expectSheetBack = async (page: Page) => {
  const notice = page.locator(".dev-notice");
  await expect(notice).not.toHaveClass(/is-dragging/);
  await expect(notice).toHaveClass(/is-open/);
  await expect(page.locator(".dev-notice-backdrop")).toHaveClass(/is-open/);
};

test.describe("sheet dragged up when the release never arrives", () => {
  test.beforeEach(async ({ page }) => {
    await openSheet(page);
  });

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
    // The id of the pressed pointer differs between browsers, so it is read from the press itself.
    await page.evaluate(() =>
      window.addEventListener(
        "pointerdown",
        (event) => {
          document.documentElement.dataset.pressedPointer = String(event.pointerId);
        },
        { once: true, capture: true },
      ),
    );
    await page.mouse.move(150, 200);
    await page.mouse.down();
    await page.mouse.move(150, 60, { steps: 12 });
    await page.evaluate(() =>
      document.body.dispatchEvent(
        new PointerEvent("pointermove", {
          pointerId: Number(document.documentElement.dataset.pressedPointer),
          buttons: 0,
          clientX: 150,
          clientY: 500,
          bubbles: true,
        }),
      ),
    );
    await expectPageFree(page);
  });
});

test("a short pull up springs back and the sheet stays open", async ({ page }) => {
  await openSheet(page);
  await page.mouse.move(150, 200);
  await page.mouse.down();
  await page.mouse.move(150, 180, { steps: 4 });
  // Longer than the pause after which the finger counts as stopped.
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expectSheetBack(page);
});

test.describe("sheet dragged with a finger", () => {
  test.skip(({ hasTouch }) => !hasTouch, "needs a touch screen");

  const finger = async (page: Page) => {
    const session = await page.context().newCDPSession(page);
    return (type: "touchStart" | "touchMove" | "touchEnd", y = 0) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: 150, y, id: 1 }],
      });
  };

  test("a short pull springs back and the sheet stays open", async ({ page }) => {
    const notice = await openSheet(page);
    const touch = await finger(page);
    await touch("touchStart", 200);
    await touch("touchMove", 190);
    await touch("touchMove", 180);
    await expect(notice).toHaveClass(/is-dragging/);
    await expect(notice).toHaveCSS("--dev-drag", "-20px");
    await page.waitForTimeout(150);
    await touch("touchEnd");
    await expectSheetBack(page);
  });

  test("a long pull closes it and takes the blur away", async ({ page }) => {
    await openSheet(page);
    const touch = await finger(page);
    await touch("touchStart", 200);
    for (const y of [180, 160, 140, 120, 100, 80]) await touch("touchMove", y);
    await touch("touchEnd");
    await expectPageFree(page);
  });
});

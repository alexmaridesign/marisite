import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

test("a turning leaf stays lifted for the whole turn", async ({ page }) => {
  await page.goto("/mater-and-me");
  await page.locator("[data-book-next]").click();
  await expect(page.locator("[data-book-counter]")).toHaveText("1 / 11", { timeout: 5000 });
  await page.waitForTimeout(1200);
  await page.locator("[data-book-next]").click();
  await page.waitForTimeout(300);
  await expect(page.locator(".book-leaf[data-lift]")).toHaveCount(1);
  await expect(page.locator(".book-leaf[data-lift]")).toHaveCount(0, { timeout: 2000 });
});

test("loose sheets on the left come over with the first page instead of fading in", async ({ page }) => {
  await page.goto("/mater-and-me");
  await page.locator("[data-book-next]").click();
  await expect(page.locator("[data-book-counter]")).toHaveText("1 / 11", { timeout: 5000 });
  await page.waitForTimeout(1200);
  const frames = await page.evaluate(async () => {
    const stack = document.querySelector<HTMLElement>('[data-book-stack="left"]')!;
    const leaf = document.querySelectorAll<HTMLElement>(".book-leaf")[1]!;
    const spine = () => document.querySelector(".book")!.getBoundingClientRect().left;
    const seen: { opacity: number; gap: number }[] = [];
    document.querySelector<HTMLElement>("[data-book-next]")!.click();
    const start = performance.now();
    while (performance.now() - start < 1300) {
      await new Promise(requestAnimationFrame);
      const reach = (element: HTMLElement) => spine() - element.getBoundingClientRect().left;
      seen.push({
        opacity: Math.min(...Array.from(stack.children, (sheet) => Number(getComputedStyle(sheet).opacity))),
        // How far the sheets run ahead of the page they lie under.
        gap: reach(stack) - Math.max(0, reach(leaf)),
      });
    }
    return seen;
  });
  expect(Math.min(...frames.map((frame) => frame.opacity))).toBe(1);
  expect(Math.max(...frames.map((frame) => frame.gap))).toBeLessThan(25);
});

test("every drawing is loaded by the first spread, so page edges never change while turning", async ({ page }) => {
  await page.goto("/mater-and-me");
  await page.locator("[data-book-next]").click();
  await expect(page.locator("[data-book-counter]")).toHaveText("1 / 11", { timeout: 5000 });
  await expect(page.locator(".book-face img")).toHaveCount(19);
  await expect(page.locator(".book-face img.is-ready")).toHaveCount(19);
});

test("closing in a hurry still turns the loose sheets over with the first page", async ({ page }) => {
  await page.goto("/mater-and-me");
  await page.locator("[data-book-next]").click();
  await expect(page.locator("[data-book-counter]")).toHaveText("1 / 11", { timeout: 5000 });
  await page.locator("[data-book-next]").click();
  await expect(page.locator(".book-leaf[data-lift]")).toHaveCount(0, { timeout: 5000 });
  const turning = await page.evaluate(() => {
    const prev = document.querySelector<HTMLElement>("[data-book-prev]")!;
    const stack = document.querySelector('[data-book-stack="left"]')!;
    prev.click();
    stack.getBoundingClientRect(); // The turn starts before the notebook closes.
    prev.click();
    return stack
      .getAnimations()
      .some((animation) => animation instanceof CSSTransition && animation.transitionProperty === "transform");
  });
  await expect(page.locator("[data-book-counter]")).toHaveText("Обложка");
  expect(turning).toBe(true);
});

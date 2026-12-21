import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

const hiddenLayers = (page: Page) =>
  page.evaluate(
    () =>
      Array.from(document.querySelectorAll<HTMLElement>(".meren-layer, .meren-orbit")).filter(
        ({ style }) => style.opacity || style.transform || style.clipPath,
      ).length,
  );

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

test("the band with mascots moves and repeats without a seam", async ({ page }) => {
  await page.goto("/meren-coffee-app");
  const band = page.locator(".meren-ticker");
  const left = () => band.evaluate((element) => element.getBoundingClientRect().left);
  const start = await left();
  await expect.poll(left).toBeLessThan(start - 5);
  const seam = await band.evaluate((element) => {
    const items = Array.from(element.children, (item) => item.getBoundingClientRect().left);
    return Math.abs(items[4]! - items[0]! - element.getBoundingClientRect().width / 2);
  });
  expect(seam).toBeLessThan(0.5);
});

test("menu tiles fly in on scroll", async ({ page }) => {
  await page.goto("/meren-coffee-app");
  const tile = page.getByRole("img", { name: "Молоко", exact: true });
  await expect(tile).toHaveCSS("opacity", "0");
  await tile.evaluate((element) => element.parentElement?.scrollIntoView({ block: "center" }));
  await expect(tile).toHaveCSS("opacity", "1");
  await expect(tile).toHaveCSS("transform", "none");
});

test("after a scroll to the end nothing stays hidden or shifted", async ({ page }) => {
  await page.goto("/meren-coffee-app");
  await expect.poll(() => hiddenLayers(page)).toBeGreaterThan(20);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let top = 0; top < height; top += 350) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), top);
    await page.waitForTimeout(60);
  }
  await expect.poll(() => hiddenLayers(page)).toBe(0);
});

test("reduced motion: everything is in place at once and the band stands still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/meren-coffee-app");
  await page.waitForLoadState("networkidle");
  expect(await hiddenLayers(page)).toBe(0);
  const running = await page.evaluate(
    () => document.getAnimations().filter((animation) => animation.playState === "running").length,
  );
  expect(running).toBe(0);
});

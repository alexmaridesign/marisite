import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

const contactInView = (page: Page) =>
  page.evaluate(() => {
    const rect = document.getElementById("contact")!.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

test("/#contact scrolls to the block and then drops the hash", async ({ page }) => {
  await page.goto("/#contact");
  await page.waitForLoadState("load");
  await expect.poll(() => contactInView(page)).toBe(true);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("");
  expect(new URL(page.url()).pathname).toBe("/");
});

test("footer Контакты link scrolls without writing a hash", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "footer links are hidden on phones, as on the old site");
  await page.goto("/");
  expect(await contactInView(page)).toBe(false);
  const link = page.locator('footer a[href="/#contact"]');
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect.poll(() => contactInView(page)).toBe(true);
  expect(await page.evaluate(() => location.hash)).toBe("");
});

test("menu Контакты link scrolls without writing a hash", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the top menu is a desktop element");
  await page.goto("/");
  const link = page.locator('nav a[href="#contact"]');
  await expect(link).toBeVisible();
  await link.click();
  await expect.poll(() => contactInView(page)).toBe(true);
  expect(await page.evaluate(() => location.hash)).toBe("");
});

test("link from a subpage lands on the contact block", async ({ page }) => {
  await page.goto("/privacy");
  await page.locator('a[href="/#contact"]').first().click();
  await page.waitForURL((url) => url.pathname === "/");
  await expect.poll(() => contactInView(page)).toBe(true);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("");
});

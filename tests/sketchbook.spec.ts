import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

test("a turning leaf stays lifted for the whole turn", async ({ page }) => {
  await page.goto("/matter-and-me");
  await page.locator("[data-book-next]").click();
  await expect(page.locator("[data-book-counter]")).toHaveText("1 / 11", { timeout: 5000 });
  await page.waitForTimeout(1200);
  await page.locator("[data-book-next]").click();
  await page.waitForTimeout(300);
  await expect(page.locator(".book-leaf[data-lift]")).toHaveCount(1);
  await expect(page.locator(".book-leaf[data-lift]")).toHaveCount(0, { timeout: 2000 });
});

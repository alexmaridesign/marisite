import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

const filter = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Фильтры" }).getByRole("link", { name, exact: true });
const cards = (page: Page) => page.locator("a.case-card");
const query = (page: Page) => page.evaluate(() => location.pathname + location.search);

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

test("menu Кейсы leads straight to the page with every case", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Основная навигация" })
    .getByRole("link", { name: "Кейсы", exact: true })
    .click();
  await page.waitForURL("**/cases");
  await expect(cards(page)).toHaveCount(13);
});

test("a filter leaves only its cases, without loading a page", async ({ page }) => {
  await page.goto("/cases");
  await page.evaluate(() => Object.assign(window, { samePage: true }));
  await filter(page, "Мерч").click();
  await expect(cards(page)).toHaveCount(4);
  await expect(filter(page, "Мерч")).toHaveAttribute("aria-current", "true");
  expect(await query(page)).toBe("/cases?type=merch");
  await filter(page, "Приложения").click();
  await expect(cards(page)).toHaveCount(1);
  await filter(page, "Все").click();
  await expect(cards(page)).toHaveCount(13);
  expect(await query(page)).toBe("/cases");
  expect(await page.evaluate(() => "samePage" in window)).toBe(true);
});

test("Back and Forward step through the filters, reload keeps the filter", async ({ page }) => {
  await page.goto("/cases");
  await filter(page, "Айдентика").click();
  await expect(cards(page)).toHaveCount(6);
  await filter(page, "Мерч").click();
  await expect(cards(page)).toHaveCount(4);
  await page.goBack();
  await expect(cards(page)).toHaveCount(6);
  await page.goBack();
  await expect(cards(page)).toHaveCount(13);
  await page.goForward();
  await expect(cards(page)).toHaveCount(6);
  await page.reload();
  await expect(cards(page)).toHaveCount(6);
  await expect(filter(page, "Айдентика")).toHaveAttribute("aria-current", "true");
});

test("an unknown filter in the address shows every case", async ({ page }) => {
  await page.goto("/cases?type=nope");
  await expect(filter(page, "Все")).toHaveAttribute("aria-current", "true");
  await expect(cards(page)).toHaveCount(13);
});

test("a case opened from a filter closes back to the same filter", async ({ page }) => {
  await page.goto("/cases");
  await filter(page, "Мерч").click();
  await expect(cards(page)).toHaveCount(4);
  await cards(page).first().click();
  const dialog = page.locator("dialog.case-dialog[open]");
  await expect(dialog).toBeVisible();
  await dialog.locator(".case-dialog-close").click();
  await page.waitForURL("**/cases?type=merch");
  await expect(cards(page)).toHaveCount(4);
});

test("the Mater And Me card opens the notebook, and the way back leads to /illustrations", async ({ page }) => {
  await page.goto("/cases?type=illustrations");
  await expect(cards(page)).toHaveCount(2);
  await cards(page).filter({ hasText: "Mater And Me" }).click();
  await page.waitForURL("**/mater-and-me");
  await expect(page.getByRole("heading", { level: 1, name: "Mater And Me" })).toBeVisible();
  await page.locator("[data-book-next]").click();
  await expect(page.locator("[data-book-counter]")).toHaveText("1 / 11", { timeout: 5000 });
  await page.getByRole("link", { name: "Иллюстрации" }).click();
  await page.waitForURL("**/illustrations");
  await expect(cards(page)).toHaveCount(2);
});

for (const slug of ["mater-and-me", "matter-and-me"]) {
  test(`the case address #case/${slug} leads to the notebook`, async ({ page }) => {
    await page.goto(`/#case/${slug}`);
    await page.waitForURL((url) => url.pathname === "/mater-and-me");
    await expect(page.locator("[data-book-counter]")).toBeVisible();
  });
}

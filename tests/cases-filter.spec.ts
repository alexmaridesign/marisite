import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

const filter = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Разделы кейсов" }).getByRole("link", { name, exact: true });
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

test("the Иллюстрации filter leads to the sketchbook", async ({ page }) => {
  await page.goto("/cases?type=illustrations");
  await expect(cards(page)).toHaveCount(2);
  await page.getByRole("link", { name: "Открыть скетчбук" }).click();
  await page.waitForURL("**/illustrations");
  await expect(page.locator("[data-book-counter]")).toBeVisible();
});

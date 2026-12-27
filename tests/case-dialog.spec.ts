import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { hasNoHash, suppressDevNotice } from "./helpers";

const dialog = (page: Page) => page.locator("dialog.case-dialog[open]");
const historyLength = (page: Page) => page.evaluate(() => history.length);
const hash = (page: Page) => page.evaluate(() => location.hash);

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

test("direct link /#case/mirai opens the dialog", async ({ page }) => {
  await page.goto("/#case/mirai");
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).locator("h2.case-reader-title")).toHaveText("Mirai");
});

test("close button closes the dialog and strips the hash", async ({ page }) => {
  await page.goto("/#case/mirai");
  await expect(dialog(page)).toBeVisible();
  const before = await historyLength(page);
  await dialog(page).locator(".case-dialog-close").click();
  await expect(page.locator("dialog.case-dialog")).not.toHaveAttribute("open", "");
  await hasNoHash(page);
  expect(await historyLength(page)).toBeLessThanOrEqual(before);
  expect(page.url()).not.toContain("#case");
});

test("Смотреть кейс pushes one history entry", async ({ page }) => {
  await page.goto("/");
  const trigger = page.locator("button[data-case-dialog-open]");
  await expect(trigger).toBeVisible();
  const before = await historyLength(page);
  await trigger.click();
  await expect(dialog(page)).toBeVisible();
  expect(await hash(page)).toMatch(/^#case\/[a-z-]+$/);
  expect(await historyLength(page)).toBe(before + 1);
});

test("next case replaces the hash, close steps back", async ({ page }) => {
  await page.goto("/");
  await page.locator("button[data-case-dialog-open]").click();
  await expect(dialog(page)).toBeVisible();
  const openedHash = await hash(page);
  const length = await historyLength(page);
  await dialog(page).locator(".case-dialog-nav-button--next").click();
  await expect.poll(() => hash(page)).not.toBe(openedHash);
  expect(await hash(page)).toMatch(/^#case\/[a-z-]+$/);
  expect(await historyLength(page)).toBe(length);
  await dialog(page).locator(".case-dialog-close").click();
  await expect(page.locator("dialog.case-dialog")).not.toHaveAttribute("open", "");
  await expect.poll(() => page.url()).not.toContain("#");
  expect(new URL(page.url()).pathname).toBe("/");
});

test("browser Back closes the open dialog", async ({ page }) => {
  await page.goto("/");
  await page.locator("button[data-case-dialog-open]").click();
  await expect(dialog(page)).toBeVisible();
  await page.goBack();
  await expect(page.locator("dialog.case-dialog")).not.toHaveAttribute("open", "");
  await hasNoHash(page);
});

test("Esc closes the dialog", async ({ page }) => {
  await page.goto("/#case/mirai");
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog.case-dialog")).not.toHaveAttribute("open", "");
  await hasNoHash(page);
});

test("unknown case slug opens nothing and clears the hash", async ({ page }) => {
  await page.goto("/#case/no-such-case");
  await expect(page.locator("dialog.case-dialog")).not.toHaveAttribute("open", "");
  await hasNoHash(page);
});

test("unknown case slug from a section page still shows the main page", async ({ page }) => {
  await page.goto("/?from=merch#case/no-such-case");
  await expect(page.locator("dialog.case-dialog")).not.toHaveAttribute("open", "");
  await hasNoHash(page);
  await expect(page.locator("main.site")).toBeVisible();
});

test("/?from=merch#case/pinhead-tee closes back to /merch", async ({ page }) => {
  await page.goto("/?from=merch#case/pinhead-tee");
  await expect(dialog(page)).toBeVisible();
  await dialog(page).locator(".case-dialog-close").click();
  await page.waitForURL("**/merch");
  await expect(page).toHaveTitle("Мерч — Мари");
});

test("merch card opens the case with ?from=merch and returns to /merch", async ({ page }) => {
  await page.goto("/merch");
  const card = page.locator("a.case-card").first();
  const href = await card.getAttribute("href");
  expect(href).toMatch(/^\/\?from=merch#case\/[a-z-]+$/);
  await card.click();
  await expect(dialog(page)).toBeVisible();
  expect(page.url()).toContain("?from=merch#case/");
  await dialog(page).locator(".case-dialog-close").click();
  await page.waitForURL("**/merch");
  await expect(page).toHaveTitle("Мерч — Мари");
});

test("merch card for pinhead-tee links to the exact address", async ({ page }) => {
  await page.goto("/merch");
  await expect(page.locator('a.case-card[href="/?from=merch#case/pinhead-tee"]')).toHaveCount(1);
});

test("apps card opens the Meren Coffee case page, and the menu leads back to /cases", async ({ page }) => {
  await page.goto("/apps");
  await page.locator("a.case-card", { hasText: "МеренКофе" }).click();
  await page.waitForURL("**/meren-coffee-app");
  await expect(page.getByRole("heading", { level: 1, name: "Meren Coffee" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Первый вход" })).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: "Кейсы" }).click();
  await page.waitForURL("**/cases");
});

test("the case address with a page of its own leads to that page", async ({ page }) => {
  await page.goto("/#case/meren-coffee-app");
  await page.waitForURL("**/meren-coffee-app");
  await expect(page.getByRole("heading", { level: 1, name: "Meren Coffee" })).toBeVisible();
});

test("stepping to a case with a page of its own opens that page", async ({ page }) => {
  await page.goto("/#case/sofacinic");
  await expect(dialog(page)).toBeVisible();
  await dialog(page).locator(".case-dialog-nav-button--next").click();
  await page.waitForURL("**/meren-coffee-app");
});

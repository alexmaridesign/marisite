import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { captureExternal, opened, suppressDevNotice } from "./helpers";

const brief = (page: Page) => page.locator("dialog.brief-dialog[open]");

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
  await captureExternal(page);
});

test("/#brief opens the brief and clears the hash", async ({ page }) => {
  await page.goto("/#brief");
  await expect(brief(page)).toBeVisible();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("");
});

test("/#brief-illustrations opens the brief with Иллюстрации ticked", async ({ page }) => {
  await page.goto("/#brief-illustrations");
  await expect(brief(page)).toBeVisible();
  await expect(page.locator('input[name="service"][value="Иллюстрации"]')).toBeChecked();
  await expect(page.locator('input[name="service"][value="Айдентика"]')).not.toBeChecked();
});

test("Esc closes the brief", async ({ page }) => {
  await page.goto("/#brief");
  await expect(brief(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog.brief-dialog")).not.toHaveAttribute("open", "");
});

test("footer link opens the brief without leaving the page", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "footer links are hidden on phones, as on the old site");
  await page.goto("/");
  await page.locator("footer a[data-brief-open]").click();
  await expect(brief(page)).toBeVisible();
  expect(new URL(page.url()).pathname).toBe("/");
});

test("empty submit shows field errors and opens nothing", async ({ page }) => {
  await page.goto("/#brief");
  await expect(brief(page)).toBeVisible();
  await brief(page).locator('button[data-brief-send="telegram"]').click();
  await expect(page.locator(".brief-status")).toHaveClass(/is-error/);
  await expect(page.locator(".brief-status")).toHaveText("Заполните имя и пару слов о проекте — остальное по желанию.");
  await expect(page.locator('input[name="name"]')).toHaveClass(/is-invalid/);
  await expect(page.locator('textarea[name="about"], [name="about"]')).toHaveClass(/is-invalid/);
  expect(await opened(page)).toEqual([]);
});

test("filled form builds a Telegram link with the name", async ({ page }) => {
  await page.goto("/#brief");
  await expect(brief(page)).toBeVisible();
  await page.locator('input[name="name"]').fill("Анна");
  await page.locator('[name="about"]').fill("Нужен логотип для кофейни");
  await page.locator('input[name="budget"]').fill("50 000");
  await brief(page).locator('button[data-brief-send="telegram"]').click();
  await expect.poll(async () => (await opened(page)).length).toBe(1);
  const [url] = await opened(page);
  expect(url!.startsWith("https://t.me/alexmari_a?text=")).toBe(true);
  const text = new URL(url!).searchParams.get("text")!;
  expect(text).toContain("Меня зовут Анна.");
  expect(text).toContain("О проекте: Нужен логотип для кофейни");
  expect(text).toContain("Бюджет: 50 000.");
});

test("filled form builds a mailto link with the name", async ({ page }) => {
  await page.goto("/#brief");
  await expect(brief(page)).toBeVisible();
  await page.locator('input[name="name"]').fill("Борис");
  await page.locator('[name="about"]').fill("Упаковка для чая");
  await brief(page).locator('button[data-brief-send="mail"]').click();
  await expect.poll(async () => (await opened(page)).length).toBe(1);
  const [url] = await opened(page);
  expect(url!.startsWith("mailto:i@alexmaria.ru?")).toBe(true);
  const params = new URL(url!).searchParams;
  expect(params.get("subject")).toBe("Бриф на дизайн");
  expect(params.get("body")).toContain("Меня зовут Борис.");
});

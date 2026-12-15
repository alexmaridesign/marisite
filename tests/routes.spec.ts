import { expect, test } from "@playwright/test";
import { PAGES, suppressDevNotice } from "./helpers";

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

for (const { path, title, canonical } of PAGES) {
  const variants = path === "/" ? ["/", "/index.html"] : [path, `${path}.html`];
  for (const url of variants) {
    test(`${url}: 200, title, canonical, description`, async ({ page }) => {
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      const href = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toContain(href);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect((description ?? "").trim().length).toBeGreaterThan(10);
    });
  }

  test(`${path}: reload keeps the page`, async ({ page }) => {
    await page.goto(path);
    await page.reload();
    await expect(page).toHaveTitle(title);
    expect(new URL(page.url()).pathname).toBe(path);
  });
}

test("back and forward between pages", async ({ page }) => {
  await page.goto("/cases");
  await page.goto("/merch");
  await page.goto("/privacy");
  await page.goBack();
  await expect(page).toHaveTitle("Мерч — Мари");
  await page.goBack();
  await expect(page).toHaveTitle("Все кейсы — Мари");
  await page.goForward();
  await expect(page).toHaveTitle("Мерч — Мари");
  expect(new URL(page.url()).pathname).toBe("/merch");
});

test("unknown address gives 404 with a heading", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Страница не найдена");
  await expect(page).toHaveTitle("Страница не найдена — Мари");
});

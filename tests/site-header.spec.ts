import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

for (const { path, current } of [
  { path: "/", current: null },
  { path: "/cases", current: "page" },
  { path: "/identity", current: "true" },
  { path: "/merch", current: "true" },
  { path: "/illustrations", current: "true" },
  { path: "/apps", current: "true" },
  { path: "/social", current: "true" },
  { path: "/meren-coffee-app", current: "true" },
  { path: "/mater-and-me", current: "true" },
  { path: "/privacy", current: null },
  { path: "/no-such-page", current: null },
]) {
  test(`${path}: the menu is there and stays at the top`, async ({ page }) => {
    await page.goto(path);
    const menu = page.getByRole("navigation", { name: "Основная навигация" });
    await expect(menu.getByRole("link")).toHaveText(["Кейсы", "Цены", "Процесс", "Контакты"]);
    const cases = menu.getByRole("link", { name: "Кейсы" });
    if (current) await expect(cases).toHaveAttribute("aria-current", current);
    else await expect(cases).not.toHaveAttribute("aria-current");
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(async () => (await menu.boundingBox())!.y).toBeLessThan(30);
    await expect(menu).toBeInViewport();
  });
}

test("a menu link stops the section below the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Основная навигация" }).getByRole("link", { name: "Цены" }).click();
  const gap = () =>
    page.evaluate(
      () =>
        document.getElementById("pricing")!.getBoundingClientRect().top -
        document.querySelector(".site-header-bar")!.getBoundingClientRect().bottom,
    );
  await expect.poll(gap).toBeLessThan(40);
  expect(await gap()).toBeGreaterThanOrEqual(0);
});

test("the logo leads from a case to the main page", async ({ page }) => {
  await page.goto("/meren-coffee-app");
  await page.getByRole("link", { name: "Мари — на главную", exact: true }).click();
  await page.waitForURL((url) => url.pathname === "/");
});

test("the brief button opens the brief on a case page", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "phones have no brief button in the menu");
  await page.goto("/meren-coffee-app");
  await page.getByRole("banner").getByRole("link", { name: "Заполнить бриф" }).click();
  await expect(page.locator("dialog.brief-dialog[open]")).toBeVisible();
});

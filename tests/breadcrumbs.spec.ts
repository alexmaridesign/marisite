import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

for (const { path, section, href, title } of [
  { path: "/meren-coffee-app", section: "Приложения", href: "/apps", title: "Meren Coffee" },
  { path: "/mater-and-me", section: "Иллюстрации", href: "/illustrations", title: "Mater And Me" },
]) {
  test(`${path}: breadcrumbs lead to the cases and to the section`, async ({ page }) => {
    await page.goto(path);
    const crumbs = page.getByRole("navigation", { name: "Хлебные крошки" });
    await expect(crumbs.getByRole("listitem")).toHaveText(["Кейсы", section, title]);
    await expect(crumbs.getByRole("link", { name: "Кейсы" })).toHaveAttribute("href", "/cases");
    await crumbs.getByRole("link", { name: section }).click();
    await page.waitForURL(`**${href}`);
  });

  test(`${path}: the back button stays by the menu and leads to the section`, async ({ page }, testInfo) => {
    await page.goto(path);
    const back = page.getByRole("banner").getByRole("link", { name: `Назад: ${section}` });
    if (testInfo.project.name === "mobile") {
      await expect(back).toBeHidden();
      return;
    }
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(back).toBeInViewport();
    await back.click();
    await page.waitForURL(`**${href}`);
  });
}

test("other pages have neither breadcrumbs nor the back button", async ({ page }) => {
  await page.goto("/cases");
  await expect(page.getByRole("navigation", { name: "Основная навигация" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Хлебные крошки" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Назад/ })).toHaveCount(0);
});

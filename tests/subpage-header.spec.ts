import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

for (const { path, label, href } of [
  { path: "/cases", label: "← На главную", href: "/" },
  { path: "/apps", label: "← На главную", href: "/" },
  { path: "/meren-coffee-app", label: "← Приложения", href: "/apps" },
  { path: "/mater-and-me", label: "← Иллюстрации", href: "/illustrations" },
]) {
  test(`${path}: the way back stands alone on the left`, async ({ page }) => {
    await suppressDevNotice(page);
    await page.goto(path);
    const links = page.locator(".subpage-header a");
    await expect(links).toHaveCount(1);
    await expect(links).toHaveText(label);
    await expect(links).toHaveAttribute("href", href);
    expect((await links.boundingBox())!.x).toBeLessThan(60);
  });
}

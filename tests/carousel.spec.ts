import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

test("an icon inside the glass lens shows only its magnified copy", async ({ page }) => {
  await suppressDevNotice(page);
  await page.goto("/");
  // The carousel builds its cards and icons after the page has loaded.
  await expect(page.locator(".orbit-lane .orbit-decoration")).toHaveCount(3);
  // Both icons sit between the third and the second case from the end: turn the carousel back and forth there.
  // Its own slow turn is no use here, it depends on the frame rate.
  const visible = await page.evaluate(async () => {
    const lens = document.querySelector(".liquid-lens")!;
    const icons = [...document.querySelectorAll<HTMLElement>(".orbit-lane .orbit-decoration")];
    const cards = [...document.querySelectorAll<HTMLElement>(".orbit-lane .company-node")].slice(-3, -1);
    const seen: Record<string, boolean> = {};
    const start = performance.now();
    let turns = 0;
    while (performance.now() - start < 15_000 && Object.keys(seen).length < 2) {
      if (performance.now() - start > turns * 1500) cards[turns++ % 2]!.click();
      await new Promise(requestAnimationFrame);
      const glass = lens.getBoundingClientRect();
      for (const icon of icons) {
        const rect = icon.getBoundingClientRect();
        if (rect.top < glass.top || rect.bottom > glass.bottom) continue;
        const id = icon.dataset.decoration!;
        seen[id] = getComputedStyle(icon).clipPath !== "inset(50% 0px)";
      }
    }
    return seen;
  });
  expect(Object.keys(visible).length).toBeGreaterThanOrEqual(2);
  expect(Object.values(visible)).not.toContain(true);
});

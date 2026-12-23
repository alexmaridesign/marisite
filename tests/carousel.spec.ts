import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

test("an icon inside the glass lens shows only its magnified copy", async ({ page }) => {
  await suppressDevNotice(page);
  await page.goto("/");
  // The carousel turns by itself; watch until the icons of both lanes have passed the middle of the lens.
  const visible = await page.evaluate(async () => {
    const lens = document.querySelector(".liquid-lens")!;
    const icons = [...document.querySelectorAll<HTMLElement>(".orbit-lane .orbit-decoration")];
    const seen: Record<string, boolean> = {};
    const start = performance.now();
    while (performance.now() - start < 15_000 && Object.keys(seen).length < 2) {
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

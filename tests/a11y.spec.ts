import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { knownA11y } from "./a11y-known";
import { PAGES, suppressDevNotice } from "./helpers";

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

for (const { path } of PAGES) {
  test.describe(path, () => {
    test("no horizontal scroll", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("load");
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });

    test("Tab reaches a link with a visible focus style", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("load");
      let found: { outline: string; width: string; shadow: string } | null = null;
      for (let step = 0; step < 40 && !found; step++) {
        await page.keyboard.press("Tab");
        found = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el.tagName !== "A" || !el.matches(":focus-visible")) return null;
          const style = getComputedStyle(el);
          return { outline: style.outlineStyle, width: style.outlineWidth, shadow: style.boxShadow };
        });
      }
      expect(found, "no link received focus within 40 Tab presses").not.toBeNull();
      const hasOutline = found!.outline !== "none" && found!.width !== "0px";
      expect(hasOutline || found!.shadow !== "none").toBe(true);
    });

    test("no console errors", async ({ page }) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(`console: ${message.text()}`);
      });
      page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
      page.on("requestfailed", (request) => problems.push(`requestfailed: ${request.url()}`));
      await page.goto(path);
      await page.waitForLoadState("load");
      await page.waitForTimeout(800);
      expect(problems).toEqual([]);
    });

    test("axe: no serious or critical violations", async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("load");
      await page.waitForTimeout(800);
      // The orbit switches cases on its own and fades the spotlight with a CSS animation for a moment;
      // axe would measure that fade as low contrast. Without CSS animations it stays in its resting colors.
      await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; }" });
      const { violations } = await new AxeBuilder({ page }).analyze();
      const serious = violations.filter((item) => item.impact === "serious" || item.impact === "critical");
      const fresh = serious.flatMap((item) =>
        item.nodes
          .filter(
            (node) => !knownA11y.some((known) => known.id === item.id && node.target.join(" ") === known.selector),
          )
          .map((node) => `${item.id} (${item.impact}): ${node.target.join(" ")}`),
      );
      expect(fresh).toEqual([]);
    });
  });
}

test("reduced motion: home loads clean and .reveal blocks are visible", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(500);
  const hidden = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".reveal"))
      .filter((el) => {
        const style = getComputedStyle(el);
        return style.opacity === "0" || style.visibility === "hidden";
      })
      .map((el) => el.className),
  );
  expect(hidden).toEqual([]);
  expect(await page.locator(".reveal").count()).toBeGreaterThan(0);
  expect(problems).toEqual([]);
});

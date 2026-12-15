import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

// Animations write their poses into inline styles; once they end, nothing may stay behind,
// or a card is left invisible or clipped.
const inlineStyles = (page: Page, selector: string) =>
  page.evaluate(
    (selector) =>
      Array.from(document.querySelectorAll(selector), (element) => element.getAttribute("style") ?? "").filter(
        (style) => /opacity|transform|clip-path|left|top|width|height/.test(style),
      ),
    selector,
  );
// Looping decorations (the process steps, the scroll arrow) never end, so only finite ones count.
const animationsSettled = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity).length,
      ),
    )
    .toBe(0);

test.beforeEach(async ({ page }) => {
  await suppressDevNotice(page);
});

test("case switch leaves no inline animation styles on the cards", async ({ page }) => {
  await page.goto("/#case/mirai");
  const dialog = page.locator("dialog.case-dialog[open]");
  await expect(dialog.locator("h2.case-reader-title")).toHaveText("Mirai");
  await dialog.locator(".case-dialog-nav-button--next").click();
  await expect(dialog.locator("h2.case-reader-title")).not.toHaveText("Mirai");
  await animationsSettled(page);
  expect(await inlineStyles(page, ".case-dialog-card, .case-dialog-stack-card")).toEqual([]);
  await expect(page.locator(".case-dialog-transition-card")).toHaveCount(0);
  await expect(dialog.locator(".case-dialog-card")).toHaveCSS("opacity", "1");
  await expect(dialog.locator(".case-dialog-card")).toHaveCSS("transform", "none");
});

test("services fold leaves no inline animation styles", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "services fold open as an accordion only on narrow screens");
  await page.goto("/");
  const services = page.locator("#pricing .pricing-service");
  await services.nth(2).scrollIntoViewIfNeeded();
  await services.nth(2).locator("summary").click();
  await expect(services.nth(2)).toHaveAttribute("open", "");
  await animationsSettled(page);
  expect(
    await inlineStyles(
      page,
      "#pricing, #pricing .pricing-service, #pricing .pricing-caption, #pricing .pricing-details",
    ),
  ).toEqual([]);
});

test("service card swap leaves no inline animation styles", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the service card sits beside the list only on wide screens");
  await page.goto("/");
  const services = page.locator("#pricing .pricing-service");
  await services.nth(2).scrollIntoViewIfNeeded();
  const name = page.locator("[data-pricing-card-name]");
  const before = await name.innerText();
  await services.nth(2).locator("summary").click();
  await expect(name).not.toHaveText(before);
  await animationsSettled(page);
  expect(await inlineStyles(page, "[data-pricing-card-body] *")).toEqual([]);
});

import { expect, test } from "@playwright/test";
import { suppressDevNotice } from "./helpers";

test("reveal blocks are hidden before the page scripts run, so they never blink", async ({ page }) => {
  await suppressDevNotice(page);
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\bmotion-ready\b/);
});

test("reduced motion: reveal blocks are never hidden", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/\bmotion-ready\b/);
});

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const out = join(process.cwd(), "out");

test.describe("out/ is ready for GitHub Pages", () => {
  test.beforeEach(({}, testInfo) => {
    testInfo.skip(testInfo.project.name !== "desktop", "files do not depend on the viewport");
  });

  for (const file of [
    ".nojekyll",
    "CNAME",
    "404.html",
    "index.html",
    "cases.html",
    "identity.html",
    "merch.html",
    "illustrations.html",
    "apps.html",
    "meren-coffee-app.html",
    "matter-and-me.html",
    "social.html",
    "privacy.html",
    "sitemap.xml",
    "robots.txt",
    "favicon.ico",
    "favicon.svg",
    "apple-touch-icon.png",
    "assets/og-mari-v1.jpg",
  ]) {
    test(`${file} exists`, () => {
      expect(existsSync(join(out, file))).toBe(true);
    });
  }

  test("CNAME holds the domain", () => {
    expect(readFileSync(join(out, "CNAME"), "utf8").trim()).toBe("alexmaridesign.ru");
  });
});

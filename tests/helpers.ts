import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

export const PAGES = [
  { path: "/", title: "Мари — бренд-дизайнер", canonical: ["https://alexmaridesign.ru", "https://alexmaridesign.ru/"] },
  { path: "/cases", title: "Все кейсы — Мари", canonical: ["https://alexmaridesign.ru/cases"] },
  { path: "/identity", title: "Айдентика — Мари", canonical: ["https://alexmaridesign.ru/identity"] },
  { path: "/merch", title: "Мерч — Мари", canonical: ["https://alexmaridesign.ru/merch"] },
  { path: "/illustrations", title: "Иллюстрации — Мари", canonical: ["https://alexmaridesign.ru/illustrations"] },
  { path: "/apps", title: "Приложения — Мари", canonical: ["https://alexmaridesign.ru/apps"] },
  {
    path: "/meren-coffee-app",
    title: "Приложение Meren Coffee — Мари",
    canonical: ["https://alexmaridesign.ru/meren-coffee-app"],
  },
  { path: "/matter-and-me", title: "Matter and Me — Мари", canonical: ["https://alexmaridesign.ru/matter-and-me"] },
  { path: "/social", title: "Соцсети — Мари", canonical: ["https://alexmaridesign.ru/social"] },
  { path: "/privacy", title: "Политика конфиденциальности — Мари", canonical: ["https://alexmaridesign.ru/privacy"] },
] as const;

// The "site in development" sheet would cover pages in ordinary tests.
export async function suppressDevNotice(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("mari-dev-notice-seen", "1"));
}

// External hand-offs (Telegram, mailto) are recorded instead of followed.
export async function captureExternal(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __opened: string[] };
    w.__opened = [];
    window.open = (url) => {
      w.__opened.push(String(url));
      return null;
    };
    const nav = (window as unknown as { navigation?: EventTarget }).navigation;
    nav?.addEventListener("navigate", (event) => {
      const e = event as Event & { destination: { url: string }; preventDefault(): void };
      if (e.destination.url.startsWith("mailto:")) {
        w.__opened.push(e.destination.url);
        e.preventDefault();
      }
    });
  });
  await page.route("https://t.me/**", (route) => route.abort());
}

export const opened = (page: Page) => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);

export async function openHome(page: Page, hash = "") {
  await page.goto(`/${hash}`);
  await page.waitForLoadState("load");
}

export const hasNoHash = (page: Page) => expect.poll(() => page.evaluate(() => location.hash)).toBe("");

"use client";

import { usePathname } from "next/navigation";

const CASE_PAGES = ["/identity", "/merch", "/illustrations", "/apps", "/social", "/meren-coffee-app", "/mater-and-me"];

// The site menu, the same on every page: it stays at the top while the page scrolls.
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const section = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const currentCases = pathname === "/cases" ? "page" : CASE_PAGES.includes(pathname) ? "true" : undefined;

  return (
    <header className="site-header">
      <div className="site-header-bar">
        <a className="site-header-logo" href={isHome ? "#top" : "/"} aria-label="Мари — на главную">
          <img src="/assets/mari-logo.svg" alt="" width="32" height="24" />
        </a>
        <nav className="site-header-nav" aria-label="Основная навигация">
          <a href="/cases" aria-current={currentCases}>
            Кейсы
          </a>
          <a href={section("pricing")}>Цены</a>
          <a href={section("process")}>Процесс</a>
          <a href={section("contact")}>Контакты</a>
        </nav>
        <a className="site-header-brief" href="/#brief" data-brief-open="">
          Заполнить бриф
        </a>
      </div>
    </header>
  );
}

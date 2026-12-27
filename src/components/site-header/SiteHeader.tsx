"use client";

import { usePathname } from "next/navigation";
import { casePages, isCasePage } from "@/data/case-pages";

const SECTIONS = ["/identity", "/merch", "/illustrations", "/apps", "/social"];

// The site menu, the same on every page: it stays at the top while the page scrolls.
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const section = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const caseSection = isCasePage(pathname) ? casePages[pathname].section : null;
  const currentCases = pathname === "/cases" ? "page" : caseSection || SECTIONS.includes(pathname) ? "true" : undefined;

  return (
    <header className="site-header">
      <div className="site-header-bar">
        {caseSection && (
          <a className="site-header-back" href={caseSection.href} aria-label={`Назад: ${caseSection.label}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </a>
        )}
        {!isHome && (
          <a className="site-header-logo" href="/" aria-label="Мари — на главную">
            <img src="/assets/mari-logo.svg" alt="" width="32" height="24" />
          </a>
        )}
        <nav className="site-header-nav" aria-label="Основная навигация">
          <a className="site-header-link" href="/cases" aria-current={currentCases}>
            Кейсы
          </a>
          <a className="site-header-link" href={section("pricing")}>
            Цены
          </a>
          <a className="site-header-link" href={section("process")}>
            Процесс
          </a>
          <a className="site-header-link" href={section("contact")}>
            Контакты
          </a>
        </nav>
        <a className="site-header-link site-header-brief" href="/#brief" data-brief-open="">
          Заполнить бриф
        </a>
      </div>
    </header>
  );
}

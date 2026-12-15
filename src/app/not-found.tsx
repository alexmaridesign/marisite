import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";

export const metadata: Metadata = {
  title: "Страница не найдена — Мари",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel case-panel" aria-labelledby="page-heading">
          <header className="page-heading">
            <h1 id="page-heading">Страница не&nbsp;найдена</h1>
            <p>
              Такой страницы нет. Вернитесь <a href="/">на&nbsp;главную</a> или откройте <a href="/cases">кейсы</a>.
            </p>
          </header>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

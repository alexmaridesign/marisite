import { Suspense } from "react";
import { CaseBrowser } from "@/components/case-browser/CaseBrowser";
import { CaseGrid } from "@/components/case-grid/CaseGrid";
import { CaseNav } from "@/components/case-nav/CaseNav";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Все кейсы — Мари",
  description: "Все работы Мари: айдентика, мерч, иллюстрации и соцсети.",
  path: "/cases",
});

export default function Page() {
  return (
    <div className="site subpage case-page">
      <SubpageHeader wide />
      <main>
        <section className="case-section" aria-labelledby="page-heading">
          <header className="page-heading">
            <h1 id="page-heading">Кейсы</h1>
          </header>
          {/* The fallback is the static HTML: every case, readable without scripts. */}
          <Suspense
            fallback={
              <>
                <CaseNav current="cases" />
                <CaseGrid category="all" />
              </>
            }
          >
            <CaseBrowser />
          </Suspense>
        </section>
      </main>
      <SiteFooter current="cases" />
    </div>
  );
}

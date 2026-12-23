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

const heading = (
  <header className="page-heading">
    <h1 id="page-heading">Кейсы</h1>
    <p>Все работы Мари: айдентика, мерч, иллюстрации, приложения и&nbsp;соцсети.</p>
  </header>
);

export default function Page() {
  return (
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel case-panel" aria-labelledby="page-heading">
          {/* The fallback is the static HTML: every case, readable without scripts. */}
          <Suspense
            fallback={
              <>
                <CaseNav current="cases" />
                {heading}
                <CaseGrid category="all" />
              </>
            }
          >
            <CaseBrowser heading={heading} />
          </Suspense>
        </section>
      </main>
      <SiteFooter current="cases" />
    </div>
  );
}

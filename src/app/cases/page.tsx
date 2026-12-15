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
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel case-panel" aria-labelledby="page-heading">
          <CaseNav current="cases" />
          <header className="page-heading">
            <h1 id="page-heading">Все кейсы</h1>
            <p>Все работы Мари: айдентика, мерч, иллюстрации и&nbsp;соцсети.</p>
          </header>
          <CaseGrid category="all" />
        </section>
      </main>
      <SiteFooter current="cases" />
    </div>
  );
}

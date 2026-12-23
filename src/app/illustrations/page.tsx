import { CaseGrid } from "@/components/case-grid/CaseGrid";
import { CaseNav } from "@/components/case-nav/CaseNav";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Иллюстрации — Мари",
  description: "Иллюстрации Мари: персонажи, маскоты и блокнот с рисунками для брендов.",
  path: "/illustrations",
});

export default function Page() {
  return (
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel case-panel" aria-labelledby="page-heading">
          <CaseNav current="illustrations" />
          <header className="page-heading">
            <h1 id="page-heading">Иллюстрации</h1>
            <p>Персонажи, маскоты и&nbsp;блокнот с&nbsp;рисунками для&nbsp;брендов.</p>
          </header>
          <CaseGrid category="illustrations" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

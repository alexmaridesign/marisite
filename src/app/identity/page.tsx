import { CaseGrid } from "@/components/case-grid/CaseGrid";
import { CaseNav } from "@/components/case-nav/CaseNav";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Айдентика — Мари",
  description: "Айдентика Мари: логотипы, фирменный стиль и упаковка для брендов.",
  path: "/identity",
});

export default function Page() {
  return (
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel case-panel" aria-labelledby="page-heading">
          <CaseNav current="identity" />
          <header className="page-heading">
            <h1 id="page-heading">Айдентика</h1>
            <p>Логотипы, фирменный стиль и&nbsp;упаковка для&nbsp;брендов.</p>
          </header>
          <CaseGrid category="identity" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

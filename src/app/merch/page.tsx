import { CaseGrid } from "@/components/case-grid/CaseGrid";
import { CaseNav } from "@/components/case-nav/CaseNav";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Мерч — Мари",
  description: "Мерч Мари: футболки, обувь и другие вещи с принтами для брендов.",
  path: "/merch",
});

export default function Page() {
  return (
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel case-panel" aria-labelledby="page-heading">
          <CaseNav current="merch" />
          <header className="page-heading">
            <h1 id="page-heading">Мерч</h1>
            <p>Футболки, обувь и&nbsp;другие вещи с&nbsp;принтами для&nbsp;брендов.</p>
          </header>
          <CaseGrid category="merch" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

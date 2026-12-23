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
    <div className="site subpage case-page">
      <SubpageHeader wide />
      <main>
        <section className="case-section" aria-labelledby="page-heading">
          <header className="page-heading">
            <h1 id="page-heading">Мерч</h1>
          </header>
          <CaseNav current="merch" />
          <CaseGrid category="merch" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

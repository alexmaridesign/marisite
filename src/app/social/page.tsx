import { CaseGrid } from "@/components/case-grid/CaseGrid";
import { CaseNav } from "@/components/case-nav/CaseNav";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Соцсети — Мари",
  description: "Соцсети: оформление и контент для соцсетей брендов от Мари.",
  path: "/social",
});

export default function Page() {
  return (
    <div className="site subpage case-page">
      <SubpageHeader wide />
      <main>
        <section className="case-section" aria-labelledby="page-heading">
          <header className="page-heading">
            <h1 id="page-heading">Соцсети</h1>
          </header>
          <CaseNav current="social" />
          <CaseGrid category="social" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

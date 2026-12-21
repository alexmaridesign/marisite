import { CaseGrid } from "@/components/case-grid/CaseGrid";
import { CaseNav } from "@/components/case-nav/CaseNav";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Приложения — Мари",
  description: "Приложения: дизайн экранов мобильных приложений для брендов от Мари.",
  path: "/apps",
});

export default function Page() {
  return (
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel case-panel" aria-labelledby="page-heading">
          <CaseNav current="apps" />
          <header className="page-heading">
            <h1 id="page-heading">Приложения</h1>
            <p>Дизайн мобильных приложений для&nbsp;брендов.</p>
          </header>
          <CaseGrid category="apps" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

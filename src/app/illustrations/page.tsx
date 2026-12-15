import { preload } from "react-dom";
import { CaseGrid } from "@/components/case-grid/CaseGrid";
import { CaseNav } from "@/components/case-nav/CaseNav";
import { Sketchbook } from "@/components/sketchbook/Sketchbook";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Иллюстрации — Мари",
  description:
    "Иллюстрации Мари: скетчбук с набросками, персонажами и иллюстрациями разных лет и кейсы по иллюстрации для брендов.",
  path: "/illustrations",
});

export default function Page() {
  preload("/assets/sketchbook/book-side.webp", { as: "image" });
  return (
    <div className="site subpage">
      <SubpageHeader wide />
      <main>
        <section className="panel sketchbook" id="sketchbook" aria-labelledby="sketchbook-heading">
          <CaseNav current="illustrations" />
          <header className="page-heading">
            <h1 id="sketchbook-heading">Иллюстрации</h1>
            <p>Скетчбук с&nbsp;набросками, персонажами и&nbsp;иллюстрациями разных лет. Откройте и&nbsp;листайте.</p>
          </header>
          <Sketchbook />
        </section>
        <section className="panel case-panel" aria-labelledby="illustration-cases-heading">
          <h2 className="case-section-title" id="illustration-cases-heading">
            Иллюстрации для&nbsp;брендов
          </h2>
          <CaseGrid category="illustrations" />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

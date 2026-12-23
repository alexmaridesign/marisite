import { preload } from "react-dom";
import { Sketchbook } from "@/components/sketchbook/Sketchbook";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SubpageHeader } from "@/components/subpage-header/SubpageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Matter and Me — Мари",
  description:
    "Кейс Мари: блокнот Matter and Me с набросками, персонажами и иллюстрациями. Его можно открыть и полистать.",
  path: "/matter-and-me",
});

export default function Page() {
  preload("/assets/sketchbook/book-side.webp", { as: "image" });
  return (
    <div className="site subpage">
      <SubpageHeader wide back={{ href: "/illustrations", label: "Иллюстрации" }} />
      <main>
        <section className="panel sketchbook" aria-labelledby="page-heading">
          <header className="page-heading">
            <h1 id="page-heading">Matter and&nbsp;Me</h1>
            <p>Блокнот с&nbsp;набросками, персонажами и&nbsp;иллюстрациями разных лет. Откройте и&nbsp;листайте.</p>
          </header>
          <Sketchbook />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

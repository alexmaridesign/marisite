import { casePages, type CasePagePath } from "@/data/case-pages";

// Where the case is on the site: all cases / its section / the case itself.
export function Breadcrumbs({ path }: { path: CasePagePath }) {
  const { section, title } = casePages[path];
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <ol>
        <li>
          <a href="/cases">Кейсы</a>
        </li>
        <li>
          <a href={section.href}>{section.label}</a>
        </li>
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
  );
}

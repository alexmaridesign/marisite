import type { CaseItem } from "@/data/cases";

// Opens the case reader on the main page; "from" is the page to return to on close.
export function CaseCard({ item, from }: { item: CaseItem; from: string }) {
  const title = item.copy.replace(/\.$/, "");
  return (
    <a className="case-card" href={item.page ?? `/?from=${from}#case/${encodeURIComponent(item.slug)}`}>
      <span className="case-card-media">
        <img src={item.caseImage || item.companyImage} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="case-card-author">
        <img className="case-card-avatar" src={item.companyImage} alt="" loading="lazy" decoding="async" />
        <span className="case-card-who">
          <span className="case-card-company">{item.company}</span>
          <span className="case-card-meta">{item.label}</span>
        </span>
      </span>
      <span className="case-card-title" title={title}>
        {title}
      </span>
    </a>
  );
}

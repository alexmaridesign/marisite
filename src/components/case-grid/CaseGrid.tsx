import { cases, type CaseCategory } from "@/data/cases";

// Cards of one category; "all" shows every case. A card opens the case reader on the main page,
// and "from" brings the visitor back to this section on close.
export function CaseGrid({ category }: { category: CaseCategory | "all" }) {
  const items = category === "all" ? cases : cases.filter((item) => item.categories.includes(category));
  const from = category === "all" ? "cases" : category;

  if (!items.length) {
    return (
      <div className="case-grid">
        <div className="case-grid-empty">
          <p>Кейсы в этом разделе скоро появятся.</p>
          <a className="subpage-back" href="/cases">
            Смотреть все кейсы
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="case-grid">
      {items.map((item) => {
        const title = item.copy.replace(/\.$/, "");
        return (
          <a
            className="case-card"
            key={item.slug}
            href={item.page ?? `/?from=${from}#case/${encodeURIComponent(item.slug)}`}
          >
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
      })}
    </div>
  );
}

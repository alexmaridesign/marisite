import { casesIn, type CaseCategory } from "@/data/cases";
import { CaseCard } from "./CaseCard";
import { CaseGridEmpty } from "./CaseGridEmpty";

// Cards of one category; "all" shows every case.
export function CaseGrid({ category }: { category: CaseCategory | "all" }) {
  const items = casesIn(category);
  const from = category === "all" ? "cases" : category;

  return (
    <div className="case-grid">
      {items.length ? items.map((item) => <CaseCard key={item.slug} item={item} from={from} />) : <CaseGridEmpty />}
    </div>
  );
}

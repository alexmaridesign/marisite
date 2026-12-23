import type { MouseEvent } from "react";
import { caseCategoryLabels } from "@/data/cases";

const sections = [
  { id: "cases", href: "/cases", label: "Все" },
  { id: "identity", href: "/identity", label: caseCategoryLabels.identity },
  { id: "merch", href: "/merch", label: caseCategoryLabels.merch },
  { id: "illustrations", href: "/illustrations", label: caseCategoryLabels.illustrations },
  { id: "apps", href: "/apps", label: caseCategoryLabels.apps },
  { id: "social", href: "/social", label: caseCategoryLabels.social },
] as const;

export type CaseSectionId = (typeof sections)[number]["id"];

export const caseSectionId = (value: string | null): CaseSectionId =>
  sections.find(({ id }) => id === value)?.id ?? "cases";

type CaseNavProps = {
  current: CaseSectionId;
  /** Filters in place instead of opening the section page. A new tab still gets the page. */
  onSelect?: (id: CaseSectionId) => void;
};

// Switcher between the case sections; with onSelect, the filters of «Все кейсы».
export function CaseNav({ current, onSelect }: CaseNavProps) {
  const select = (event: MouseEvent, id: CaseSectionId) => {
    if (!onSelect || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onSelect(id);
  };

  return (
    <nav className="case-nav" aria-label="Фильтры">
      {sections.map(({ id, href, label }) => (
        <a
          key={id}
          href={href}
          aria-current={id === current ? (onSelect ? "true" : "page") : undefined}
          onClick={onSelect && ((event) => select(event, id))}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

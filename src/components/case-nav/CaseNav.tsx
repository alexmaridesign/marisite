const sections = [
  { id: "cases", href: "/cases", label: "Все" },
  { id: "identity", href: "/identity", label: "Айдентика" },
  { id: "merch", href: "/merch", label: "Мерч" },
  { id: "illustrations", href: "/illustrations", label: "Иллюстрации" },
  { id: "apps", href: "/apps", label: "Приложения" },
  { id: "social", href: "/social", label: "Соцсети" },
] as const;

export type CaseSectionId = (typeof sections)[number]["id"];

// Switcher between the case sections.
export function CaseNav({ current }: { current: CaseSectionId }) {
  return (
    <nav className="case-nav" aria-label="Разделы кейсов">
      {sections.map(({ id, href, label }) => (
        <a key={id} href={href} aria-current={id === current ? "page" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

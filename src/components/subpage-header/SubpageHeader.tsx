type HeaderProps = { wide?: boolean; back?: { href: string; label: string } };

// Subpages: the way back, on the left where the eye starts.
export function SubpageHeader({ wide = false, back = { href: "/", label: "На\u00a0главную" } }: HeaderProps) {
  return (
    <header className={wide ? "subpage-header subpage-header--wide" : "subpage-header"}>
      <a className="subpage-back" href={back.href}>
        ← {back.label}
      </a>
    </header>
  );
}

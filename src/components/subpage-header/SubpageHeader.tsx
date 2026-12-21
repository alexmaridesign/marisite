type HeaderProps = { wide?: boolean; back?: { href: string; label: string } };

// Subpages: the brand on the left, the way back on the right.
export function SubpageHeader({ wide = false, back = { href: "/", label: "На\u00a0главную" } }: HeaderProps) {
  return (
    <header className={wide ? "subpage-header subpage-header--wide" : "subpage-header"}>
      <a className="brand-title" href="/" aria-label="Мари — на главную">
        Мари
      </a>
      <a className="subpage-back" href={back.href}>
        ← {back.label}
      </a>
    </header>
  );
}

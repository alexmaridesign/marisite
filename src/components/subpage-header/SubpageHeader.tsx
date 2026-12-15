// Subpages: the brand on the left, the way back on the right.
export function SubpageHeader({ wide = false }: { wide?: boolean }) {
  return (
    <header className={wide ? "subpage-header subpage-header--wide" : "subpage-header"}>
      <a className="brand-title" href="/" aria-label="Мари — на главную">
        Мари
      </a>
      <a className="subpage-back" href="/">
        ← На{" "}главную
      </a>
    </header>
  );
}

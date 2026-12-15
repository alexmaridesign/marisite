// The site footer, the same on every page. On the main page it fades in with the other blocks.
type FooterProps = {
  reveal?: boolean;
  /** The page this footer is on, marked in its links. */
  current?: "cases" | "privacy";
};

export function SiteFooter({ reveal = false, current }: FooterProps) {
  return (
    <footer className={reveal ? "site-footer reveal" : "site-footer"}>
      <div className="footer-row">
        <a className="footer-brand" href="/" aria-label="Мари, бренд-дизайнер, иллюстратор — на главную">
          <img className="footer-logo" src="/assets/mari-logo.svg" alt="" width="28" height="21" />
          <span className="footer-brand-text">
            <span className="footer-name">Мари</span>{" "}
            <span className="footer-tagline">бренд-дизайнер, иллюстратор</span>
          </span>
        </a>
        <nav className="footer-links" aria-label="Навигация в подвале">
          <a href="/cases" aria-current={current === "cases" ? "page" : undefined}>
            Кейсы
          </a>
          <a href="/#pricing">Цены</a>
          <a href="/#process">Процесс</a>
          <a href="/#contact">Контакты</a>
          <a href="/#brief" data-brief-open="">
            Бриф
          </a>
          <a href="https://t.me/alexmari_a" target="_blank" rel="noopener">
            Telegram
          </a>
          <a href="mailto:i@alexmaria.ru">Почта</a>
        </nav>
      </div>
      <div className="footer-row footer-legal">
        <span>© 2026 Мари Алекс</span>
        <a href="/privacy" aria-current={current === "privacy" ? "page" : undefined}>
          Политика конфиденциальности
        </a>
        <a className="footer-dev" href="https://alkislovdev.ru/" target="_blank" rel="noopener">
          Сайт разработал <strong>alkislovdev</strong>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </a>
      </div>
    </footer>
  );
}

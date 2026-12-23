import type { CSSProperties } from "react";
import { Carousel } from "./Carousel";

const delay = (value: string) => ({ "--reveal-delay": value }) as CSSProperties;

export function Hero() {
  return (
    <section className="screen" id="top" aria-label="Портфолио Мари">
      <header className="screen-header reveal">
        <div className="brand-small">
          <a href="#top" aria-label="Главный экран">
            <h1 className="brand-title">Мари</h1>
          </a>
          <p className="brand-subtitle">бренд-дизайнер, иллюстратор</p>
        </div>

        <nav className="screen-nav" aria-label="Основная навигация">
          <a href="/cases">Кейсы</a>
          <a href="#pricing">Цены</a>
          <a href="#process">Процесс работы</a>
          <a href="#contact">Контакты</a>
        </nav>
      </header>

      <div className="center-logo reveal" style={delay("100ms")} aria-hidden="true">
        <img src="/assets/mari-logo.svg" alt="" />
      </div>

      <Carousel />

      <div className="screen-actions reveal" style={delay("260ms")} aria-label="Быстрые действия">
        <a className="scroll-down" href="#pricing" aria-label="Перейти к услугам и стоимости">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4v16M5 13l7 7 7-7" />
          </svg>
        </a>
      </div>
    </section>
  );
}

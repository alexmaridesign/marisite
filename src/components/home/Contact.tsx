"use client";

import { useEffect, useRef } from "react";
import { setupContactMagnifier } from "./contact-magnifier";

const MAIL_SUBJECT =
  "%D0%A0%D0%B0%D0%B7%D1%80%D0%B0%D0%B1%D0%BE%D1%82%D0%BA%D0%B0%20%D0%B4%D0%B8%D0%B7%D0%B0%D0%B9%D0%BD%D0%B0";

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    return section ? setupContactMagnifier(section) : undefined;
  }, []);

  return (
    <section className="contact glass reveal" id="contact" ref={sectionRef}>
      <img
        className="contact-photo"
        src="/assets/mari-portrait.webp"
        alt="Мари Алекс"
        width="900"
        height="1125"
        loading="lazy"
        decoding="async"
      />

      <div className="contact-content">
        <h2>
          <span>Соберу бренд, который</span>{" "}
          <span className="contact-title-line">
            хочется{" "}
            <span className="contact-decorated-word">
              ра
              <span className="contact-letter-anchor contact-eyes-anchor">
                сс
                <img
                  className="contact-title-decor contact-eyes"
                  src="/assets/contact-eyes.svg"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                />
              </span>
              матрив
              <span className="contact-letter-anchor contact-loupe-anchor">
                ат
                <img
                  className="contact-title-decor contact-loupe"
                  src="/assets/contact-loupe.svg?v=20261010-01"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                />
              </span>
              ь.
            </span>
          </span>
        </h2>
        <p className="contact-copy">
          {"Есть существующий проект или создаёте с нуля? Давайте обсудим,"}
          <br />
          как он должен выглядеть!
        </p>
        <div className="contact-actions" role="group" aria-label="Бриф и связь с Марией">
          <button
            className="process-button process-button--primary contact-button"
            type="button"
            aria-haspopup="dialog"
            data-brief-open=""
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z" />
              <path d="M14 3v6h6M8 13h8M8 17h5" />
            </svg>
            <span>Заполнить бриф</span>
          </button>
          <div className="process-contact-actions">
            <a className="process-button contact-button" href={`mailto:i@alexmaria.ru?subject=${MAIL_SUBJECT}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              <span>Почта</span>
            </a>
            <a className="process-button contact-button" href="https://t.me/alexmari_a">
              <svg className="process-telegram-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m21.4 3.8-3.2 16c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9-8.2c.4-.4-.1-.6-.6-.3L5.8 13.4 1 11.9c-1-.3-1-1 .2-1.4L20 3.2c.9-.3 1.6.2 1.4.6Z" />
              </svg>
              <span>Телеграм</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

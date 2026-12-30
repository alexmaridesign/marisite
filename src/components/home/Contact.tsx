"use client";

import { useEffect, useRef } from "react";
import { ContactActions } from "@/components/contact-actions/ContactActions";
import { setupContactMagnifier } from "./contact-magnifier";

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
          Соберу бренд, <br className="contact-break-phone" />
          <span className="contact-title-pair">
            который <br className="contact-break-wide" />
            хочется
          </span>{" "}
          <br className="contact-break-phone" />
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
        </h2>
        <p className="contact-copy">
          {"Есть существующий проект или создаёте с нуля? Давайте обсудим,"}
          <br /> как он должен выглядеть!
        </p>
        <ContactActions />
      </div>
    </section>
  );
}

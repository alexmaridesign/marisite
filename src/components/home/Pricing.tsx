"use client";

import { useEffect, useRef } from "react";
import { pricingServices } from "./pricing-data";
import { setupPricing } from "./pricing-behavior";

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

// The component never re-renders: the script owns the open/active state of the rows and the card.
export function Pricing() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    return section ? setupPricing(section) : undefined;
  }, []);

  return (
    <section className="panel pricing" id="pricing" aria-labelledby="pricing-heading" data-pricing="" ref={sectionRef}>
      <header className="pricing-heading reveal">
        <h2 id="pricing-heading">
          Услуги
          <br /> {"и стоимость"}
        </h2>
        <p className="pricing-lead">
          {"Цены — ориентир для старта. Точную стоимость и состав работы согласуем после знакомства с задачей."}
        </p>
      </header>

      <div className="pricing-body reveal">
        <div className="pricing-list">
          {pricingServices.map((service, index) => (
            <details className="pricing-service" data-brief-service={service.brief} key={service.name}>
              <summary>
                <span className="pricing-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="pricing-title">
                  <span className="pricing-name">{service.name}</span>
                  <span className="pricing-caption">{service.caption}</span>
                </span>
                <span className="pricing-leader" aria-hidden="true" />
                <span className="pricing-price">
                  <span>от</span>
                  {` ${service.price} ₽`}
                </span>
                <span className="pricing-toggle" aria-hidden="true" />
              </summary>
              <div className="pricing-details">
                <p>{service.text}</p>
                <button
                  className="pricing-order"
                  type="button"
                  aria-haspopup="dialog"
                  data-brief-open=""
                  data-brief-service={service.brief}
                >
                  Обсудить проект
                  <ArrowIcon />
                </button>
              </div>
            </details>
          ))}
        </div>

        <aside className="pricing-card" aria-live="polite" data-pricing-card="" hidden>
          <div className="pricing-card-body" data-pricing-card-body="">
            <span className="pricing-card-ghost" aria-hidden="true" data-pricing-card-ghost="" />
            <h3 className="pricing-card-name" data-pricing-card-name="" />
            <p className="pricing-card-caption" data-pricing-card-caption="" />
            <p className="pricing-card-text" data-pricing-card-text="" />
            <div className="pricing-card-footer">
              <p className="pricing-card-price" data-pricing-card-price="" />
              <button
                className="pricing-card-cta"
                type="button"
                aria-haspopup="dialog"
                data-brief-open=""
                data-pricing-card-cta=""
              >
                Обсудить проект
                <ArrowIcon />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

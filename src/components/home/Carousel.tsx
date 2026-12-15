"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cases } from "@/data/cases";
import { caseBridge } from "@/lib/case-bridge";
import { onReducedMotionChange } from "@/lib/reduced-motion";
import { LiquidGlassLens } from "./liquid-glass-lens";
import { createCaseLensNode, createCaseNode, createCompanyLensNode, createCompanyNode } from "./orbit-nodes";
import { OrbitalPicker } from "./orbital-picker";
import { SpotlightView } from "./spotlight-view";

const ORBIT_STEP = (Math.PI * 2) / cases.length;
const CASE_HASH_PREFIX = "#case/";
const revealDelay = { "--reveal-delay": "180ms" } as CSSProperties;

function caseIndexFromHash(): number {
  if (!location.hash.startsWith(CASE_HASH_PREFIX)) return -1;
  try {
    const slug = decodeURIComponent(location.hash.slice(CASE_HASH_PREFIX.length));
    return cases.findIndex((item) => item.slug === slug);
  } catch {
    return -1;
  }
}

export function Carousel() {
  const surfaceRef = useRef<HTMLElement>(null);
  const companyOrbitRef = useRef<HTMLDivElement>(null);
  const caseOrbitRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const companyLensRef = useRef<HTMLDivElement>(null);
  const caseLensRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const surface = surfaceRef.current;
    const companyOrbit = companyOrbitRef.current;
    const caseOrbit = caseOrbitRef.current;
    const lensRoot = lensRef.current;
    const companyLens = companyLensRef.current;
    const caseLens = caseLensRef.current;
    const spotlightRoot = spotlightRef.current;
    if (!surface || !companyOrbit || !caseOrbit || !lensRoot || !companyLens || !caseLens || !spotlightRoot) return;

    const spotlight = new SpotlightView(spotlightRoot, cases);
    const lens = new LiquidGlassLens({ root: lensRoot, spotlight: spotlightRoot });
    const picker = new OrbitalPicker({
      surface,
      spotlight: spotlightRoot,
      values: cases,
      lens,
      lanes: [
        {
          id: "left",
          root: companyOrbit,
          ringPath: surface.querySelector<SVGPathElement>(".ring-left path"),
          lensRoot: companyLens,
          renderItem: createCompanyNode,
          renderLensItem: createCompanyLensNode,
          decorations: [{ id: "finger", image: "/assets/icon-finger.svg", offset: ORBIT_STEP * -1.5 }],
        },
        {
          id: "right",
          root: caseOrbit,
          ringPath: surface.querySelector<SVGPathElement>(".ring-right path"),
          lensRoot: caseLens,
          renderItem: createCaseNode,
          renderLensItem: createCaseLensNode,
          decorations: [
            { id: "heart", image: "/assets/icon-heart.svg", offset: ORBIT_STEP * 1.5 },
            { id: "lightning", image: "/assets/icon-lightning.svg", offset: ORBIT_STEP * -1.5 },
          ],
          mirror: true,
        },
      ],
      onChange: (index) => spotlight.render(index),
      onPreview: (index) => spotlight.render(index),
    });

    const unregister = caseBridge.registerCarousel({
      renderedIndex: () => spotlight.renderedIndex,
      select: (index, options) => picker.select(index, options),
      isAutoPausedByUser: () => picker.autoPausedByUser,
      setAutoPausedByUser: (paused) => {
        picker.autoPausedByUser = paused;
      },
      pauseAutoByUser: () => picker.pauseAutoByUser(),
      suspendRendering: () => picker.suspendRendering(),
      wake: () => picker.wake(),
    });

    const topSection = surface.closest("#top");
    const autoObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        picker.setAutoInViewport(entry.isIntersecting && entry.intersectionRatio > 0.68);
        picker.setRenderInViewport(entry.isIntersecting);
      },
      { threshold: [0, 0.28, 0.68, 0.9] },
    );
    if (topSection) autoObserver.observe(topSection);

    const stopReducedMotion = onReducedMotionChange((reduce) => {
      if (reduce) picker.applyReducedMotion();
      else picker.wake();
    });

    spotlight.render(0, { animate: false });

    // The case reader opens itself from the address; the carousel only moves to the same pair.
    const initialIndex = caseIndexFromHash();
    if (initialIndex >= 0) {
      picker.select(initialIndex, { immediate: true });
      picker.autoPausedByUser = false;
    } else if (location.hash.startsWith(CASE_HASH_PREFIX)) {
      history.replaceState(null, "", location.pathname + location.search);
    }

    return () => {
      stopReducedMotion();
      autoObserver.disconnect();
      unregister();
      picker.dispose();
    };
  }, []);

  return (
    <section
      className="paired-carousel reveal"
      style={revealDelay}
      data-carousel=""
      aria-label="Парная карусель компаний и кейсов"
      ref={surfaceRef}
    >
      <svg className="ring ring-left" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="ring ring-right" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path vectorEffect="non-scaling-stroke" />
      </svg>

      <p className="orbit-title orbit-title-left" id="orbit-title-companies">
        Компании
      </p>
      <p className="orbit-title orbit-title-right" id="orbit-title-cases">
        Кейсы
      </p>

      <div
        className="orbit-lane orbit-lane-left"
        data-company-orbit=""
        role="group"
        aria-labelledby="orbit-title-companies"
        ref={companyOrbitRef}
      />
      <div
        className="orbit-lane orbit-lane-right"
        data-case-orbit=""
        role="group"
        aria-labelledby="orbit-title-cases"
        ref={caseOrbitRef}
      />

      <div className="liquid-lens" data-liquid-lens="" aria-hidden="true" ref={lensRef}>
        <div className="liquid-lens-surface">
          <div className="lens-lane" data-company-lens="" ref={companyLensRef} />
          <div className="lens-lane" data-case-lens="" ref={caseLensRef} />
        </div>
      </div>

      <article className="spotlight glass" data-spotlight="" ref={spotlightRef}>
        <p className="spotlight-label">выбранная пара</p>
        <h2 data-case-title="">Система айдентики</h2>
        <p data-case-copy="">{"Я связываю бренд и кейс в одну историю: от идеи до носителей."}</p>
        <div className="spotlight-meta">
          <span data-company-name="">Компания</span>
          <span data-case-type="">Кейс</span>
          <span data-case-count="">0 материалов</span>
        </div>
        <button
          className="black-button"
          type="button"
          aria-controls="case-dialog"
          aria-haspopup="dialog"
          data-case-dialog-open=""
          onClick={(event) => caseBridge.dialog()?.open(event.currentTarget)}
        >
          Смотреть кейс
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
        </button>
      </article>
    </section>
  );
}

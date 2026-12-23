"use client";

import { animate, inView } from "motion";
import { useEffect, useId, useRef } from "react";
import type { CaseItem } from "@/data/cases";
import { motionSpring } from "@/lib/motion-tokens";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// The end of a case: an invitation drawn in the style of that case. The look (colors, how the
// picture sits) is in case-cta.css by data-look, the words and the picture are in the case itself.
export function CaseCta({ item }: { item: CaseItem }) {
  const artRef = useRef<HTMLImageElement>(null);
  const titleId = useId();

  // The picture slides in when the invitation is scrolled to. Without the script it is just there.
  useEffect(() => {
    const art = artRef.current;
    if (!art || prefersReducedMotion()) return;
    art.style.transform = "translateY(56px) rotate(4deg)";
    let running: ReturnType<typeof animate> | undefined;
    const stop = inView(
      art,
      () => {
        running = animate(
          art,
          { transform: ["translateY(56px) rotate(4deg)", "translateY(0px) rotate(0deg)"] },
          { type: "spring", ...motionSpring("enter", { ms: 800, bounce: 0.22 }) },
        );
      },
      { amount: 0.3 },
    );
    return () => {
      stop();
      running?.cancel();
      art.style.removeProperty("transform");
    };
  }, []);

  if (!item.cta) return null;
  const { title, text, service, image } = item.cta;
  return (
    <section className="case-cta" data-look={item.slug} aria-labelledby={titleId}>
      <div className="case-cta-panel">
        <div className="case-cta-art">
          <img ref={artRef} src={image} alt="" width="800" height="800" loading="lazy" decoding="async" />
        </div>
        <div className="case-cta-body">
          <h2 className="case-cta-title" id={titleId}>
            {title}
          </h2>
          <p>{text}</p>
          <button className="case-cta-button" type="button" data-brief-open="" data-brief-service={service}>
            Хочу так&nbsp;же
          </button>
        </div>
      </div>
    </section>
  );
}

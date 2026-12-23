"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { CaseCard } from "@/components/case-grid/CaseCard";
import { CaseGridEmpty } from "@/components/case-grid/CaseGridEmpty";
import { caseSectionId, CaseNav, type CaseSectionId } from "@/components/case-nav/CaseNav";
import { casesIn } from "@/data/cases";
import { motionSeconds, motionSpring } from "@/lib/motion-tokens";

// Every case with filters in place. The filter lives in the address (?type=merch), so Back, reload
// and closing a case all return to it.
export function CaseBrowser({ heading }: { heading: ReactNode }) {
  const current = caseSectionId(useSearchParams().get("type"));
  const items = casesIn(current === "cases" ? "all" : current);

  const select = (id: CaseSectionId) => {
    if (id === current) return;
    // Next keeps useSearchParams in step with the native History API.
    window.history.pushState(null, "", id === "cases" ? "/cases" : `/cases?type=${id}`);
  };

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{
        layout: { type: "spring", ...motionSpring("filter", { ms: 420, bounce: 0.12 }) },
        opacity: { duration: motionSeconds("--motion-ui", 220) },
      }}
    >
      <CaseNav current={current} onSelect={select} />
      {heading}
      {current === "illustrations" && (
        <a className="subpage-back case-browser-sketchbook" href="/illustrations">
          Открыть скетчбук
        </a>
      )}
      <div className="case-grid">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => (
            <motion.div
              className="case-grid-cell"
              key={item.slug}
              layout="position"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: "none" }}
            >
              <CaseCard item={item} from="cases" />
            </motion.div>
          ))}
        </AnimatePresence>
        {!items.length && <CaseGridEmpty />}
      </div>
    </MotionConfig>
  );
}

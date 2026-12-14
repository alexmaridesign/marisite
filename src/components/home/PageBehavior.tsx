"use client";

import { useEffect } from "react";
import { caseBridge } from "@/lib/case-bridge";
import { onReducedMotionChange, prefersReducedMotion } from "@/lib/reduced-motion";
import { cancelAllMotionScrolls, installScrollMotionCancel, scrollWithMotion } from "@/lib/scroll-motion";

function decodedHashId(): string | null {
  if (location.hash.length < 2) return null;
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return null;
  }
}

// Page-wide behaviour of the main page: block reveal on scroll, anchor scrolling,
// the section hash cleanup, and pausing the process decorations off screen. Renders nothing.
export function PageBehavior() {
  useEffect(() => {
    const root = document.documentElement;
    const revealItems = document.querySelectorAll<HTMLElement>(".reveal");
    let revealObserver: IntersectionObserver | null = null;

    if (!prefersReducedMotion() && "IntersectionObserver" in window) {
      root.classList.add("motion-ready");
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver?.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
      );
      revealItems.forEach((item) => revealObserver?.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }

    const stopReducedMotion = onReducedMotionChange((reduce) => {
      cancelAllMotionScrolls();
      if (!reduce) return;
      revealObserver?.disconnect();
      root.classList.remove("motion-ready");
      revealItems.forEach((item) => item.classList.add("is-visible"));
    });

    const abort = new AbortController();
    const { signal } = abort;

    document.addEventListener(
      "click",
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href*="#"]') : null;
        if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
        const url = new URL(link.href, window.location.href);
        if (
          url.origin !== location.origin ||
          url.pathname !== location.pathname ||
          url.search !== location.search ||
          url.hash.length < 2
        )
          return;
        let id: string;
        try {
          id = decodeURIComponent(url.hash.slice(1));
        } catch {
          return;
        }
        const target = document.getElementById(id);
        if (!target || caseBridge.dialog()?.isOpen()) return;
        // Scroll only: a section hash left in the address bar gets shared and reopened, and the
        // page then opens at that section instead of the top.
        event.preventDefault();
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
          target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
        }
        target.focus({ preventScroll: true });
        scrollWithMotion(document.scrollingElement, target.getBoundingClientRect().top + window.scrollY);
      },
      { signal },
    );

    // Arriving from another page at /#contact: the browser scrolls there, then the hash goes,
    // so a copied or reopened address starts at the top again. Case links (#case/…) stay.
    const dropSectionHash = () => {
      if (location.hash.startsWith("#case/")) return;
      const id = decodedHashId();
      if (id && document.getElementById(id)?.matches("section")) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
    };
    if (document.readyState === "complete") dropSectionHash();
    else window.addEventListener("load", dropSectionHash, { signal });

    const stopScrollCancel = installScrollMotionCancel();

    // Pause the process section's decorative loops while it is off screen.
    const processSection = document.querySelector("section.process");
    const processObserver =
      processSection && "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => processSection.classList.toggle("is-offscreen", !entries.at(-1)?.isIntersecting),
            { rootMargin: "120px 0px" },
          )
        : null;
    if (processSection) processObserver?.observe(processSection);

    return () => {
      abort.abort();
      revealObserver?.disconnect();
      processObserver?.disconnect();
      stopReducedMotion();
      stopScrollCancel();
      cancelAllMotionScrolls();
    };
  }, []);

  return null;
}

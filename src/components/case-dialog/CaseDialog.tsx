"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CaseCta } from "@/components/case-cta/CaseCta";
import { motionMs } from "@/lib/motion-tokens";
import { caseIndexBySlug, cases } from "@/data/cases";
import type { CaseItem, CaseMedia } from "@/data/cases";
import { caseBridge } from "@/lib/case-bridge";
import { onReducedMotionChange, prefersReducedMotion } from "@/lib/reduced-motion";
import { cancelMotionScroll, scrollWithMotion } from "@/lib/scroll-motion";
import { cancelUiMotion, playUiMotion, waitForUiMotion, type UiMotion } from "@/lib/ui-motion";

const PLACEHOLDER = "/assets/visual-in-development.png";

// Case addresses: #case/<slug>. One history entry per opened case; switching cases
// inside the dialog replaces it, closing steps back (or strips the hash on a direct load).
const CASE_HASH_PREFIX = "#case/";
// Section pages (cases, identity, merch…) open a case here with ?from=<page>; closing it goes back there.
const CASE_RETURN_PAGES = ["cases", "identity", "merch", "illustrations", "apps", "social"];
const SCROLL_RELEASE_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"];

type Story = {
  about: string[];
  task: { paragraphs?: string[]; items?: string[] };
  stages: { title?: string; paragraphs?: string[]; media?: CaseMedia[] }[];
  result: { paragraphs?: string[] };
  media: CaseMedia[];
  cover: CaseMedia | null;
};

type CardTransition = {
  elements: Element[];
  ghost: HTMLElement | null;
  closeRequested: boolean;
  ready: Promise<void>;
};

type CaseController = {
  openViewer(media: CaseMedia, opener: HTMLElement): void;
  openCover(): void;
};

// Approved case content goes in item.story without changing the reader layout.
// Unfinished visual slots use the supplied placeholder.
function getCaseStory(item: CaseItem): Story {
  const story = item.story ?? {};
  const artwork = item.caseImage;
  const logo = item.companyImage;
  const existingMedia: CaseMedia[] = [];
  if (artwork)
    existingMedia.push({ src: PLACEHOLDER, alt: `Визуал кейса ${item.title} в\u00a0разработке`, crop: "placeholder" });
  if (logo && logo !== artwork)
    existingMedia.push({
      src: PLACEHOLDER,
      alt: `Визуал бренда ${item.company} в\u00a0разработке`,
      crop: "placeholder",
    });
  return {
    about: story.about?.length ? story.about : [item.copy],
    task: story.task ?? {},
    stages: story.stages ?? [],
    result: story.result ?? {},
    media: story.result?.media ?? existingMedia,
    cover: story.cover ?? existingMedia[0] ?? null,
  };
}

const normalizeIndex = (index: number) => (index + cases.length) % cases.length;

function Paragraphs({ items, empty = "" }: { items?: string[]; empty?: string }) {
  const valid = items?.filter((text) => text.trim()) ?? [];
  if (!valid.length) return empty ? <p className="case-reader-empty">{empty}</p> : null;
  return valid.map((text, index) => (
    <p className="case-reader-paragraph" key={index}>
      {text}
    </p>
  ));
}

function Gallery({ media, onOpen }: { media?: CaseMedia[]; onOpen: (media: CaseMedia, opener: HTMLElement) => void }) {
  return (media ?? []).map((item, index) => (
    <figure className="case-reader-media" key={`${item.src}-${index}`}>
      <button
        className="case-reader-image-button"
        type="button"
        aria-label={`Увеличить: ${item.alt}`}
        onClick={(event) => onOpen(item, event.currentTarget)}
      >
        <img
          loading="lazy"
          decoding="async"
          src={item.src}
          alt={item.alt}
          data-case-dialog-crop={item.crop ?? "none"}
        />
      </button>
      {item.caption ? <figcaption>{item.caption}</figcaption> : null}
    </figure>
  ));
}

function requireElement<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Case dialog markup is missing ${selector}`);
  return element;
}

export function CaseDialog() {
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const controllerRef = useRef<CaseController | null>(null);

  const item = cases[index] ?? cases[0];
  const previous = cases[normalizeIndex(index - 1)];
  const next = cases[normalizeIndex(index + 1)];

  useEffect(() => {
    const host = dialogRef.current;
    if (!host) return;
    const dialog: HTMLDialogElement = host;

    const card = requireElement<HTMLElement>(dialog, ".case-dialog-card");
    const stack = requireElement<HTMLElement>(dialog, ".case-dialog-stack");
    const stackCards = Array.from(dialog.querySelectorAll<HTMLElement>(".case-dialog-stack-card"));
    const closeButton = requireElement<HTMLButtonElement>(dialog, "[data-case-dialog-close]");
    const prevButton = requireElement<HTMLButtonElement>(dialog, "[data-case-dialog-prev]");
    const nextButton = requireElement<HTMLButtonElement>(dialog, "[data-case-dialog-next]");
    const surface = requireElement<HTMLElement>(dialog, "[data-case-reader-surface]");
    const scroller = requireElement<HTMLElement>(dialog, "[data-case-reader-scroll]");
    const heading = requireElement<HTMLElement>(dialog, "[data-case-reader-heading]");
    const cover = requireElement<HTMLButtonElement>(dialog, "[data-case-reader-cover]");
    const sections = Array.from(dialog.querySelectorAll<HTMLElement>("[data-case-section]"));
    const sectionLinks = Array.from(dialog.querySelectorAll<HTMLAnchorElement>("[data-case-section-link]"));
    const viewer = requireElement<HTMLElement>(dialog, "[data-case-image-viewer]");
    const viewerBack = requireElement<HTMLButtonElement>(dialog, "[data-case-image-viewer-back]");
    const viewerImage = requireElement<HTMLImageElement>(dialog, "[data-case-image-viewer-image]");
    const viewerCaption = requireElement<HTMLElement>(dialog, "[data-case-image-viewer-caption]");
    const viewerFrame = requireElement<HTMLElement>(viewer, ".case-image-viewer-frame");

    const returnPage = CASE_RETURN_PAGES.find((page) => page === new URLSearchParams(location.search).get("from"));
    let activeIndex = 0;
    let returnFocus: HTMLElement | null = null;
    let autoWasPaused = false;
    let selectionChanged = false;
    let scrollFrame = 0;
    let anchorTarget: string | null = null;
    let viewerReturnFocus: HTMLElement | null = null;
    let activeCover: CaseMedia | null = null;
    let closingPromise: Promise<void> | null = null;
    let motionSerial = 0;
    let switchSerial = 0;
    let transitionState: CardTransition | null = null;
    let viewerSerial = 0;
    let historyPushed = false;
    let closedByHistory = false;
    let disposed = false;

    const carousel = () => caseBridge.carousel();

    function clearExitStyles() {
      [card, ...stackCards].forEach((element) => {
        element.style.removeProperty("--case-exit-opacity");
        element.style.removeProperty("--case-exit-transform");
        element.style.removeProperty("opacity");
        element.style.removeProperty("transform");
      });
      dialog.style.removeProperty("--case-backdrop-exit-opacity");
      dialog.style.removeProperty("--case-close-center-delay");
      dialog.style.removeProperty("--case-close-side-duration");
    }

    function clearTransition(transition = transitionState) {
      if (!transition || transitionState !== transition) return;
      transition.elements.forEach(cancelUiMotion);
      transition.ghost?.remove();
      transitionState = null;
      dialog.classList.remove("is-switching");
      card.style.removeProperty("opacity");
      card.style.removeProperty("transform");
      stackCards.forEach((element) => {
        if (transition.closeRequested && dialog.open) element.style.opacity = "0";
        else element.style.removeProperty("opacity");
        element.style.removeProperty("transform");
      });
      stack.inert = Boolean(closingPromise);
      card.inert = Boolean(closingPromise);
    }

    function setActiveSection(name: string) {
      sectionLinks.forEach((link) => {
        const isActive = link.dataset.caseSectionLink === name;
        link.classList.toggle("is-active", isActive);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    function sectionTop(section: HTMLElement) {
      const first = sections[0];
      return first ? section.getBoundingClientRect().top - first.getBoundingClientRect().top : 0;
    }

    function updateActiveSection() {
      if (!dialog.open || !sections.length) return;
      if (anchorTarget) {
        setActiveSection(anchorTarget);
        return;
      }
      const threshold = scroller.getBoundingClientRect().top + Math.min(140, scroller.clientHeight * 0.28);
      let current = sections[0];
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= threshold) current = section;
      });
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2)
        current = sections[sections.length - 1];
      if (current?.dataset.caseSection) setActiveSection(current.dataset.caseSection);
    }

    function queueSectionUpdate() {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateActiveSection();
      });
    }

    function closeViewer({ returnFocus: restoreFocus = true, immediate = false } = {}): Promise<void> {
      if (viewer.hidden) return Promise.resolve();
      const serial = ++viewerSerial;
      const finish = () => {
        if (serial !== viewerSerial) return;
        viewer.hidden = true;
        dialog.classList.remove("is-viewing-image");
        surface.inert = false;
        surface.removeAttribute("aria-hidden");
        viewerImage.removeAttribute("src");
        if (restoreFocus && viewerReturnFocus?.isConnected) viewerReturnFocus.focus({ preventScroll: true });
        viewerReturnFocus = null;
        if (!immediate && dialog.open && !dialog.classList.contains("is-closing")) {
          playUiMotion(surface, [
            { opacity: 0.7, transform: "translateY(5px)" },
            { opacity: 1, transform: "translateY(0)" },
          ]);
        }
      };
      if (immediate || prefersReducedMotion()) {
        cancelUiMotion(viewer);
        finish();
        return Promise.resolve();
      }
      const style = getComputedStyle(viewer);
      const animation = playUiMotion(
        viewer,
        [
          { opacity: style.opacity, transform: style.transform },
          { opacity: 0, transform: "translateY(8px)" },
        ],
        { duration: motionMs("--motion-fast", 160) },
      );
      return (animation?.finished.catch(() => {}) ?? Promise.resolve()).then(finish);
    }

    function openViewer(media: CaseMedia, opener: HTMLElement) {
      if (!dialog.open || dialog.classList.contains("is-closing") || !media.src) return;
      ++viewerSerial;
      const opacity = viewer.hidden ? 0 : Number(getComputedStyle(viewer).opacity);
      viewerReturnFocus = opener;
      viewerImage.src = media.src;
      viewerImage.alt = media.alt;
      viewerCaption.textContent = media.caption ?? media.alt;
      viewer.hidden = false;
      viewerFrame.scrollTo({ top: 0, left: 0, behavior: "instant" });
      dialog.classList.add("is-viewing-image");
      surface.inert = true;
      surface.setAttribute("aria-hidden", "true");
      viewerBack.focus({ preventScroll: true });
      playUiMotion(viewer, [
        { opacity, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ]);
    }

    // Content comes from React state; flushSync makes it land before the scroll and focus work below.
    function renderCase(requested: number) {
      const normalized = normalizeIndex(requested);
      closeViewer({ returnFocus: false, immediate: true });
      activeIndex = normalized;
      flushSync(() => setIndex(normalized));
      activeCover = getCaseStory(cases[normalized]!).cover;
      cancelMotionScroll(scroller);
      scroller.scrollTo({ top: 0, behavior: "instant" });
      anchorTarget = null;
      setActiveSection("about");
    }

    function caseIndexFromHash() {
      if (!location.hash.startsWith(CASE_HASH_PREFIX)) return -1;
      let slug: string;
      try {
        slug = decodeURIComponent(location.hash.slice(CASE_HASH_PREFIX.length));
      } catch {
        return -1;
      }
      return caseIndexBySlug(slug);
    }

    function syncHash(requested: number) {
      const hash = `${CASE_HASH_PREFIX}${cases[normalizeIndex(requested)]!.slug}`;
      if (location.hash !== hash) history.replaceState(history.state, "", hash);
    }

    function openCase(
      opener: HTMLElement | null,
      { index: requested, fromHistory = false }: { index?: number; fromHistory?: boolean } = {},
    ) {
      const startIndex = requested ?? Math.max(0, carousel()?.renderedIndex() ?? 0);
      const { page } = cases[normalizeIndex(startIndex)]!;
      if (page) {
        // From an address (#case/…) the entry is replaced, so that "back" does not land here again.
        if (fromHistory) location.replace(page);
        else location.assign(page);
        return;
      }
      if (dialog.open) {
        if (dialog.classList.contains("is-closing")) {
          ++motionSerial;
          closingPromise = null;
          dialog.classList.remove("is-closing");
          card.inert = false;
          stack.inert = false;
          clearExitStyles();
        }
        return;
      }
      ++motionSerial;
      card.inert = false;
      stack.inert = false;
      dialog.classList.remove("has-switched");
      dialog.classList.remove("is-closing");
      clearExitStyles();

      returnFocus = opener;
      autoWasPaused = carousel()?.isAutoPausedByUser() ?? false;
      selectionChanged = false;
      carousel()?.pauseAutoByUser();
      renderCase(startIndex);
      historyPushed = false;
      if (!fromHistory) {
        history.pushState(null, "", `${CASE_HASH_PREFIX}${cases[normalizeIndex(startIndex)]!.slug}`);
        historyPushed = true;
      }

      const scrollbarGap = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
      document.body.style.setProperty("--case-dialog-scrollbar-gap", `${scrollbarGap}px`);
      document.documentElement.classList.add("case-dialog-is-open");
      document.body.classList.add("case-dialog-is-open");
      dialog.showModal();
      stack.inert =
        !prefersReducedMotion() &&
        stackCards.some(
          (element) => element.offsetWidth > 0 && getComputedStyle(element).animationName.includes("-in"),
        );
      carousel()?.suspendRendering();
      cancelMotionScroll(scroller);
      scroller.scrollTo({ top: 0, behavior: "instant" });
      setActiveSection("about");
      requestAnimationFrame(() => closeButton.focus({ preventScroll: true }));
    }

    function closeCase(): Promise<void> {
      if (!dialog.open) return Promise.resolve();
      if (closingPromise) return closingPromise;
      cancelMotionScroll(scroller);
      const serial = ++motionSerial;
      const transition = transitionState;
      if (transition) transition.closeRequested = true;
      card.inert = true;
      stack.inert = true;
      closingPromise = (transition?.ready ?? Promise.resolve()).then(async () => {
        if (serial !== motionSerial || !dialog.open) return;
        ++switchSerial;
        if (prefersReducedMotion()) {
          dialog.close();
          return;
        }
        const elements = [card, ...stackCards];
        const startStyles = elements.map((element) => {
          const style = getComputedStyle(element);
          return { opacity: style.opacity, transform: style.transform, visible: element.offsetWidth > 0 };
        });
        const centerDelay = startStyles.slice(1).some((style) => style.visible && Number(style.opacity) > 0.01)
          ? motionMs("--motion-close-center-delay", 560)
          : 0;
        const backdropOpacity = getComputedStyle(dialog, "::backdrop").opacity;
        elements.forEach((element, elementIndex) => {
          cancelUiMotion(element);
          element.style.removeProperty("opacity");
          element.style.removeProperty("transform");
          element.style.setProperty("--case-exit-opacity", startStyles[elementIndex]!.opacity);
          element.style.setProperty("--case-exit-transform", startStyles[elementIndex]!.transform);
        });
        dialog.style.setProperty("--case-backdrop-exit-opacity", backdropOpacity);
        dialog.style.setProperty("--case-close-center-delay", `${centerDelay}ms`);
        dialog.style.setProperty("--case-close-side-duration", centerDelay ? "var(--motion-close-side)" : "0ms");
        dialog.classList.add("is-closing");
        await waitForUiMotion([dialog, ...elements], centerDelay + 450);
        if (serial === motionSerial && dialog.open) dialog.close();
      });
      return closingPromise;
    }

    function stepCase(direction: -1 | 1): Promise<void> {
      if (!dialog.open || closingPromise) return Promise.resolve();
      if (transitionState) return transitionState.ready;
      const nextIndex = normalizeIndex(activeIndex + direction);
      const { page } = cases[nextIndex]!;
      if (page) {
        location.assign(page);
        return Promise.resolve();
      }
      const serial = ++switchSerial;
      selectionChanged = true;
      cancelMotionScroll(scroller);
      if (prefersReducedMotion()) {
        dialog.classList.add("has-switched");
        renderCase(nextIndex);
        syncHash(nextIndex);
        carousel()?.select(nextIndex);
        heading.focus({ preventScroll: true });
        return Promise.resolve();
      }

      // Read the visible positions before disabling the filled entrance animations.
      const sourceIndex = direction < 0 ? 0 : 1;
      const source = stackCards[sourceIndex]!;
      const sourceRect = source.getBoundingClientRect();
      const dialogRect = dialog.getBoundingClientRect();
      const centerStyle = getComputedStyle(card);
      const centerStart = { opacity: centerStyle.opacity, transform: centerStyle.transform };
      const sideStarts = stackCards.map((element) => {
        const style = getComputedStyle(element);
        return { opacity: style.opacity, transform: style.transform };
      });
      const target = { left: card.offsetLeft, top: card.offsetTop, width: card.offsetWidth, height: card.offsetHeight };
      const hasSideCards = source.offsetWidth > 0 && source.offsetHeight > 0;
      const elements: Element[] = [card, ...stackCards];
      let resolveReady: () => void = () => {};
      const transition: CardTransition = {
        elements,
        ghost: null,
        closeRequested: false,
        ready: new Promise<void>((resolve) => {
          resolveReady = resolve;
        }),
      };
      transitionState = transition;
      dialog.classList.add("is-switching", "has-switched");
      card.inert = true;
      stack.inert = true;
      elements.forEach(cancelUiMotion);
      card.style.opacity = "0";
      stackCards.forEach((element) => {
        element.style.opacity = "0";
      });

      const run = async () => {
        try {
          let promotion: UiMotion | null | undefined;
          if (hasSideCards) {
            const sourceStyle = sideStarts[sourceIndex]!;
            const matrix = new DOMMatrix(sourceStyle.transform === "none" ? undefined : sourceStyle.transform);
            matrix.e = 0;
            matrix.f = 0;
            const ghost = document.createElement("div");
            ghost.className = "case-dialog-transition-card";
            ghost.inert = true;
            ghost.setAttribute("aria-hidden", "true");
            [source.querySelector("img"), source.querySelector("span")].forEach((element) => {
              if (!element) return;
              const copy = element.cloneNode(true) as Element;
              Array.from(copy.attributes).forEach((attribute) => {
                if (attribute.name === "id" || attribute.name.startsWith("data-")) copy.removeAttribute(attribute.name);
              });
              ghost.append(copy);
            });
            Object.assign(ghost.style, {
              left: `${target.left}px`,
              top: `${target.top}px`,
              width: `${target.width}px`,
              height: `${target.height}px`,
              transform: "none",
            });
            transition.ghost = ghost;
            transition.elements.push(ghost, ...Array.from(ghost.children));
            dialog.append(ghost);
            promotion = playUiMotion(
              ghost,
              [
                {
                  left: `${sourceRect.left + sourceRect.width / 2 - dialogRect.left - source.offsetWidth / 2}px`,
                  top: `${sourceRect.top + sourceRect.height / 2 - dialogRect.top - source.offsetHeight / 2}px`,
                  width: `${source.offsetWidth}px`,
                  height: `${source.offsetHeight}px`,
                  transform: matrix.toString(),
                  opacity: sourceStyle.opacity,
                },
                {
                  left: `${target.left}px`,
                  top: `${target.top}px`,
                  width: `${target.width}px`,
                  height: `${target.height}px`,
                  transform: "none",
                  opacity: 1,
                },
              ],
              { duration: motionMs("--motion-case-promote", 540) },
            );
            Array.from(ghost.children).forEach((element) => {
              const opacity = getComputedStyle(element).opacity;
              (element as HTMLElement).style.opacity = "0";
              playUiMotion(element, [{ opacity }, { opacity: 0 }], { duration: motionMs("--motion-case-ghost", 300) });
            });
          }
          const outgoing = playUiMotion(
            card,
            [
              centerStart,
              {
                opacity: 0,
                transform: `translateX(${-direction * (hasSideCards ? 130 : 24)}px) rotate(${-direction * (hasSideCards ? 2 : 0)}deg) scale(0.97)`,
              },
            ],
            { duration: hasSideCards ? motionMs("--motion-case-out", 420) : motionMs("--motion-fast", 160) },
          );
          stackCards.forEach((element, elementIndex) => {
            if (element === source) return;
            playUiMotion(
              element,
              [
                sideStarts[elementIndex]!,
                {
                  opacity: 0,
                  transform: `translateX(${elementIndex === 0 ? 80 : -80}px) rotate(${elementIndex === 0 ? -3 : 3}deg) scale(0.94)`,
                },
              ],
              { duration: motionMs("--motion-case-side-out", 360) },
            );
          });
          await ((promotion ?? outgoing)?.finished.catch(() => {}) ?? Promise.resolve());
          if (serial !== switchSerial || !dialog.open) return;
          renderCase(nextIndex);
          syncHash(nextIndex);
          carousel()?.select(nextIndex);
          const incoming = playUiMotion(
            card,
            [
              { opacity: 0, transform: `translateX(${hasSideCards ? 0 : direction * 24}px) scale(0.99)` },
              { opacity: 1, transform: "none" },
            ],
            { duration: motionMs("--motion-case-in", 260) },
          );
          if (transition.ghost) {
            transition.ghost.style.opacity = "0";
            playUiMotion(transition.ghost, [{ opacity: 1 }, { opacity: 0 }], {
              duration: motionMs("--motion-case-in", 260),
            });
          }
          await (incoming?.finished.catch(() => {}) ?? Promise.resolve());
          if (serial !== switchSerial || !dialog.open) return;
          clearTransition(transition);
          if (!transition.closeRequested) {
            stackCards.forEach((element, elementIndex) =>
              playUiMotion(
                element,
                [
                  {
                    opacity: 0,
                    transform: `translateX(${elementIndex === 0 ? 80 : -80}px) rotate(${elementIndex === 0 ? -3 : 3}deg) scale(0.94)`,
                  },
                  {
                    opacity: 1,
                    transform: `translateX(${elementIndex === 0 ? -12 : 12}px) rotate(${elementIndex === 0 ? -8 : 8}deg) scale(0.94)`,
                  },
                ],
                { duration: motionMs("--motion-case-side-in", 650) },
              ),
            );
            heading.focus({ preventScroll: true });
          }
        } finally {
          clearTransition(transition);
          resolveReady();
        }
      };
      run().catch(() => {});
      return transition.ready;
    }

    const disposers: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(
      target: HTMLElement,
      type: K,
      handler: (event: HTMLElementEventMap[K]) => void,
      options?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, handler, options);
      disposers.push(() => target.removeEventListener(type, handler, options));
    };
    const onWindow = <K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void) => {
      window.addEventListener(type, handler);
      disposers.push(() => window.removeEventListener(type, handler));
    };

    on(closeButton, "click", () => void closeCase());
    on(prevButton, "click", () => void stepCase(-1));
    on(nextButton, "click", () => void stepCase(1));
    stackCards.forEach((button) =>
      on(button, "click", () => void stepCase(button.dataset.caseStackDirection === "-1" ? -1 : 1)),
    );
    on(stack, "animationstart", (event) => {
      const { animationName } = event as AnimationEvent;
      if (
        animationName.startsWith("case-stack-") &&
        animationName.endsWith("-in") &&
        !closingPromise &&
        !transitionState
      ) {
        stack.inert = false;
      }
    });
    on(cover, "click", () => {
      if (activeCover) openViewer(activeCover, cover);
    });
    on(viewerBack, "click", () => void closeViewer());
    on(viewerImage, "load", () => {
      const width = Math.min(900, Math.max(320, viewerImage.naturalWidth));
      viewerImage.style.setProperty("--case-image-width", `${width}px`);
    });

    sectionLinks.forEach((link) => {
      on(link, "click", (event) => {
        event.preventDefault();
        const section = sections.find((entry) => entry.dataset.caseSection === link.dataset.caseSectionLink);
        if (!section?.dataset.caseSection) return;
        anchorTarget = section.dataset.caseSection;
        setActiveSection(anchorTarget);
        scrollWithMotion(scroller, sectionTop(section));
        section.focus({ preventScroll: true });
      });
    });

    const releaseAnchor = () => {
      anchorTarget = null;
      cancelMotionScroll(scroller);
      queueSectionUpdate();
    };
    on(scroller, "scroll", queueSectionUpdate, { passive: true });
    on(scroller, "wheel", releaseAnchor, { passive: true });
    on(scroller, "touchstart", releaseAnchor, { passive: true });
    on(scroller, "pointerdown", (event) => {
      if (event.target === scroller) releaseAnchor();
    });
    on(scroller, "keydown", (event) => {
      if (SCROLL_RELEASE_KEYS.includes(event.key)) releaseAnchor();
    });
    onWindow("resize", () => {
      if (dialog.open && anchorTarget) {
        const section = sections.find((entry) => entry.dataset.caseSection === anchorTarget);
        if (section) scroller.scrollTo({ top: sectionTop(section), behavior: "instant" });
      }
      queueSectionUpdate();
    });

    on(dialog, "click", (event) => {
      if (event.target === dialog) void closeCase();
    });
    on(dialog, "keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (!viewer.hidden) void closeViewer();
      else void closeCase();
    });
    on(dialog, "cancel", (event) => {
      event.preventDefault();
      if (!viewer.hidden) void closeViewer();
      else void closeCase();
    });
    on(dialog, "close", () => {
      ++motionSerial;
      ++switchSerial;
      closingPromise = null;
      clearTransition();
      dialog.classList.remove("is-closing");
      dialog.classList.remove("has-switched");
      card.inert = false;
      stack.inert = false;
      clearExitStyles();
      void closeViewer({ returnFocus: false, immediate: true });
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      document.documentElement.classList.remove("case-dialog-is-open");
      document.body.classList.remove("case-dialog-is-open");
      document.body.style.removeProperty("--case-dialog-scrollbar-gap");
      carousel()?.setAutoPausedByUser(selectionChanged || autoWasPaused);
      if (returnPage && document.documentElement.classList.contains("case-from-section")) {
        // Back to the section page the visitor came from, at the same scroll position.
        const cameFromSection = document.referrer.startsWith(location.origin) && history.length > 1;
        if (cameFromSection) history.back();
        else location.replace(`/${returnPage}`);
        return;
      }
      if (!closedByHistory && location.hash.startsWith(CASE_HASH_PREFIX)) {
        // Drop the case address without leaving a stray entry, so Back never reopens it.
        if (historyPushed) history.back();
        else history.replaceState(null, "", location.pathname + location.search);
      }
      closedByHistory = false;
      historyPushed = false;
      returnFocus?.focus({ preventScroll: true });
      returnFocus = null;
      carousel()?.wake();
    });

    disposers.push(
      onReducedMotionChange((reduce) => {
        [card, ...stackCards, viewer].forEach(cancelUiMotion);
        cancelMotionScroll(scroller);
        if (reduce && dialog.open && !closingPromise && !transitionState) stack.inert = false;
      }),
    );

    onWindow("popstate", () => {
      const target = caseIndexFromHash();
      if (target < 0) {
        if (!dialog.open) return;
        // The browser already moved back; close without touching history again.
        closedByHistory = true;
        void closeCase();
        return;
      }
      if (!dialog.open || dialog.classList.contains("is-closing")) {
        openCase(null, { index: target, fromHistory: true });
        if (activeIndex !== target) renderCase(target);
        historyPushed = true;
        selectionChanged = true;
        closedByHistory = false;
        carousel()?.select(target, { immediate: true });
      } else if (target !== activeIndex) {
        renderCase(target);
        selectionChanged = true;
        carousel()?.select(target, { immediate: true });
      }
    });

    disposers.push(
      caseBridge.registerDialog({
        open: (opener, options) => openCase(opener, options),
        isOpen: () => dialog.open,
      }),
    );
    controllerRef.current = {
      openViewer,
      openCover: () => {
        if (activeCover) openViewer(activeCover, cover);
      },
    };

    // A case opened from a section page: the page behind it stays hidden (also set before paint by the inline script in src/app/page.tsx).
    if (returnPage && location.hash.startsWith(CASE_HASH_PREFIX))
      document.documentElement.classList.add("case-from-section");

    // After the other effects of this commit, so the carousel has registered its handle.
    queueMicrotask(() => {
      if (disposed) return;
      const initial = caseIndexFromHash();
      if (initial >= 0) {
        openCase(null, { index: initial, fromHistory: true });
        carousel()?.select(initial, { immediate: true });
        carousel()?.setAutoPausedByUser(false);
        return;
      }
      // No such case: show the main page instead of hiding it behind a dialog that never opens.
      document.documentElement.classList.remove("case-from-section");
      if (location.hash.startsWith(CASE_HASH_PREFIX)) {
        history.replaceState(null, "", location.pathname + location.search);
      }
    });

    return () => {
      disposed = true;
      disposers.forEach((dispose) => dispose());
      controllerRef.current = null;
      cancelMotionScroll(scroller);
      cancelAnimationFrame(scrollFrame);
      transitionState?.ghost?.remove();
      [card, ...stackCards, viewer, surface].forEach(cancelUiMotion);
      if (dialog.open) dialog.close();
      dialog.classList.remove("is-closing", "has-switched", "is-switching", "is-viewing-image");
      document.documentElement.classList.remove("case-dialog-is-open");
      document.body.classList.remove("case-dialog-is-open");
      document.body.style.removeProperty("--case-dialog-scrollbar-gap");
    };
  }, []);

  const story = getCaseStory(item!);
  const taskItems = story.task.items?.filter((text) => text.trim()) ?? [];
  const openViewer = (media: CaseMedia, opener: HTMLElement) => controllerRef.current?.openViewer(media, opener);
  const resultEmpty = !story.media.length && !story.result.paragraphs?.some((text) => text.trim());

  return (
    <dialog
      ref={dialogRef}
      className="case-dialog"
      id="case-dialog"
      aria-labelledby="case-dialog-title"
      aria-describedby="case-dialog-copy"
      data-case-dialog=""
    >
      <nav className="case-dialog-stack" aria-label="Соседние кейсы">
        <button
          className="case-dialog-stack-card case-dialog-stack-card--previous"
          type="button"
          data-case-stack-direction="-1"
          aria-label={`Открыть предыдущий кейс: ${previous!.title}`}
        >
          <img src={PLACEHOLDER} alt="" data-case-stack-previous-image="" data-case-dialog-crop="none" />
          <span data-case-stack-previous-title="">{previous!.title}</span>
          <span className="case-stack-arrow" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m14 6-6 6 6 6" />
            </svg>
          </span>
        </button>
        <button
          className="case-dialog-stack-card case-dialog-stack-card--next"
          type="button"
          data-case-stack-direction="1"
          aria-label={`Открыть следующий кейс: ${next!.title}`}
        >
          <img src={PLACEHOLDER} alt="" data-case-stack-next-image="" data-case-dialog-crop="none" />
          <span data-case-stack-next-title="">{next!.title}</span>
          <span className="case-stack-arrow" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m10 6 6 6-6 6" />
            </svg>
          </span>
        </button>
      </nav>
      <div className="case-stack-hints" aria-hidden="true">
        <div className="case-stack-hint--previous">
          <span className="case-stack-hint-direction">Предыдущий кейс</span>
          <strong data-case-stack-previous-hint="">{previous!.title}</strong>
        </div>
        <div className="case-stack-hint--next">
          <span className="case-stack-hint-direction">Следующий кейс</span>
          <strong data-case-stack-next-hint="">{next!.title}</strong>
        </div>
      </div>
      <article className="case-dialog-card">
        <div className="case-reader-surface" data-case-reader-surface="">
          <header className="case-dialog-topbar">
            <div className="case-dialog-brand">
              <img src={item!.companyImage} alt="" data-case-dialog-company-image="" data-case-dialog-crop="none" />
              <span id="case-dialog-title" data-case-dialog-title="">
                {item!.title}
              </span>
            </div>
            <span className="case-dialog-counter" data-case-dialog-counter="">
              {String(index + 1).padStart(2, "0")} / {String(cases.length).padStart(2, "0")}
            </span>
            <button className="case-dialog-close" type="button" aria-label="Закрыть кейс" data-case-dialog-close="">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          <div className="case-reader-layout">
            <aside className="case-reader-sidebar">
              <nav className="case-reader-contents" aria-label="Содержание кейса">
                <a
                  href="#case-section-about"
                  className="is-active"
                  aria-current="location"
                  data-case-section-link="about"
                >
                  О&nbsp;проекте
                </a>
                <a href="#case-section-task" data-case-section-link="task">
                  Задача
                </a>
                <a href="#case-section-stages" data-case-section-link="stages">
                  Этапы работы
                </a>
                <a href="#case-section-result" data-case-section-link="result">
                  Результат
                </a>
              </nav>
            </aside>

            <div
              className="case-reader-main"
              data-case-reader-scroll=""
              tabIndex={0}
              role="region"
              aria-label="История проекта"
            >
              <section
                className="case-reader-section case-reader-section--about"
                id="case-section-about"
                data-case-section="about"
                tabIndex={-1}
                aria-labelledby="case-reader-heading"
              >
                <button
                  className="case-reader-cover"
                  type="button"
                  data-case-reader-cover=""
                  hidden={!story.cover?.src}
                  aria-label={`Увеличить: ${story.cover?.alt ?? item!.title}`}
                >
                  <img
                    src={story.cover?.src}
                    alt={story.cover?.alt ?? ""}
                    hidden={!story.cover?.src}
                    data-case-dialog-case-image=""
                    data-case-dialog-crop={story.cover?.crop ?? "none"}
                  />
                </button>
                <div className="case-dialog-intro">
                  <h2 className="case-reader-title" id="case-reader-heading" data-case-reader-heading="" tabIndex={-1}>
                    {item!.title}
                  </h2>
                  <p className="case-dialog-kind" data-case-dialog-kind="">
                    {item!.label}
                  </p>
                  <div id="case-dialog-copy" className="case-dialog-copy case-reader-prose" data-case-dialog-copy="">
                    <Paragraphs items={story.about} />
                  </div>
                </div>

                <dl className="case-dialog-meta">
                  <div>
                    <dt>Компания</dt>
                    <dd data-case-dialog-company="">{item!.company}</dd>
                  </div>
                  <div>
                    <dt>Направление</dt>
                    <dd data-case-dialog-type="">{item!.type}</dd>
                  </div>
                  <div>
                    <dt>Объём</dt>
                    <dd data-case-dialog-count="">{item!.count}</dd>
                  </div>
                </dl>
              </section>

              <section
                className="case-reader-section"
                id="case-section-task"
                data-case-section="task"
                tabIndex={-1}
                aria-labelledby="case-task-heading"
              >
                <h3 id="case-task-heading">Задача</h3>
                <div className="case-reader-prose" data-case-reader-task="">
                  <Paragraphs
                    items={story.task.paragraphs}
                    empty={taskItems.length ? "" : "Подробная задача пока не\u00a0добавлена."}
                  />
                  {taskItems.length ? (
                    <ul className="case-reader-task-list">
                      {taskItems.map((text, itemIndex) => (
                        <li key={itemIndex}>{text}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </section>

              <section
                className="case-reader-section"
                id="case-section-stages"
                data-case-section="stages"
                tabIndex={-1}
                aria-labelledby="case-stages-heading"
              >
                <h3 id="case-stages-heading">Этапы работы</h3>
                <div className="case-reader-stages" data-case-reader-stages="">
                  {story.stages.length ? (
                    story.stages.map((stage, stageIndex) => (
                      <article className="case-reader-step" key={stageIndex}>
                        <span className="case-reader-step-number">{String(stageIndex + 1).padStart(2, "0")}</span>
                        <h4>{stage.title ?? `Этап ${stageIndex + 1}`}</h4>
                        <div className="case-reader-prose">
                          <Paragraphs items={stage.paragraphs} />
                        </div>
                        {stage.media?.some((media) => media.src) ? (
                          <div className="case-reader-gallery">
                            <Gallery media={stage.media.filter((media) => media.src)} onOpen={openViewer} />
                          </div>
                        ) : null}
                      </article>
                    ))
                  ) : (
                    <Paragraphs empty={"Описание этапов работы пока не\u00a0добавлено."} />
                  )}
                </div>
              </section>

              <section
                className="case-reader-section"
                id="case-section-result"
                data-case-section="result"
                tabIndex={-1}
                aria-labelledby="case-result-heading"
              >
                <h3 id="case-result-heading">Результат</h3>
                <div className="case-reader-prose" data-case-reader-result="">
                  <Paragraphs
                    items={story.result.paragraphs}
                    empty={resultEmpty ? "Материалы проекта пока не\u00a0добавлены." : ""}
                  />
                </div>
                <div className="case-reader-gallery" data-case-reader-gallery="">
                  <Gallery media={story.media.filter((media) => media.src)} onOpen={openViewer} />
                </div>
              </section>

              <CaseCta key={item!.slug} item={item!} />

              <nav className="case-dialog-navigation" aria-label="Другие кейсы">
                <button
                  className="case-dialog-nav-button"
                  type="button"
                  data-case-dialog-prev=""
                  aria-label={`Предыдущий кейс: ${previous!.title}`}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                  <span>
                    <small>Предыдущий</small>
                    <strong data-case-dialog-prev-title="">{previous!.title}</strong>
                  </span>
                </button>
                <button
                  className="case-dialog-nav-button case-dialog-nav-button--next"
                  type="button"
                  data-case-dialog-next=""
                  aria-label={`Следующий кейс: ${next!.title}`}
                >
                  <span>
                    <small>Следующий</small>
                    <strong data-case-dialog-next-title="">{next!.title}</strong>
                  </span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>

        <section className="case-image-viewer" data-case-image-viewer="" hidden aria-label="Просмотр изображения">
          <header className="case-image-viewer-topbar">
            <button className="case-image-viewer-back" type="button" data-case-image-viewer-back="">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Вернуться к&nbsp;кейсу
            </button>
            <span className="case-image-viewer-label">Просмотр изображения</span>
          </header>
          <figure className="case-image-viewer-frame" tabIndex={0} aria-label="Изображение и подпись">
            <img alt="" data-case-image-viewer-image="" />
            <figcaption data-case-image-viewer-caption=""></figcaption>
          </figure>
        </section>
      </article>
    </dialog>
  );
}

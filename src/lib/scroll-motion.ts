import { motionMs } from "@/lib/motion-tokens";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// Smooth scrolling of the page or a scroll box with an ease-out quart. Any user input
// (wheel, touch, keys, resize) cancels it; installScrollMotionCancel wires those once per page.
type ScrollState = { frame: number };
const scrolls = new Map<Element, ScrollState>();

export function cancelMotionScroll(scroller: Element | null | undefined): void {
  if (!scroller) return;
  const state = scrolls.get(scroller);
  if (!state) return;
  cancelAnimationFrame(state.frame);
  scrolls.delete(scroller);
}

export function cancelAllMotionScrolls(): void {
  scrolls.forEach((_, scroller) => cancelMotionScroll(scroller));
}

export function scrollWithMotion(scroller: Element | null | undefined, requestedTop: number): void {
  if (!scroller) return;
  cancelMotionScroll(scroller);
  const from = scroller.scrollTop;
  const top = Math.max(0, Math.min(requestedTop, scroller.scrollHeight - scroller.clientHeight));
  if (prefersReducedMotion() || Math.abs(top - from) < 1) {
    scroller.scrollTo({ top, behavior: "instant" });
    return;
  }
  const shortest = motionMs("--motion-scroll-min", 420);
  const duration = Math.min(
    motionMs("--motion-scroll-max", 720),
    Math.max(shortest, shortest - 100 + Math.abs(top - from) * 0.09),
  );
  const start = performance.now();
  const state: ScrollState = { frame: 0 };
  scrolls.set(scroller, state);
  const tick = (now: number) => {
    if (scrolls.get(scroller) !== state) return;
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 4);
    scroller.scrollTo({ top: from + (top - from) * eased, behavior: "instant" });
    if (progress < 1) state.frame = requestAnimationFrame(tick);
    else scrolls.delete(scroller);
  };
  state.frame = requestAnimationFrame(tick);
}

const CANCEL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab", "Escape"];

export function installScrollMotionCancel(): () => void {
  const onKey = (event: KeyboardEvent) => {
    if (CANCEL_KEYS.includes(event.key)) cancelAllMotionScrolls();
  };
  const onVisibility = () => {
    if (document.hidden) cancelAllMotionScrolls();
  };
  const passive = { passive: true } as const;
  window.addEventListener("wheel", cancelAllMotionScrolls, passive);
  window.addEventListener("touchstart", cancelAllMotionScrolls, passive);
  window.addEventListener("pointerdown", cancelAllMotionScrolls, passive);
  window.addEventListener("resize", cancelAllMotionScrolls);
  window.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.removeEventListener("wheel", cancelAllMotionScrolls);
    window.removeEventListener("touchstart", cancelAllMotionScrolls);
    window.removeEventListener("pointerdown", cancelAllMotionScrolls);
    window.removeEventListener("resize", cancelAllMotionScrolls);
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

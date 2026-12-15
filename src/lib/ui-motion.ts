import { motionEasing, motionMs } from "@/lib/motion-tokens";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// Short UI animations through Web Animations, read from the element's current state.
// A new animation on the same element cancels the previous one, so motion is interruptible.
const running = new Map<Element, Animation>();

export function playUiMotion(
  element: Element | null | undefined,
  keyframes: Keyframe[] | PropertyIndexedKeyframes,
  {
    duration = motionMs("--motion-ui", 220),
    easing = motionEasing("--motion-ease", "cubic-bezier(0.22, 1, 0.36, 1)"),
  }: { duration?: number; easing?: string } = {},
): Animation | null {
  if (!element || prefersReducedMotion() || !element.animate) return null;
  running.get(element)?.cancel();
  const animation = element.animate(keyframes, { duration, easing });
  running.set(element, animation);
  animation.finished
    .catch(() => {})
    .finally(() => {
      if (running.get(element) === animation) running.delete(element);
    });
  return animation;
}

export function cancelUiMotion(element: Element): void {
  running.get(element)?.cancel();
}

export function waitForUiMotion(elements: (Element | null | undefined)[], timeout = 340): Promise<void> {
  if (prefersReducedMotion()) return Promise.resolve();
  const animations = elements.flatMap((element) => element?.getAnimations?.() ?? []);
  if (!animations.length) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, timeout);
    Promise.all(animations.map((animation) => animation.finished.catch(() => {}))).then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

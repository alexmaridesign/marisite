import { animate } from "motion/mini";
import { motionEase, motionMs } from "@/lib/motion-tokens";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// Short UI animations on Motion's Web Animations engine (motion/mini), from an explicit start
// pose to an end pose. A new animation on an element cancels its animations of the same
// properties, so motion is interruptible; animations of other properties keep running.
// Motion writes the end pose into the inline style, while the callers set and clear inline styles
// themselves. So when an animation ends or is cancelled, the animated inline properties go back to
// what they were before it started. The full `motion` animate keeps its own per-element values and
// parses transform strings, which breaks that; hence motion/mini.
type Value = string | number;
type Pose = Record<string, Value>;
type Bezier = [number, number, number, number];
type Running = { properties: string[]; stop(): void };

export type UiMotion = { finished: Promise<void>; cancel(): void };

const running = new Map<Element, Running[]>();
const cssName = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

export function playUiMotion(
  element: Element | null | undefined,
  [from, to]: [Pose, Pose],
  {
    duration = motionMs("--motion-ui", 220),
    delay = 0,
    ease = motionEase("--motion-ease", [0.22, 1, 0.36, 1]),
    keepEnd = false,
    evenIfReduced = false,
  }: {
    /** Milliseconds. */
    duration?: number;
    /** Milliseconds; the start pose holds during the delay. */
    delay?: number;
    ease?: Bezier;
    /** Hold the end pose until cancel(), like Web Animations' fill: "forwards". */
    keepEnd?: boolean;
    /** A plain fade that stays under prefers-reduced-motion. */
    evenIfReduced?: boolean;
  } = {},
): UiMotion | null {
  if (!(element instanceof HTMLElement) || (prefersReducedMotion() && !evenIfReduced)) return null;
  const properties = Object.keys(to).map(cssName);
  running
    .get(element)
    ?.filter((other) => other.properties.some((name) => properties.includes(name)))
    .forEach((other) => other.stop());

  const { style } = element;
  const before = properties.map((name) => [name, style.getPropertyValue(name)] as const);
  const restore = () =>
    before.forEach(([name, value]) => (value ? style.setProperty(name, value) : style.removeProperty(name)));
  const keyframes = Object.fromEntries(Object.entries(to).map(([name, end]) => [name, [from[name] ?? end, end]]));

  const controls = animate(element, keyframes, { duration: duration / 1000, delay: delay / 1000, ease });
  let done = false;
  let resolveFinished: () => void = () => {};
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });
  const entry: Running = {
    properties,
    stop() {
      if (!done) controls.cancel();
      done = true;
      const rest = running.get(element)?.filter((other) => other !== entry) ?? [];
      if (rest.length) running.set(element, rest);
      else running.delete(element);
      restore();
      resolveFinished();
    },
  };
  running.set(element, [...(running.get(element) ?? []), entry]);
  void Promise.resolve(controls.finished).then(
    () => {
      if (done) return;
      done = true;
      if (keepEnd) {
        resolveFinished();
        return;
      }
      entry.stop();
    },
    () => entry.stop(),
  );
  return { finished, cancel: () => entry.stop() };
}

export function cancelUiMotion(element: Element): void {
  running.get(element)?.forEach((entry) => entry.stop());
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

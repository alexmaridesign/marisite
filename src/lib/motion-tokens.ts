// Motion tokens from src/styles/theme.css, read at the moment of use, so Motion and CSS
// share one source of durations and curves.
type Bezier = [number, number, number, number];

const token = (name: string, element: Element = document.documentElement) =>
  getComputedStyle(element).getPropertyValue(name).trim();

/** A --motion-* duration in seconds (Motion's unit). Minifiers may write 620ms as .62s. */
export function motionSeconds(name: string, fallbackMs: number, element?: Element): number {
  const match = /^(-?[\d.]+)(ms|s)$/.exec(token(name, element));
  const ms = match ? Number(match[1]) * (match[2] === "s" ? 1000 : 1) : fallbackMs;
  return ms / 1000;
}

/** A --motion-* duration in milliseconds (Web Animations' unit). */
export function motionMs(name: string, fallbackMs: number, element?: Element): number {
  return motionSeconds(name, fallbackMs, element) * 1000;
}

/** A --motion-*-ease as a CSS easing string (Web Animations). */
export function motionEasing(name: string, fallback: string): string {
  return token(name) || fallback;
}

/** A --motion-*-ease cubic-bezier() as Motion's ease array. */
export function motionEase(name: string, fallback: Bezier): Bezier {
  const numbers = /cubic-bezier\(([^)]+)\)/.exec(token(name))?.[1]?.split(",").map(Number);
  return numbers?.length === 4 && numbers.every(Number.isFinite) ? (numbers as Bezier) : fallback;
}

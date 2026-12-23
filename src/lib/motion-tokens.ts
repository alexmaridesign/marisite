// Motion tokens from src/styles/theme.css, read at the moment of use, so Motion and CSS
// share one source of durations and curves.
type Bezier = [number, number, number, number];

// Empty while pages are rendered to HTML, so callers get their fallback there.
const token = (name: string, element?: Element) =>
  typeof document === "undefined"
    ? ""
    : getComputedStyle(element ?? document.documentElement)
        .getPropertyValue(name)
        .trim();

/** A --motion-* duration in seconds (Motion's unit). Minifiers may write 620ms as .62s. */
export function motionSeconds(name: string, fallbackMs: number, element?: Element): number {
  const match = /^(-?[\d.]+)(ms|s)$/.exec(token(name, element));
  const ms = match ? Number(match[1]) * (match[2] === "s" ? 1000 : 1) : fallbackMs;
  return ms / 1000;
}

/** A --motion-* duration in milliseconds. */
export function motionMs(name: string, fallbackMs: number, element?: Element): number {
  return motionSeconds(name, fallbackMs, element) * 1000;
}

export type Spring = { visualDuration: number; bounce: number };

/** A spring from --motion-<name>-spring (how long it looks, in time) and --motion-<name>-bounce. */
export function motionSpring(name: string, fallback: { ms: number; bounce: number }): Spring {
  const bounce = token(`--motion-${name}-bounce`);
  return {
    visualDuration: motionSeconds(`--motion-${name}-spring`, fallback.ms),
    bounce: bounce && Number.isFinite(Number(bounce)) ? Number(bounce) : fallback.bounce,
  };
}

/** A --motion-*-ease cubic-bezier() as Motion's ease array. */
export function motionEase(name: string, fallback: Bezier): Bezier {
  const numbers = /cubic-bezier\(([^)]+)\)/.exec(token(name))?.[1]?.split(",").map(Number);
  return numbers?.length === 4 && numbers.every(Number.isFinite) ? (numbers as Bezier) : fallback;
}

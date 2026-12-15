const QUERY = "(prefers-reduced-motion: reduce)";

// Read at the moment of use, so a change of the system setting applies without a reload.
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(QUERY).matches;
}

export function onReducedMotionChange(listener: (reduce: boolean) => void): () => void {
  const query = window.matchMedia(QUERY);
  const handler = (event: MediaQueryListEvent) => listener(event.matches);
  query.addEventListener("change", handler);
  return () => query.removeEventListener("change", handler);
}

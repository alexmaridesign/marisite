// Serious/critical axe violations that the old static site (main branch) already had, found with the same
// script on both sites. A new site violation counts as known when rule id and the selector match.
export const knownA11y: { id: string; selector: string }[] = [
  { id: "color-contrast", selector: ".brand-subtitle" },
  { id: "color-contrast", selector: ".brand-title" },
  { id: "color-contrast", selector: ".dev-strip-more" },
  { id: "color-contrast", selector: ".dev-strip-note" },
  { id: "color-contrast", selector: ".footer-dev" },
  { id: "color-contrast", selector: ".footer-dev > strong" },
  { id: "color-contrast", selector: ".footer-name" },
  { id: "color-contrast", selector: ".footer-tagline" },
  { id: "color-contrast", selector: ".is-compact" },
  { id: "color-contrast", selector: "h1" },
  { id: "color-contrast", selector: "strong" },
  // The two pills on the Meren Coffee cover: white on blue is the designer's choice.
  { id: "color-contrast", selector: ".meren-item:nth-child(2) > .meren-pill--sky.meren-pill.meren-layer" },
  { id: "color-contrast", selector: ".meren-item:nth-child(3) > .meren-pill--sky.meren-pill.meren-layer" },
  { id: "label-content-name-mismatch", selector: 'a[href$="#top"]' },
];

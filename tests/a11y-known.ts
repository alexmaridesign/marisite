// Serious/critical axe violations that the old static site (main branch) already had, found with the same
// script on both sites. A new site violation counts as known when rule id and the selector match.
export const knownA11y: { id: string; selector: string }[] = [
  { id: "color-contrast", selector: ".brand-subtitle" },
  { id: "color-contrast", selector: ".brand-title" },
  { id: "color-contrast", selector: '.case-nav > a[href$="cases"]' },
  { id: "color-contrast", selector: ".dev-strip-more" },
  { id: "color-contrast", selector: ".dev-strip-note" },
  { id: "color-contrast", selector: ".footer-dev" },
  { id: "color-contrast", selector: ".footer-dev > strong" },
  { id: "color-contrast", selector: ".footer-name" },
  { id: "color-contrast", selector: ".footer-tagline" },
  { id: "color-contrast", selector: ".is-compact" },
  // Added with the /apps section: the same tab color as the other section links.
  { id: "color-contrast", selector: 'a[href$="apps"]' },
  { id: "color-contrast", selector: 'a[href$="identity"]' },
  { id: "color-contrast", selector: 'a[href$="illustrations"]' },
  { id: "color-contrast", selector: 'a[href$="merch"]' },
  { id: "color-contrast", selector: 'a[href$="social"]' },
  { id: "color-contrast", selector: "h1" },
  { id: "color-contrast", selector: "strong" },
  { id: "label-content-name-mismatch", selector: 'a[href$="#top"]' },
];

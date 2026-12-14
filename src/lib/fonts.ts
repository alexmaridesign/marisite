import localFont from "next/font/local";

// One family per subset file: next/font/local has no unicode-range, so the browser picks the
// subset per glyph from the font stack (--font-sans, --font-display in theme.css).
// No fallback metrics: an adjusted fallback in the stack would catch glyphs before the next subset.
export const interCyrillic = localFont({
  src: "../fonts/inter-cyrillic-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter-cyrillic",
  adjustFontFallback: false,
  display: "swap",
});
export const interLatin = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter-latin",
  adjustFontFallback: false,
  display: "swap",
  preload: false,
});
export const interLatinExt = localFont({
  src: "../fonts/inter-latin-ext-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter-latin-ext",
  adjustFontFallback: false,
  display: "swap",
  preload: false,
});
export const delaCyrillic = localFont({
  src: "../fonts/dela-gothic-one-cyrillic-400-normal.woff2",
  weight: "400",
  variable: "--font-dela-cyrillic",
  adjustFontFallback: false,
  display: "swap",
});
export const delaLatin = localFont({
  src: "../fonts/dela-gothic-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-dela-latin",
  adjustFontFallback: false,
  display: "swap",
  preload: false,
});
export const delaLatinExt = localFont({
  src: "../fonts/dela-gothic-one-latin-ext-400-normal.woff2",
  weight: "400",
  variable: "--font-dela-latin-ext",
  adjustFontFallback: false,
  display: "swap",
  preload: false,
});

export const fontVariables = [interCyrillic, interLatin, interLatinExt, delaCyrillic, delaLatin, delaLatinExt]
  .map((font) => font.variable)
  .join(" ");

import localFont from "next/font/local";

// NauryzRedKeds (Red Keds, 2024, license "Free"): the display font of the Meren Coffee case.
// A module of its own, so that only the case page loads it. Upper and lower case are different letter shapes.
export const nauryz = localFont({
  src: "../fonts/nauryz-red-keds-700-normal.woff2",
  weight: "700",
  variable: "--font-nauryz",
  adjustFontFallback: false,
  display: "swap",
});

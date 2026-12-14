import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Static export: every page is its own HTML file and loads like before, so plain links on purpose.
      "@next/next/no-html-link-for-pages": "off",
      // images.unoptimized: next/image adds nothing here, and the markup stays 1:1 with the old site.
      "@next/next/no-img-element": "off",
      "@typescript-eslint/no-explicit-any": "error",
      "prefer-const": "error",
    },
  },
  {
    ignores: [
      ".next/**",
      "out/**",
      "legacy/**",
      "node_modules/**",
      "next-env.d.ts",
      "playwright-report/**",
      "test-results/**",
    ],
  },
];

export default config;

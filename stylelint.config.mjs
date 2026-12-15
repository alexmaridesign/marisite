// Design-system guard: raw colours and timings live only in the theme (src/styles/theme.css).
const DURATION = /(^|[\s,(])-?\d*\.?\d+m?s\b/;

const config = {
  rules: {
    "color-no-hex": true,
    "color-no-invalid-hex": true,
    "declaration-property-value-disallowed-list": {
      "/^(transition|animation)(-duration|-delay)?$/": [DURATION],
      "/^transition(-property)?$/": [/(^|[\s,])(height|width|max-height|min-height|max-width|min-width)\b/],
    },
  },
  overrides: [{ files: ["src/styles/theme.css"], rules: { "color-no-hex": null } }],
};

export default config;

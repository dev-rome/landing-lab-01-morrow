/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
  rules: {
    "color-no-hex": true,
    "property-disallowed-list": [
      ["animation"],
      {
        message:
          "Use animation longhands: the CSS minifier folds animation-timeline into the shorthand, which browsers reject.",
      },
    ],
  },
  overrides: [
    {
      files: ["src/styles/tokens.css"],
      rules: { "color-no-hex": null },
    },
  ],
};

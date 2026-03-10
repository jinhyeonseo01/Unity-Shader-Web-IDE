import { defineEcConfig } from "astro-expressive-code";

export default defineEcConfig({
  themes: ["github-dark"],
  emitExternalStylesheet: true,
  defaultProps: {
    wrap: false,
  },
});

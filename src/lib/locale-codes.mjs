// The one list of supported locales. Adding a language starts here; the IDE
// routes, help docs and viewer text all follow it (plan §9 R9 principle).
// Plain JS so build tools and the fixture runner can load it without TypeScript.
export const SUPPORTED_LOCALE_CODES = /** @type {const} */ (["ko", "en", "zh", "ja"]);

/** The locale served without a path prefix. */
export const DEFAULT_LOCALE_CODE = "ko";

// The one table of supported locales. Adding a language is one entry here plus
// its translation folder (src/i18n/<code>/) and help docs folder; routes,
// hreflang, the language menu and text fallback all follow this table
// (plan §9 R9 principle). Plain JS so build tools and the fixture runner can
// load it without TypeScript.
//
//   code        id used in code, storage and the help docs folder
//   prefix      URL path prefix ("" = served at the root)
//   htmlLang    <html lang> and hreflang (BCP 47)
//   ogLocale    og:locale
//   nativeName  the language's name in itself, for the language menu
//
// A code is lower case; <html lang> lower-cased gives the code back.
export const LOCALES = /** @type {const} */ ([
  { code: "ko", prefix: "", htmlLang: "ko", ogLocale: "ko_KR", nativeName: "한국어" },
  { code: "en", prefix: "en", htmlLang: "en", ogLocale: "en_US", nativeName: "English" },
  { code: "zh-cn", prefix: "zh-cn", htmlLang: "zh-CN", ogLocale: "zh_CN", nativeName: "简体中文" },
  { code: "ja", prefix: "ja", htmlLang: "ja", ogLocale: "ja_JP", nativeName: "日本語" },
]);

export const SUPPORTED_LOCALE_CODES = /** @type {readonly (typeof LOCALES)[number]["code"][]} */ (LOCALES.map((locale) => locale.code));

/** The locale served without a path prefix. */
export const DEFAULT_LOCALE_CODE = "ko";

/** Locale whose text and docs every other locale falls back to. */
export const FALLBACK_LOCALE_CODE = "en";

const LOCALE_BY_CODE = new Map(LOCALES.map((locale) => [locale.code, locale]));

/**
 * Registry entry for a code; an unknown code gets the default locale's entry.
 * @param {string} code
 * @returns {(typeof LOCALES)[number]}
 */
export function getLocaleInfo(code) {
  return LOCALE_BY_CODE.get(/** @type {any} */ (code)) ?? LOCALES[0];
}

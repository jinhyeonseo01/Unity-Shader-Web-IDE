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
//   aliases     other spellings normalizeLocaleCode() accepts (lower case)
export const LOCALES = /** @type {const} */ ([
  { code: "ko", prefix: "", htmlLang: "ko", ogLocale: "ko_KR", nativeName: "한국어", aliases: ["ko-kr"] },
  { code: "en", prefix: "en", htmlLang: "en", ogLocale: "en_US", nativeName: "English", aliases: ["en-us", "en-gb"] },
  { code: "zh", prefix: "zh", htmlLang: "zh-CN", ogLocale: "zh_CN", nativeName: "简体中文", aliases: ["zh-cn", "zh-hans"] },
  { code: "ja", prefix: "ja", htmlLang: "ja", ogLocale: "ja_JP", nativeName: "日本語", aliases: ["ja-jp"] },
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

/** Lower-case code or alias -> code. */
export const LOCALE_CODE_BY_ALIAS = new Map(
  LOCALES.flatMap((locale) => [[locale.code.toLowerCase(), locale.code], ...locale.aliases.map((alias) => [alias, locale.code])]),
);

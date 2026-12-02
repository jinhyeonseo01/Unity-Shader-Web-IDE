import {
  DEFAULT_LOCALE_CODE as DEFAULT_LOCALE,
  FALLBACK_LOCALE_CODE as FALLBACK_LOCALE,
  LOCALES,
  LOCALE_CODE_BY_ALIAS,
  SUPPORTED_LOCALE_CODES,
  getLocaleInfo,
} from "./locale-codes.mjs";

export { LOCALES, SUPPORTED_LOCALE_CODES, getLocaleInfo };
export type LocaleCode = (typeof SUPPORTED_LOCALE_CODES)[number];
export type LocaleInfo = (typeof LOCALES)[number];

export const DEFAULT_LOCALE_CODE: LocaleCode = DEFAULT_LOCALE;
export const FALLBACK_LOCALE_CODE: LocaleCode = FALLBACK_LOCALE;

/** Code or alias (any case) -> supported code; anything else -> the default locale. */
export function normalizeLocaleCode(value: unknown): LocaleCode {
  const normalized = String(value || "").trim().toLowerCase();
  return (LOCALE_CODE_BY_ALIAS.get(normalized) as LocaleCode | undefined) ?? DEFAULT_LOCALE_CODE;
}

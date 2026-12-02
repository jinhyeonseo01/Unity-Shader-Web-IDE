import { DEFAULT_LOCALE_CODE as DEFAULT_LOCALE, SUPPORTED_LOCALE_CODES } from "./locale-codes.mjs";

export { SUPPORTED_LOCALE_CODES };
export type LocaleCode = (typeof SUPPORTED_LOCALE_CODES)[number];

export const DEFAULT_LOCALE_CODE: LocaleCode = DEFAULT_LOCALE;

export function normalizeLocaleCode(value: unknown): LocaleCode {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "en" || normalized === "en-us" || normalized === "en-gb") return "en";
  if (normalized === "zh" || normalized === "zh-cn" || normalized === "zh-hans") return "zh";
  if (normalized === "ja" || normalized === "ja-jp") return "ja";
  return "ko";
}

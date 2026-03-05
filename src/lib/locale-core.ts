export const SUPPORTED_LOCALE_CODES = ["ko", "en", "zh", "ja"] as const;
export type LocaleCode = (typeof SUPPORTED_LOCALE_CODES)[number];

export const DEFAULT_LOCALE_CODE: LocaleCode = "ko";

export function normalizeLocaleCode(value: unknown): LocaleCode {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "en" || normalized === "en-us" || normalized === "en-gb") return "en";
  if (normalized === "zh" || normalized === "zh-cn" || normalized === "zh-hans") return "zh";
  if (normalized === "ja" || normalized === "ja-jp") return "ja";
  return "ko";
}

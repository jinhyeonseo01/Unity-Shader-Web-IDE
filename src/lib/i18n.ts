import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_LOCALE_CODE,
  SUPPORTED_LOCALE_CODES,
  normalizeLocaleCode,
  type LocaleCode,
} from "./locale-core";
import {
  stripLocalePrefixFromRoutePath,
  withLocalePrefixByCode,
} from "./locale-routing";

export type Locale = LocaleCode;

export const DEFAULT_LOCALE: Locale = DEFAULT_LOCALE_CODE;
export const SUPPORTED_LOCALES: Locale[] = [...SUPPORTED_LOCALE_CODES];

export function normalizeLocale(value: string | null | undefined): Locale {
  return normalizeLocaleCode(value);
}

export function withLocalePrefix(routePath: string, locale: Locale): string {
  return withLocalePrefixByCode(routePath, locale);
}

export function stripLocalePrefixFromRoute(routePath: string): {
  locale: Locale;
  routePath: string;
} {
  return stripLocalePrefixFromRoutePath(routePath);
}

export function isLocalizedContentAvailable(relativePath: string, locale: Locale): boolean {
  if (locale === "ko") return true;

  const normalized = String(relativePath || "").replace(/\\/g, "/").trim();
  if (!normalized) return false;

  if ((locale === "zh" || locale === "ja") && normalized === "index.md") {
    // Home gateway UI is explicitly localized for zh/ja.
    return true;
  }

  if (locale === "en" && normalized.startsWith("generated/")) {
    // Generated docs currently ship with runtime localization for English.
    return true;
  }

  const overridePath = path.join(process.cwd(), "book", "i18n", locale, ...normalized.split("/"));
  return fs.existsSync(overridePath);
}

export function isEnglishContentAvailable(relativePath: string): boolean {
  return isLocalizedContentAvailable(relativePath, "en");
}

import { trimSlashes } from "./path-utils";
import fs from "node:fs";
import path from "node:path";

export type Locale = "ko" | "en" | "zh" | "ja";

export const DEFAULT_LOCALE: Locale = "ko";
export const SUPPORTED_LOCALES: Locale[] = ["ko", "en", "zh", "ja"];

const LOCALE_PREFIX: Record<Locale, string> = {
  ko: "",
  en: "en",
  zh: "zh",
  ja: "ja",
};

export function normalizeLocale(value: string | null | undefined): Locale {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "en" || normalized === "en-us" || normalized === "en-gb") return "en";
  if (normalized === "zh" || normalized === "zh-cn" || normalized === "zh-hans") return "zh";
  if (normalized === "ja" || normalized === "ja-jp") return "ja";
  return "ko";
}

export function withLocalePrefix(routePath: string, locale: Locale): string {
  const normalized = normalizeRoutePath(routePath);
  const prefix = LOCALE_PREFIX[locale];
  if (!prefix) return normalized;
  if (normalized === "/") return `/${prefix}/`;
  return `/${prefix}${normalized}`;
}

export function stripLocalePrefixFromRoute(routePath: string): {
  locale: Locale;
  routePath: string;
} {
  const normalized = normalizeRoutePath(routePath);
  for (const locale of SUPPORTED_LOCALES) {
    const prefix = LOCALE_PREFIX[locale];
    if (!prefix) continue;
    const base = `/${prefix}`;
    if (normalized === base || normalized === `${base}/`) {
      return { locale, routePath: "/" };
    }
    if (normalized.startsWith(`${base}/`)) {
      const stripped = normalized.slice(base.length);
      return { locale, routePath: normalizeRoutePath(stripped) };
    }
  }
  return { locale: "ko", routePath: normalized };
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

function normalizeRoutePath(routePath: string): string {
  const raw = String(routePath || "").trim();
  if (!raw || raw === "/") return "/";
  const normalized = `/${trimSlashes(raw)}`;
  if (normalized.endsWith("/index")) {
    return `${normalized.slice(0, -"/index".length)}/`;
  }
  return normalized;
}

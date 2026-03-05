import {
  DEFAULT_LOCALE_CODE,
  SUPPORTED_LOCALE_CODES,
  normalizeLocaleCode,
  type LocaleCode,
} from "./locale-core";
import { trimSlashes } from "./path-utils";

const LOCALE_PREFIX: Record<LocaleCode, string> = {
  ko: "",
  en: "en",
  zh: "zh",
  ja: "ja",
};

function normalizeRoutePath(routePath: string): string {
  const raw = String(routePath || "").trim();
  if (!raw || raw === "/") return "/";
  const normalized = `/${trimSlashes(raw)}`;
  if (normalized.endsWith("/index")) {
    return `${normalized.slice(0, -"/index".length)}/`;
  }
  return normalized;
}

export function withLocalePrefixByCode(routePath: string, locale: LocaleCode): string {
  const normalized = normalizeRoutePath(routePath);
  const prefix = LOCALE_PREFIX[locale];
  if (!prefix) return normalized;
  if (normalized === "/") return `/${prefix}/`;
  return `/${prefix}${normalized}`;
}

export function stripLocalePrefixFromRoutePath(routePath: string): {
  locale: LocaleCode;
  routePath: string;
} {
  const normalized = normalizeRoutePath(routePath);
  for (const locale of SUPPORTED_LOCALE_CODES) {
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
  return { locale: DEFAULT_LOCALE_CODE, routePath: normalized };
}

export function detectLocaleFromPathname(pathname: string): LocaleCode {
  const stripped = stripLocalePrefixFromRoutePath(pathname || "/");
  return normalizeLocaleCode(stripped.locale);
}

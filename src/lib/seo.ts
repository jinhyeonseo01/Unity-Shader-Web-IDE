export type SeoLocale = "ko" | "en" | "zh" | "ja";
export type SeoPathKind = "route" | "asset";

const HTML_LANG_BY_LOCALE: Record<SeoLocale, string> = {
  ko: "ko",
  en: "en",
  zh: "zh-CN",
  ja: "ja",
};

const OG_LOCALE_BY_LOCALE: Record<SeoLocale, string> = {
  ko: "ko_KR",
  en: "en_US",
  zh: "zh_CN",
  ja: "ja_JP",
};

export function getHtmlLangByLocale(locale: SeoLocale): string {
  return HTML_LANG_BY_LOCALE[locale];
}

export function getOgLocaleByLocale(locale: SeoLocale): string {
  return OG_LOCALE_BY_LOCALE[locale];
}

type SeoPathParts = {
  pathOnly: string;
  suffix: string;
};

function splitSeoPath(pathname: string): SeoPathParts {
  const normalized = String(pathname || "/").trim();
  if (!normalized || normalized === "/") {
    return { pathOnly: "/", suffix: "" };
  }
  const match = normalized.match(/^([^?#]*)([?#].*)?$/);
  const rawPathOnly = match?.[1] || normalized;
  const suffix = match?.[2] || "";
  const pathOnly = rawPathOnly.startsWith("/") ? rawPathOnly : `/${rawPathOnly}`;
  return { pathOnly, suffix };
}

// Route paths should end with "/" (except root which stays "/").
export function normalizeSeoRoutePath(pathname: string): string {
  const { pathOnly, suffix } = splitSeoPath(pathname);
  const withoutTrailingSlash = pathOnly.replace(/\/+$/, "");
  if (!withoutTrailingSlash) return `/${suffix}`;
  return `${withoutTrailingSlash}/${suffix}`;
}

// Static asset paths should not end with "/".
export function normalizeSeoAssetPath(pathname: string): string {
  const { pathOnly, suffix } = splitSeoPath(pathname);
  const withoutTrailingSlash = pathOnly.replace(/\/+$/, "");
  return `${withoutTrailingSlash || "/"}${suffix}`;
}

export function normalizeSeoPath(pathname: string): string {
  return normalizeSeoRoutePath(pathname);
}

export function toAbsoluteSeoUrl(
  pathname: string,
  astroSite: URL | undefined,
  astroUrl: URL,
  kind: SeoPathKind = "route",
): string {
  const normalizedPath =
    kind === "asset" ? normalizeSeoAssetPath(pathname) : normalizeSeoRoutePath(pathname);
  return astroSite
    ? new URL(normalizedPath, astroSite).toString()
    : new URL(normalizedPath, astroUrl).toString();
}

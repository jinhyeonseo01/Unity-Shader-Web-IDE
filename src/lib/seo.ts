export type SeoLocale = "ko" | "en" | "zh" | "ja";

export type SeoLocaleEntry = {
  locale: SeoLocale;
  href: string;
  available: boolean;
};

export type SeoAlternateUrl = {
  locale: SeoLocale;
  href: string;
};

export type DocsSeoMetadata = {
  htmlLang: string;
  ogLocale: string;
  canonicalPath: string;
  canonicalUrl: string;
  xDefaultUrl: string;
  alternateLocaleUrls: SeoAlternateUrl[];
  ogLocaleAlternates: string[];
  robots: string;
};

type BuildDocsSeoMetadataOptions = {
  locale: SeoLocale;
  localizedContentAvailable: boolean;
  localeEntries: SeoLocaleEntry[];
  astroPathname: string;
  astroSite: URL | undefined;
  astroUrl: URL;
  defaultLocale?: SeoLocale;
};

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

export function normalizeSeoPath(pathname: string): string {
  const normalized = String(pathname || "/").trim();
  if (!normalized || normalized === "/") return "/";
  return `${normalized.replace(/\/+$/, "")}/`;
}

export function toAbsoluteSeoUrl(pathname: string, astroSite: URL | undefined, astroUrl: URL): string {
  const normalizedPath = normalizeSeoPath(pathname);
  return astroSite
    ? new URL(normalizedPath, astroSite).toString()
    : new URL(normalizedPath, astroUrl).toString();
}

export function buildDocsSeoMetadata(options: BuildDocsSeoMetadataOptions): DocsSeoMetadata {
  const {
    locale,
    localizedContentAvailable,
    localeEntries,
    astroPathname,
    astroSite,
    astroUrl,
    defaultLocale = "ko",
  } = options;
  const defaultLocaleHref =
    localeEntries.find((item) => item.locale === defaultLocale)?.href || "/";
  const canonicalPath =
    locale !== defaultLocale && !localizedContentAvailable ? defaultLocaleHref : astroPathname;
  const canonicalUrl = toAbsoluteSeoUrl(canonicalPath, astroSite, astroUrl);
  const xDefaultUrl = toAbsoluteSeoUrl(defaultLocaleHref, astroSite, astroUrl);
  const alternateLocaleUrls: SeoAlternateUrl[] = localeEntries
    .filter((item) => item.available)
    .map((item) => ({
      locale: item.locale,
      href: toAbsoluteSeoUrl(item.href, astroSite, astroUrl),
    }));
  const ogLocaleAlternates = alternateLocaleUrls
    .filter((item) => item.locale !== locale)
    .map((item) => getOgLocaleByLocale(item.locale));
  const robots =
    locale !== defaultLocale && !localizedContentAvailable
      ? "noindex,follow,max-image-preview:large"
      : "index,follow,max-image-preview:large";
  return {
    htmlLang: getHtmlLangByLocale(locale),
    ogLocale: getOgLocaleByLocale(locale),
    canonicalPath,
    canonicalUrl,
    xDefaultUrl,
    alternateLocaleUrls,
    ogLocaleAlternates,
    robots,
  };
}


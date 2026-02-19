import type { Locale } from "./i18n";
import { t, type I18nTextKey } from "./i18n-text";

export const SITE_NAME = t("ko", "site.name");
export const SITE_NAME_EN = t("en", "site.name");

export const SITE_DESCRIPTION = t("ko", "site.description");

export const SITE_DESCRIPTION_EN = t("en", "site.description");

export const TECH_BLOG_URL = "https://techblog.clerindev.com/";
export const TECH_BLOG_BUTTON_LABEL = t("ko", "site.techBlogButtonLabel");
export const TECH_BLOG_BUTTON_LABEL_EN = t("en", "site.techBlogButtonLabel");
export const TECH_BLOG_OG_PROFILE_IMAGE = "/images/clerindev-profile.webp";

export const HOME_DEFAULT_TITLE = SITE_NAME;

export const HOME_DEFAULT_DESCRIPTION = SITE_DESCRIPTION;

export function getSiteName(locale: Locale): string {
  return locale === "en" ? SITE_NAME_EN : SITE_NAME;
}

export function getSiteDescription(locale: Locale): string {
  return locale === "en" ? SITE_DESCRIPTION_EN : SITE_DESCRIPTION;
}

export function getTechBlogButtonLabel(locale: Locale): string {
  return locale === "en" ? TECH_BLOG_BUTTON_LABEL_EN : TECH_BLOG_BUTTON_LABEL;
}

export function getTechBlogUrl(locale: Locale): string {
  if (locale === "en") {
    return new URL("en/", TECH_BLOG_URL).toString();
  }
  return TECH_BLOG_URL;
}

type QuickLinkLabelKey = Extract<
  I18nTextKey,
  | "quicklink.home"
  | "quicklink.viewer"
  | "quicklink.graphViewer"
  | "quicklink.quickStart"
  | "quicklink.roadmap"
>;

export type QuickLink = {
  label: Record<Locale, string>;
  href: string;
};

type QuickLinkDefinition = {
  labelKey: QuickLinkLabelKey;
  href: string;
};

const QUICK_LINK_DEFINITIONS: QuickLinkDefinition[] = [
  { labelKey: "quicklink.home", href: "/" },
  { labelKey: "quicklink.viewer", href: "/generated/urp-17.3.0/code" },
  { labelKey: "quicklink.graphViewer", href: "/generated/graph-view" },
  { labelKey: "quicklink.quickStart", href: "/00-getting-started" },
  { labelKey: "quicklink.roadmap", href: "/00-roadmap" },
];

export const QUICK_LINKS: QuickLink[] = QUICK_LINK_DEFINITIONS.map((item) => ({
  href: item.href,
  label: {
    ko: t("ko", item.labelKey),
    en: t("en", item.labelKey),
  },
}));

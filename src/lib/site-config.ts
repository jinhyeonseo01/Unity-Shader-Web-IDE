import type { Locale } from "./i18n";
import { t, type I18nTextKey } from "./i18n-text";

export const SITE_NAME = t("ko", "site.name");
export const SITE_NAME_EN = t("en", "site.name");
export const SITE_NAME_ZH = t("zh", "site.name");
export const SITE_NAME_JA = t("ja", "site.name");

export const SITE_DESCRIPTION = t("ko", "site.description");

export const SITE_DESCRIPTION_EN = t("en", "site.description");
export const SITE_DESCRIPTION_ZH = t("zh", "site.description");
export const SITE_DESCRIPTION_JA = t("ja", "site.description");

export const TECH_BLOG_URL = "https://techblog.clerindev.com/";
export const GITHUB_PROFILE_URL = "https://github.com/jinhyeonseo01/";
export const GITHUB_REPO_URL =
  "https://github.com/jinhyeonseo01/Learning-Modern-Unity-Shaders";
export const TECH_BLOG_BUTTON_LABEL = t("ko", "site.techBlogButtonLabel");
export const TECH_BLOG_BUTTON_LABEL_EN = t("en", "site.techBlogButtonLabel");
export const TECH_BLOG_BUTTON_LABEL_ZH = t("zh", "site.techBlogButtonLabel");
export const TECH_BLOG_BUTTON_LABEL_JA = t("ja", "site.techBlogButtonLabel");
export const TECH_BLOG_OG_PROFILE_IMAGE = "/images/clerindev-profile.webp";
export const SITE_OG_IMAGE = "/images/ogImage.jpg";
export const SITE_OG_IMAGE_TYPE = "image/jpeg";
export const SITE_OG_IMAGE_WIDTH = 1536;
export const SITE_OG_IMAGE_HEIGHT = 1024;

export const HOME_DEFAULT_TITLE = SITE_NAME;

export const HOME_DEFAULT_DESCRIPTION = SITE_DESCRIPTION;

const HOME_SEO_BY_LOCALE: Record<Locale, { title: string; description: string }> = {
  ko: {
    title: "Unity Web Shader IDE로 배우는 Unity 6 URP/Core/HLSL",
    description:
      "실제 Unity 6 URP/Core 셰이더를 웹 IDE에서 열고, intellisense, 정의 이동, 그래프, 문서를 한 흐름으로 따라가는 학습 허브입니다.",
  },
  en: {
    title: "Learn Unity 6 URP/Core/HLSL in Unity Web Shader IDE",
    description:
      "Open real Unity 6 URP/Core shaders in the browser and follow intellisense, go-to-definition, graph, and docs in one connected learning flow.",
  },
  zh: {
    title: "在 Unity Web Shader IDE 中学习 Unity 6 URP/Core/HLSL",
    description:
      "在浏览器里的 Unity Web Shader IDE 中打开真实的 Unity 6 URP/Core 着色器，并把 intellisense、定义跳转、图谱与文档串成一条学习路径。",
  },
  ja: {
    title: "Unity Web Shader IDE で学ぶ Unity 6 URP/Core/HLSL",
    description:
      "ブラウザ上の Unity Web Shader IDE で実際の Unity 6 URP/Core シェーダーを開き、intellisense、定義ジャンプ、graph、docs を一つの学習導線としてつなげます。",
  },
};

export function getSiteName(locale: Locale): string {
  if (locale === "en") return SITE_NAME_EN;
  if (locale === "zh") return SITE_NAME_ZH;
  if (locale === "ja") return SITE_NAME_JA;
  return SITE_NAME;
}

export function getSiteDescription(locale: Locale): string {
  if (locale === "en") return SITE_DESCRIPTION_EN;
  if (locale === "zh") return SITE_DESCRIPTION_ZH;
  if (locale === "ja") return SITE_DESCRIPTION_JA;
  return SITE_DESCRIPTION;
}

export function getHomeSeoTitle(locale: Locale): string {
  return HOME_SEO_BY_LOCALE[locale].title;
}

export function getHomeSeoDescription(locale: Locale): string {
  return HOME_SEO_BY_LOCALE[locale].description;
}

export function getTechBlogButtonLabel(locale: Locale): string {
  if (locale === "en") return TECH_BLOG_BUTTON_LABEL_EN;
  if (locale === "zh") return TECH_BLOG_BUTTON_LABEL_ZH;
  if (locale === "ja") return TECH_BLOG_BUTTON_LABEL_JA;
  return TECH_BLOG_BUTTON_LABEL;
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
  | "quicklink.webIde"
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
  { labelKey: "quicklink.webIde", href: "/ide/" },
  { labelKey: "quicklink.quickStart", href: "/00-getting-started" },
  { labelKey: "quicklink.roadmap", href: "/00-roadmap" },
];

export const QUICK_LINKS: QuickLink[] = QUICK_LINK_DEFINITIONS.map((item) => ({
  href: item.href,
  label: {
    ko: t("ko", item.labelKey),
    en: t("en", item.labelKey),
    zh: t("zh", item.labelKey),
    ja: t("ja", item.labelKey),
  },
}));

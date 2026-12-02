import type { Locale } from "./i18n";

const SITE_NAME_BY_LOCALE: Record<Locale, string> = {
  ko: "Unity 최신 셰이더 공부",
  en: "Learning Modern Unity Shaders",
  zh: "学习现代 Unity 着色器",
  ja: "最新 Unity シェーダー学習",
};

export const TECH_BLOG_OG_PROFILE_IMAGE = "/images/clerindev-profile.webp";
export const SITE_OG_IMAGE = "/images/ogImage.jpg";
export const SITE_OG_IMAGE_TYPE = "image/jpeg";
export const SITE_OG_IMAGE_WIDTH = 1536;
export const SITE_OG_IMAGE_HEIGHT = 1024;

export function getSiteName(locale: Locale): string {
  return SITE_NAME_BY_LOCALE[locale] ?? SITE_NAME_BY_LOCALE.ko;
}

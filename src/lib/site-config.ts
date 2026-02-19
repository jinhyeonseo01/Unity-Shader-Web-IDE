import type { Locale } from "./i18n";

export const SITE_NAME = "Unity 최신 셰이더 공부";
export const SITE_NAME_EN = "Learning Modern Unity Shaders";

export const SITE_DESCRIPTION =
  "최신 Unity URP와 고급 셰이더 기법을 중심으로, 렌더링 아키텍처부터 ShaderLab 구조와 실전 HLSL 구현까지 다루는 기술 중심 학습 사이트입니다.";

export const SITE_DESCRIPTION_EN =
  "A technical study site focused on modern Unity URP and advanced shader techniques, covering rendering architecture, ShaderLab, and practical HLSL implementations.";

export const SITE_DESCRIPTION_FULL = `${SITE_DESCRIPTION} ${SITE_DESCRIPTION_EN}`;

export const TECH_BLOG_URL = "https://techblog.clerindev.com/";
export const TECH_BLOG_BUTTON_LABEL = "Clerin Tech Blog";
export const TECH_BLOG_OG_PROFILE_IMAGE = "/images/clerindev-profile.webp";

export const HOME_DEFAULT_TITLE = SITE_NAME;

export const HOME_DEFAULT_DESCRIPTION =
  SITE_DESCRIPTION_FULL;

export type QuickLink = {
  label: Record<Locale, string>;
  href: string;
};

export const QUICK_LINKS: QuickLink[] = [
  { label: { ko: "홈", en: "Home" }, href: "/" },
  { label: { ko: "레퍼런스", en: "Reference" }, href: "/generated/README" },
  { label: { ko: "빠른 시작", en: "Quick Start" }, href: "/00-getting-started" },
  { label: { ko: "로드맵", en: "Roadmap" }, href: "/00-roadmap" },
];

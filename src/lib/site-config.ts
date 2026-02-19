export const SITE_NAME = "Unity6 Shader Study";

export const SITE_DESCRIPTION =
  "Unity6 Shader 학습 사이트.";

export const TECH_BLOG_URL = "https://techblog.clerindev.com/";
export const TECH_BLOG_BUTTON_LABEL = "Clerin Tech Blog";
export const TECH_BLOG_OG_PROFILE_IMAGE = "/images/clerindev-profile.webp";

export const HOME_DEFAULT_TITLE = "Unity 6 URP 렌더링 & 쉐이더 학습 문서";

export const HOME_DEFAULT_DESCRIPTION =
  "Unity 6와 URP 기반 셰이더 구조를 분석하고 실전 렌더링 학습 자료를 정리한 문서 세트입니다.";

export type QuickLink = {
  label: string;
  href: string;
};

export const QUICK_LINKS: QuickLink[] = [
  { label: "Home", href: "/" },
  { label: "Quick Start", href: "/00-getting-started" },
  { label: "Roadmap", href: "/00-roadmap" },
];

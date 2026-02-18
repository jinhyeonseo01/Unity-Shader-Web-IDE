export const SITE_NAME = "Unity Shader Study";

export const SITE_DESCRIPTION =
  "Astro + TypeScript 단일 구조로 문서를 탐색합니다.";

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

import type { Locale } from "./i18n";

const KO_TEXT = {
  "site.name": "Unity 최신 셰이더 공부",
  "site.description":
    "최신 Unity URP와 고급 셰이더 기법을 중심으로, 렌더링 아키텍처부터 ShaderLab 구조와 실전 HLSL 구현까지 다루는 기술 중심 학습 사이트입니다.",
  "site.techBlogButtonLabel": "Clerin Tech Blog",
  "site.counter.today": "오늘",
  "site.counter.total": "누적",

  "layout.language.label": "언어",
  "layout.locale.ko": "한국어",
  "layout.locale.en": "English",
  "layout.locale.zh": "简体中文",
  "layout.locale.ja": "日本語",
  "layout.badge.unavailable": "없음",
  "layout.sidebarResize.handle": "사이드바 폭 조절",
  "layout.chapterNav.aria": "챕터 내비게이션",
  "layout.chapterNav.prev": "이전 글",
  "layout.chapterNav.next": "다음 글",

  "sidebar.nav.aria": "문서 내비게이션",
  "sidebar.ideCta.badge": "MAIN",
  "sidebar.ideCta.title": "Unity Shader Web IDE",
  "sidebar.ideCta.description":
    "URP/Core 셰이더를 웹에서 탐색하고 정의 이동·자동완성·시맨틱 하이라이팅 인텔리센스로 빠르게 분석할 수 있습니다.",
  "sidebar.ideCta.action": "Unity IDE 열기",
  "toc.ariaLabel": "문서 목차",
  "toc.empty": "표시할 목차가 없습니다.",
  "toc.title": "TOC",

  "quicklink.home": "홈",
  "quicklink.webIde": "Web IDE",
  "quicklink.graphViewer": "Graph Viewer",
  "quicklink.quickStart": "빠른 시작",
  "quicklink.roadmap": "로드맵",

  "docs.section.generated.title": "생성 레퍼런스",
  "docs.section.generated.description":
    "URP/Core 분석을 위한 자동 생성 레퍼런스와 인덱스입니다.",
  "docs.section.core.title": "핵심 학습 트랙",
  "docs.section.core.description": "핵심 학습 흐름을 순서대로 구성한 메인 챕터입니다.",
  "docs.section.imported.title": "가져온 노트",
  "docs.section.imported.description": "외부 자료를 정리한 참고 모음입니다.",
  "docs.group.misc.title": "기타",
  "docs.group.misc.description": "번호 체계 밖의 문서",
  "docs.group.overview": "개요",

  "docs.band.foundations.title": "기초 (00-09)",
  "docs.band.foundations.description": "SRP/URP 기본 구조와 셰이더 작성의 기반",
  "docs.band.pipeline.title": "파이프라인 실전 (10-22)",
  "docs.band.pipeline.description": "실무형 패스/포스트/호환성 패턴",
  "docs.band.subculture.title": "서브컬쳐 리서치 (23-34)",
  "docs.band.subculture.description": "게임 사례/리서치 허브 중심 분석",
  "docs.band.deepdive.title": "기술 심화 (35-48)",
  "docs.band.deepdive.description": "기술 단위별 심화(램프, SDF, OIT 등)",

  "page.error.missingBookIndex": "`book/index.md`를 찾을 수 없습니다.",
} as const;

export type I18nTextKey = keyof typeof KO_TEXT;

const EN_TEXT: Record<I18nTextKey, string> = {
  "site.name": "Learning Modern Unity Shaders",
  "site.description":
    "A technical study site focused on modern Unity URP and advanced shader techniques, covering rendering architecture, ShaderLab, and practical HLSL implementations.",
  "site.techBlogButtonLabel": "Clerin Tech Blog",
  "site.counter.today": "Today",
  "site.counter.total": "Total",

  "layout.language.label": "Language",
  "layout.locale.ko": "Korean",
  "layout.locale.en": "English",
  "layout.locale.zh": "Simplified Chinese",
  "layout.locale.ja": "Japanese",
  "layout.badge.unavailable": "N/A",
  "layout.sidebarResize.handle": "Resize sidebar",
  "layout.chapterNav.aria": "Chapter navigation",
  "layout.chapterNav.prev": "Previous",
  "layout.chapterNav.next": "Next",

  "sidebar.nav.aria": "Documentation navigation",
  "sidebar.ideCta.badge": "MAIN",
  "sidebar.ideCta.title": "Unity Shader Web IDE",
  "sidebar.ideCta.description":
    "Explore URP/Core shaders in the browser with go-to-definition, completion, and semantic highlighting powered by Shader Viewer V2.",
  "sidebar.ideCta.action": "Open Unity IDE",
  "toc.ariaLabel": "Table of contents",
  "toc.empty": "No table of contents.",
  "toc.title": "TOC",

  "quicklink.home": "Home",
  "quicklink.webIde": "Web IDE",
  "quicklink.graphViewer": "Graph Viewer",
  "quicklink.quickStart": "Quick Start",
  "quicklink.roadmap": "Roadmap",

  "docs.section.generated.title": "Generated References",
  "docs.section.generated.description":
    "Auto-generated references and indexes for URP/Core analysis.",
  "docs.section.core.title": "Core Study Track",
  "docs.section.core.description": "Main chapters arranged as a structured study flow.",
  "docs.section.imported.title": "Imported Notes",
  "docs.section.imported.description": "Reference notes aggregated from external sources.",
  "docs.group.misc.title": "Miscellaneous",
  "docs.group.misc.description": "Documents outside the numbered tracks",
  "docs.group.overview": "Overview",

  "docs.band.foundations.title": "Foundations (00-09)",
  "docs.band.foundations.description":
    "Core SRP/URP architecture and shader authoring fundamentals.",
  "docs.band.pipeline.title": "Pipeline Practice (10-22)",
  "docs.band.pipeline.description":
    "Production-oriented pass, post-process, and compatibility patterns.",
  "docs.band.subculture.title": "Subculture Research (23-34)",
  "docs.band.subculture.description":
    "Game case studies and research-hub-driven analysis.",
  "docs.band.deepdive.title": "Tech Deep Dive (35-48)",
  "docs.band.deepdive.description":
    "Deep dives by technique unit (ramp, SDF, OIT, etc.).",

  "page.error.missingBookIndex": "`book/index.md` not found.",
};

const TEXT_BY_LOCALE: Record<Locale, Record<I18nTextKey, string>> = {
  ko: KO_TEXT,
  en: EN_TEXT,
  zh: {
    ...EN_TEXT,
    "site.name": "学习现代 Unity 着色器",
    "site.description":
      "一个以现代 Unity URP 与高级着色器技术为核心的技术学习站点，涵盖渲染架构、ShaderLab 与实战 HLSL。",
    "site.counter.today": "今日",
    "site.counter.total": "累计",
    "layout.language.label": "语言",
    "layout.locale.ko": "韩语",
    "layout.locale.en": "英语",
    "layout.locale.zh": "简体中文",
    "layout.locale.ja": "日语",
    "layout.badge.unavailable": "暂无",
    "layout.sidebarResize.handle": "调整侧栏宽度",
    "layout.chapterNav.aria": "章节导航",
    "layout.chapterNav.prev": "上一章",
    "layout.chapterNav.next": "下一章",
    "sidebar.nav.aria": "文档导航",
    "sidebar.ideCta.title": "Unity Shader Web IDE",
    "sidebar.ideCta.description":
      "可在浏览器中探索 URP/Core 着色器，并使用 Shader Viewer V2 的定义跳转、补全与语义高亮。",
    "sidebar.ideCta.action": "打开 Unity IDE",
    "toc.ariaLabel": "目录",
    "toc.empty": "没有可显示的目录。",
    "quicklink.home": "首页",
    "quicklink.webIde": "Web IDE",
    "quicklink.quickStart": "快速开始",
    "quicklink.roadmap": "学习路线图",
    "docs.section.core.title": "核心学习路径",
    "docs.section.core.description": "按推荐顺序组织的主要章节。",
    "docs.section.imported.title": "导入笔记",
    "docs.section.imported.description": "来自外部资料的整理参考。",
    "docs.group.misc.title": "其他",
    "docs.group.misc.description": "编号体系之外的文档",
    "docs.group.overview": "概览",
    "docs.band.foundations.title": "基础 (00-09)",
    "docs.band.foundations.description": "SRP/URP 基础架构与着色器编写基础",
    "docs.band.pipeline.title": "管线实践 (10-22)",
    "docs.band.pipeline.description": "面向实战的 Pass/后处理/兼容性模式",
    "docs.band.subculture.title": "二次元风格研究 (23-34)",
    "docs.band.subculture.description": "围绕游戏案例与研究中心的分析",
    "docs.band.deepdive.title": "技术深潜 (35-48)",
    "docs.band.deepdive.description": "按技术单元深入（Ramp、SDF、OIT 等）",
  },
  ja: {
    ...EN_TEXT,
    "site.name": "最新 Unity シェーダー学習",
    "site.description":
      "最新 Unity URP と高度なシェーダー技法を中心に、レンダリングアーキテクチャ、ShaderLab、実践 HLSL を学ぶ技術サイトです。",
    "site.counter.today": "本日",
    "site.counter.total": "累計",
    "layout.language.label": "言語",
    "layout.locale.ko": "韓国語",
    "layout.locale.en": "英語",
    "layout.locale.zh": "簡体字中国語",
    "layout.locale.ja": "日本語",
    "layout.badge.unavailable": "未対応",
    "layout.sidebarResize.handle": "サイドバー幅を調整",
    "layout.chapterNav.aria": "チャプターナビゲーション",
    "layout.chapterNav.prev": "前へ",
    "layout.chapterNav.next": "次へ",
    "sidebar.nav.aria": "ドキュメントナビゲーション",
    "sidebar.ideCta.title": "Unity Shader Web IDE",
    "sidebar.ideCta.description":
      "ブラウザで URP/Core シェーダーを探索し、定義ジャンプ・補完・セマンティックハイライトを利用できます。",
    "sidebar.ideCta.action": "Unity IDE を開く",
    "toc.ariaLabel": "目次",
    "toc.empty": "表示できる目次がありません。",
    "quicklink.home": "ホーム",
    "quicklink.webIde": "Web IDE",
    "quicklink.quickStart": "クイックスタート",
    "quicklink.roadmap": "ロードマップ",
    "docs.section.core.title": "コア学習トラック",
    "docs.section.core.description": "推奨順に構成されたメインチャプターです。",
    "docs.section.imported.title": "インポートノート",
    "docs.section.imported.description": "外部資料を整理した参照ノートです。",
    "docs.group.misc.title": "その他",
    "docs.group.misc.description": "番号体系外のドキュメント",
    "docs.group.overview": "概要",
    "docs.band.foundations.title": "基礎 (00-09)",
    "docs.band.foundations.description": "SRP/URP の基礎構造とシェーダー作成の土台",
    "docs.band.pipeline.title": "パイプライン実践 (10-22)",
    "docs.band.pipeline.description": "実務向けの Pass/ポストプロセス/互換性パターン",
    "docs.band.subculture.title": "サブカル研究 (23-34)",
    "docs.band.subculture.description": "ゲーム事例とリサーチハブ中心の分析",
    "docs.band.deepdive.title": "技術ディープダイブ (35-48)",
    "docs.band.deepdive.description": "技術単位ごとの深掘り（Ramp、SDF、OIT など）",
  },
};

export function t(locale: Locale, key: I18nTextKey): string {
  return TEXT_BY_LOCALE[locale][key] ?? KO_TEXT[key];
}


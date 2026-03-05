import koOverviewMarkdown from "./content/ko/overview.md?raw";
import koShortcutsMarkdown from "./content/ko/shortcuts.md?raw";
import koWorkspaceFilesMarkdown from "./content/ko/workspace-files.md?raw";
import koIntelliSenseBasicsMarkdown from "./content/ko/intellisense-basics.md?raw";
import koTroubleshootingMarkdown from "./content/ko/troubleshooting.md?raw";
import enOverviewMarkdown from "./content/en/overview.md?raw";
import enShortcutsMarkdown from "./content/en/shortcuts.md?raw";
import enWorkspaceFilesMarkdown from "./content/en/workspace-files.md?raw";
import enIntelliSenseBasicsMarkdown from "./content/en/intellisense-basics.md?raw";
import enTroubleshootingMarkdown from "./content/en/troubleshooting.md?raw";
import zhOverviewMarkdown from "./content/zh/overview.md?raw";
import zhShortcutsMarkdown from "./content/zh/shortcuts.md?raw";
import zhWorkspaceFilesMarkdown from "./content/zh/workspace-files.md?raw";
import zhIntelliSenseBasicsMarkdown from "./content/zh/intellisense-basics.md?raw";
import zhTroubleshootingMarkdown from "./content/zh/troubleshooting.md?raw";
import jaOverviewMarkdown from "./content/ja/overview.md?raw";
import jaShortcutsMarkdown from "./content/ja/shortcuts.md?raw";
import jaWorkspaceFilesMarkdown from "./content/ja/workspace-files.md?raw";
import jaIntelliSenseBasicsMarkdown from "./content/ja/intellisense-basics.md?raw";
import jaTroubleshootingMarkdown from "./content/ja/troubleshooting.md?raw";

export type ViewerHelpLocale = "ko" | "en" | "zh" | "ja";

export type ViewerHelpDoc = {
  docId: string;
  title: string;
  summary: string;
  markdown: string;
  html: string;
};

export type ViewerHelpSection = {
  sectionId: string;
  label: string;
  docs: ViewerHelpDoc[];
};

export type ViewerHelpCatalog = {
  locale: ViewerHelpLocale;
  sections: ViewerHelpSection[];
};

type ViewerHelpDocMeta = {
  docId: string;
  title: string;
  summary: string;
  markdown: string;
};

type ViewerHelpSectionMeta = {
  sectionId: string;
  label: string;
  docs: ViewerHelpDocMeta[];
};

type ViewerHelpCatalogMeta = {
  locale: ViewerHelpLocale;
  sections: ViewerHelpSectionMeta[];
};

type BuildCatalogOptions = {
  renderMarkdown?: (markdownText: string, docId: string, locale: ViewerHelpLocale) => string;
};

function buildCatalog(meta: ViewerHelpCatalogMeta, options?: BuildCatalogOptions): ViewerHelpCatalog {
  const renderMarkdown = options?.renderMarkdown;
  return {
    locale: meta.locale,
    sections: meta.sections.map((section) => ({
      sectionId: section.sectionId,
      label: section.label,
      docs: section.docs.map((doc) => ({
        docId: doc.docId,
        title: doc.title,
        summary: doc.summary,
        // Actual markdown content is sourced from physical .md files.
        markdown: String(doc.markdown || ""),
        // Optional pre-rendered HTML can be embedded at build-time for IDE docs page.
        html: renderMarkdown ? String(renderMarkdown(String(doc.markdown || ""), doc.docId, meta.locale) || "") : "",
      })),
    })),
  };
}

const KO_HELP_META: ViewerHelpCatalogMeta = {
  locale: "ko",
  sections: [
    {
      sectionId: "overview",
      label: "시작하기",
      docs: [
        {
          docId: "overview",
          title: "IDE 개요",
          summary: "Shader Viewer/Workspaces/Index/Graph를 포함한 전체 사용 흐름",
          markdown: koOverviewMarkdown,
        },
        {
          docId: "shortcuts",
          title: "핵심 단축키",
          summary: "자주 쓰는 키와 Workspaces 전용 편집 키",
          markdown: koShortcutsMarkdown,
        },
      ],
    },
    {
      sectionId: "workspace",
      label: "Workspaces",
      docs: [
        {
          docId: "workspace-files",
          title: "가상 워크스페이스",
          summary: "Assets 루트 편집, Localize, ZIP/공유 링크",
          markdown: koWorkspaceFilesMarkdown,
        },
      ],
    },
    {
      sectionId: "intellisense",
      label: "IntelliSense",
      docs: [
        {
          docId: "intellisense-basics",
          title: "인텔리센스 기본 가이드",
          summary: "정확도 상승 흐름과 하이라이팅/전처리 주의사항",
          markdown: koIntelliSenseBasicsMarkdown,
        },
      ],
    },
    {
      sectionId: "support",
      label: "문제 해결",
      docs: [
        {
          docId: "troubleshooting",
          title: "문제 해결 FAQ",
          summary: "심볼 로딩 실패, 하이라이팅, 공유 링크 이슈 대응",
          markdown: koTroubleshootingMarkdown,
        },
      ],
    },
  ],
};

const EN_HELP_META: ViewerHelpCatalogMeta = {
  locale: "en",
  sections: [
    {
      sectionId: "overview",
      label: "Getting Started",
      docs: [
        {
          docId: "overview",
          title: "IDE Overview",
          summary: "Practical end-to-end usage flow across all IDE tabs",
          markdown: enOverviewMarkdown,
        },
        {
          docId: "shortcuts",
          title: "Core Shortcuts",
          summary: "Most-used keys and Workspaces edit actions",
          markdown: enShortcutsMarkdown,
        },
      ],
    },
    {
      sectionId: "workspace",
      label: "Workspaces",
      docs: [
        {
          docId: "workspace-files",
          title: "Virtual Workspace Guide",
          summary: "Assets editing, Localize flow, ZIP/share operations",
          markdown: enWorkspaceFilesMarkdown,
        },
      ],
    },
    {
      sectionId: "intellisense",
      label: "IntelliSense",
      docs: [
        {
          docId: "intellisense-basics",
          title: "IntelliSense Basics",
          summary: "Accuracy ramp and practical highlighting expectations",
          markdown: enIntelliSenseBasicsMarkdown,
        },
      ],
    },
    {
      sectionId: "support",
      label: "Troubleshooting",
      docs: [
        {
          docId: "troubleshooting",
          title: "Troubleshooting FAQ",
          summary: "Recover from symbol load, highlight, and link-state issues",
          markdown: enTroubleshootingMarkdown,
        },
      ],
    },
  ],
};

const ZH_HELP_META: ViewerHelpCatalogMeta = {
  locale: "zh",
  sections: [
    {
      sectionId: "overview",
      label: "开始使用",
      docs: [
        {
          docId: "overview",
          title: "IDE 概览",
          summary: "覆盖 Shader Viewer/Workspaces/Index/Graph 的完整使用流程",
          markdown: zhOverviewMarkdown,
        },
        {
          docId: "shortcuts",
          title: "核心快捷键",
          summary: "高频快捷键与 Workspaces 编辑操作",
          markdown: zhShortcutsMarkdown,
        },
      ],
    },
    {
      sectionId: "workspace",
      label: "工作区",
      docs: [
        {
          docId: "workspace-files",
          title: "虚拟工作区指南",
          summary: "Assets 根目录编辑、Localize、ZIP/分享链接",
          markdown: zhWorkspaceFilesMarkdown,
        },
      ],
    },
    {
      sectionId: "intellisense",
      label: "IntelliSense",
      docs: [
        {
          docId: "intellisense-basics",
          title: "IntelliSense 基础",
          summary: "精度提升流程与高亮/预处理注意事项",
          markdown: zhIntelliSenseBasicsMarkdown,
        },
      ],
    },
    {
      sectionId: "support",
      label: "故障排查",
      docs: [
        {
          docId: "troubleshooting",
          title: "故障排查 FAQ",
          summary: "符号加载失败、高亮、分享链接问题处理",
          markdown: zhTroubleshootingMarkdown,
        },
      ],
    },
  ],
};

const JA_HELP_META: ViewerHelpCatalogMeta = {
  locale: "ja",
  sections: [
    {
      sectionId: "overview",
      label: "はじめに",
      docs: [
        {
          docId: "overview",
          title: "IDE 概要",
          summary: "Shader Viewer/Workspaces/Index/Graph を横断する利用フロー",
          markdown: jaOverviewMarkdown,
        },
        {
          docId: "shortcuts",
          title: "主要ショートカット",
          summary: "よく使うキー操作と Workspaces 編集アクション",
          markdown: jaShortcutsMarkdown,
        },
      ],
    },
    {
      sectionId: "workspace",
      label: "ワークスペース",
      docs: [
        {
          docId: "workspace-files",
          title: "仮想ワークスペースガイド",
          summary: "Assets ルート編集、Localize、ZIP/共有リンク",
          markdown: jaWorkspaceFilesMarkdown,
        },
      ],
    },
    {
      sectionId: "intellisense",
      label: "IntelliSense",
      docs: [
        {
          docId: "intellisense-basics",
          title: "IntelliSense 基本",
          summary: "精度向上フローとハイライト/プリプロセッサ注意点",
          markdown: jaIntelliSenseBasicsMarkdown,
        },
      ],
    },
    {
      sectionId: "support",
      label: "トラブルシューティング",
      docs: [
        {
          docId: "troubleshooting",
          title: "トラブルシューティング FAQ",
          summary: "シンボル読み込み失敗、ハイライト、共有リンク問題への対応",
          markdown: jaTroubleshootingMarkdown,
        },
      ],
    },
  ],
};

export function getViewerHelpCatalog(locale: ViewerHelpLocale, options?: BuildCatalogOptions): ViewerHelpCatalog {
  if (locale === "ko") return buildCatalog(KO_HELP_META, options);
  if (locale === "zh") return buildCatalog(ZH_HELP_META, options);
  if (locale === "ja") return buildCatalog(JA_HELP_META, options);
  return buildCatalog(EN_HELP_META, options);
}

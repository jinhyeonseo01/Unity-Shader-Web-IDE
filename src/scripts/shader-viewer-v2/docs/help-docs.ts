import koOverviewMarkdown from "./content/ko/overview.md?raw";
import koShortcutsMarkdown from "./content/ko/shortcuts.md?raw";
import koWorkspaceFilesMarkdown from "./content/ko/workspace-files.md?raw";
import koIntelliSenseBasicsMarkdown from "./content/ko/intellisense-basics.md?raw";
import enOverviewMarkdown from "./content/en/overview.md?raw";
import enShortcutsMarkdown from "./content/en/shortcuts.md?raw";
import enWorkspaceFilesMarkdown from "./content/en/workspace-files.md?raw";
import enIntelliSenseBasicsMarkdown from "./content/en/intellisense-basics.md?raw";

export type ViewerHelpLocale = "ko" | "en";

export type ViewerHelpDoc = {
  docId: string;
  title: string;
  summary: string;
  markdown: string;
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

function buildCatalog(meta: ViewerHelpCatalogMeta): ViewerHelpCatalog {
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
          summary: "Shader Viewer / Workspaces / Documents 탭의 역할",
          markdown: koOverviewMarkdown,
        },
        {
          docId: "shortcuts",
          title: "핵심 단축키",
          summary: "정의 이동, 탐색, 자동완성, 저장/내보내기",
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
          summary: "Assets 루트, 파일/폴더 생성, ZIP import/export",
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
          title: "인텔리센스 동작 원리",
          summary: "Worker 기반 Language Service 개요",
          markdown: koIntelliSenseBasicsMarkdown,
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
          summary: "Roles of Shader Viewer, Workspaces, and Documents tabs",
          markdown: enOverviewMarkdown,
        },
        {
          docId: "shortcuts",
          title: "Core Shortcuts",
          summary: "Navigation, completion, and save/export commands",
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
          title: "Virtual Workspace",
          summary: "Assets root, file/folder creation, ZIP import/export",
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
          title: "How IntelliSense Works",
          summary: "Worker-based language service architecture",
          markdown: enIntelliSenseBasicsMarkdown,
        },
      ],
    },
  ],
};

export function getViewerHelpCatalog(locale: ViewerHelpLocale): ViewerHelpCatalog {
  return locale === "en" ? buildCatalog(EN_HELP_META) : buildCatalog(KO_HELP_META);
}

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

function dedent(input: string): string {
  const text = String(input || "").replace(/\r/g, "");
  const lines = text.split("\n");
  while (lines.length > 0 && lines[0].trim() === "") lines.shift();
  while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop();
  const indents = lines
    .filter((line) => line.trim().length > 0)
    .map((line) => (line.match(/^(\s*)/)?.[1] || "").length);
  const minIndent = indents.length > 0 ? Math.min(...indents) : 0;
  return lines.map((line) => line.slice(minIndent)).join("\n");
}

const KO_HELP_CATALOG: ViewerHelpCatalog = {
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
          markdown: dedent(`
            # IDE 개요

            이 페이지는 Unity Shader Web IDE의 빠른 안내 문서입니다.

            ## 상단 탭

            - **Shader Viewer**: URP/Core 기본 제공 코드를 읽기 전용으로 탐색합니다.
            - **Workspaces**: 가상 \`Assets\` 트리에서 파일을 생성/편집합니다.
            - **Documents**: 도움말 문서를 마크다운으로 읽습니다.

            ## 좌측 패널

            - Shader Viewer / Workspaces: 파일 탐색기
            - Documents: 문서 사이트맵

            ## 언어 전환

            상단 우측 언어 선택으로 현재 탭을 유지한 채 \`한국어/English\`를 전환할 수 있습니다.
          `),
        },
        {
          docId: "shortcuts",
          title: "핵심 단축키",
          summary: "정의 이동, 탐색, 자동완성, 저장/내보내기",
          markdown: dedent(`
            # 핵심 단축키

            ## 탐색

            - \`F12\`: 정의로 이동
            - \`Shift+F12\`: 참조 찾기
            - \`Alt+Left / Alt+Right\`: 뒤로/앞으로

            ## 인텔리센스

            - \`Ctrl(Cmd)+Space\`: 자동완성 강제 호출
            - \`Ctrl(Cmd)+Click\`: 심볼 정의 이동

            ## 편집/저장

            - \`Ctrl(Cmd)+Z\`, \`Ctrl(Cmd)+Shift+Z\`: Undo/Redo
            - \`Ctrl(Cmd)+S\`: 세션 저장
            - \`Ctrl(Cmd)+Shift+S\`: 파일/워크스페이스 내보내기
          `),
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
          markdown: dedent(`
            # 가상 워크스페이스

            Workspaces 탭은 브라우저 내 가상 파일 시스템으로 동작합니다.

            ## 기본 규칙

            - 루트 폴더는 \`Assets\`입니다.
            - 파일 생성 시 확장자를 선택합니다.
            - 생성/수정 내용은 세션에 저장됩니다.

            ## ZIP 작업

            - **Export ZIP**: 폴더 구조를 유지해 압축 파일을 생성합니다.
            - **Load ZIP**: 지원 확장자만 선별해 가져옵니다.

            ## include / 심볼

            Workspaces 파일은 프로젝트 심볼과 함께 동작하며, 가상 파일 간 상대 include도 해석됩니다.
          `),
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
          markdown: dedent(`
            # 인텔리센스 동작 원리

            ## 아키텍처

            \`\`\`text
            Monaco(Main)
              -> Worker RPC
              -> Language Service
                 - ShaderLab Router
                 - HLSL Parser/Semantic
            \`\`\`

            ## 주요 기능

            - 자동완성(Completion)
            - Hover / Signature Help
            - Definition / References
            - Diagnostics(편집 모드)

            ## 주의 사항

            프로젝트 심볼이 백그라운드 로드 중이면 일부 cross-file 결과가 제한될 수 있습니다.
          `),
        },
      ],
    },
  ],
};

const EN_HELP_CATALOG: ViewerHelpCatalog = {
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
          markdown: dedent(`
            # IDE Overview

            This page is a quick guide for Unity Shader Web IDE.

            ## Top Tabs

            - **Shader Viewer**: Browse built-in URP/Core source in read-only mode.
            - **Workspaces**: Create and edit files in a virtual \`Assets\` tree.
            - **Documents**: Read help docs rendered from markdown.

            ## Left Panel

            - Shader Viewer / Workspaces: file explorer
            - Documents: document sitemap

            ## Language Switch

            Use the language selector on the top-right to switch between \`Korean/English\` while keeping the current tab.
          `),
        },
        {
          docId: "shortcuts",
          title: "Core Shortcuts",
          summary: "Navigation, completion, and save/export commands",
          markdown: dedent(`
            # Core Shortcuts

            ## Navigation

            - \`F12\`: Go to definition
            - \`Shift+F12\`: Find references
            - \`Alt+Left / Alt+Right\`: Back / Forward

            ## IntelliSense

            - \`Ctrl(Cmd)+Space\`: Trigger completion
            - \`Ctrl(Cmd)+Click\`: Go to symbol definition

            ## Edit / Save

            - \`Ctrl(Cmd)+Z\`, \`Ctrl(Cmd)+Shift+Z\`: Undo / Redo
            - \`Ctrl(Cmd)+S\`: Save session
            - \`Ctrl(Cmd)+Shift+S\`: Export file/workspace
          `),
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
          markdown: dedent(`
            # Virtual Workspace

            The Workspaces tab provides an in-browser virtual file system.

            ## Base Rules

            - Root folder is \`Assets\`.
            - File creation uses extension selection.
            - Changes are persisted to session storage.

            ## ZIP Flow

            - **Export ZIP**: packs files with folder hierarchy.
            - **Load ZIP**: imports only supported extensions.

            ## include / Symbols

            Workspace files resolve relative include paths and can consume project symbols together.
          `),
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
          markdown: dedent(`
            # How IntelliSense Works

            ## Architecture

            \`\`\`text
            Monaco(Main)
              -> Worker RPC
              -> Language Service
                 - ShaderLab Router
                 - HLSL Parser/Semantic
            \`\`\`

            ## Main Features

            - Completion
            - Hover / Signature Help
            - Definition / References
            - Diagnostics (edit mode)

            ## Note

            While project symbols are still loading in background, some cross-file results can be limited.
          `),
        },
      ],
    },
  ],
};

export function getViewerHelpCatalog(locale: ViewerHelpLocale): ViewerHelpCatalog {
  return locale === "en" ? EN_HELP_CATALOG : KO_HELP_CATALOG;
}

import type { IdeLocale, IdeWorkbenchPage } from "./ide-page-config";

interface IdeSeoMeta {
  title: string;
  description: string;
}

const IDE_PAGE_TITLE_SUFFIX: Record<IdeWorkbenchPage, string> = {
  code: "URP/Core Shader IntelliSense",
  edit: "Workspaces",
  index: "Index",
  graph: "Graph",
  docs: "Documents",
};

const IDE_SEO_DESCRIPTIONS: Record<IdeLocale, Record<IdeWorkbenchPage, string>> = {
  ko: {
    code: "Unity Shader Web IDE Intellisense: 최신 유니티 6 URP/HLSL 셰이더 코드 읽기, 정의/참조 이동, 자동완성, 그래프 탐색으로 학습 효율을 높여보세요.",
    edit: "Unity Shader Web IDE Intellisense. Workspaces에서 가상 Assets 트리 셰이더를 생성/편집하고 ZIP 내보내기/불러오기를 함께 사용하는 작업 모드.",
    index:
      "Unity Shader Web IDE Intellisense. Schema 4.0 심볼 인덱스를 검색/필터링하고 정의 위치를 Viewer 탭으로 즉시 이동하는 Index 탭.",
    graph:
      "Unity Shader Web IDE Intellisense. Schema 4.0 include graph로 파일 의존성을 추적하고 루트 중심 include 흐름을 확인하는 Graph 탭.",
    docs: "Unity Shader Web IDE Intellisense. Workspaces, 단축키, 트러블슈팅을 포함한 IDE 도움말을 문서 사이트맵과 마크다운 본문으로 제공.",
  },
  en: {
    code: "Unity Shader Web IDE Intellisense: Study the latest Unity 6 URP/HLSL shaders with code reading, go-to-definition/references, completion, and graph exploration.",
    edit: "Unity Shader Web IDE Intellisense. Workspaces mode for creating and editing virtual Assets tree shader files with ZIP export/import workflows.",
    index:
      "Unity Shader Web IDE Intellisense. Index tab for searching schema 4.0 symbols, filtering by kind, and jumping directly to source locations.",
    graph:
      "Unity Shader Web IDE Intellisense. Graph tab for exploring schema 4.0 include relationships and inspecting root-centric file flow.",
    docs: "Unity Shader Web IDE Intellisense. Documents tab for Workspaces guides, shortcuts, and troubleshooting in markdown help pages.",
  },
  zh: {
    code: "Unity Shader Web IDE Intellisense：面向最新 Unity 6 URP/HLSL 着色器学习，支持代码阅读、定义/引用跳转、自动补全与图谱探索。",
    edit: "Unity Shader Web IDE Intellisense。Workspaces 模式可在虚拟 Assets 树中创建/编辑着色器，并支持 ZIP 导入导出。",
    index: "Unity Shader Web IDE Intellisense。Index 标签页可搜索 Schema 4.0 符号、按类型筛选并直接跳转到 Viewer 源码位置。",
    graph: "Unity Shader Web IDE Intellisense。Graph 标签页基于 Schema 4.0 引用图追踪 include 关系与根文件依赖流。",
    docs: "Unity Shader Web IDE Intellisense。Documents 标签页集中提供 Workspaces、快捷键与故障排查文档。",
  },
  ja: {
    code: "Unity Shader Web IDE Intellisense: 最新 Unity 6 の URP/HLSL シェーダー学習向けに、コード読解・定義/参照ジャンプ・補完・グラフ探索を提供。",
    edit: "Unity Shader Web IDE Intellisense。Workspaces モードで仮想 Assets ツリーのシェーダー作成/編集と ZIP 入出力を利用可能。",
    index:
      "Unity Shader Web IDE Intellisense。Index タブで Schema 4.0 シンボルを検索・絞り込み、Viewer のソース位置へ直接移動。",
    graph:
      "Unity Shader Web IDE Intellisense。Graph タブで Schema 4.0 参照グラフの include 関係とルート中心の依存フローを確認。",
    docs: "Unity Shader Web IDE Intellisense。Documents タブで Workspaces 手順、ショートカット、トラブルシュートを閲覧可能。",
  },
};

export function getIdeSeo(locale: IdeLocale, workbenchPage: IdeWorkbenchPage): IdeSeoMeta {
  const titleSuffix = IDE_PAGE_TITLE_SUFFIX[workbenchPage];
  return {
    title: `Unity Shader Web IDE | ${titleSuffix}`,
    description: IDE_SEO_DESCRIPTIONS[locale][workbenchPage],
  };
}

import type { IdeLocale, IdeWorkbenchPage } from "./ide-page-config";

interface IdeSeoMeta {
  title: string;
  description: string;
}

const IDE_PAGE_TITLE_SUFFIX: Record<IdeWorkbenchPage, string> = {
  code: "Shader Viewer & Intellisense",
  edit: "Workspaces",
  index: "Index",
  graph: "Graph",
  docs: "Documents",
};

const IDE_SEO_DESCRIPTIONS: Record<IdeLocale, Record<IdeWorkbenchPage, string>> = {
  ko: {
    code: "Unity Shader Web IDE Intellisense: 최신 Unity 6 URP/Core/HLSL 셰이더를 읽고, 정의/참조 이동, 자동완성, 시맨틱 하이라이트, Index/Graph/Documents 흐름까지 한 페이지에서 이어지는 대표 IDE 진입점입니다.",
    edit: "Unity Shader Web IDE Intellisense의 Workspaces 페이지입니다. 가상 Assets 트리 셰이더를 생성/편집하고 ZIP 내보내기/불러오기를 함께 사용하는 작업 모드입니다.",
    index:
      "Unity Shader Web IDE Intellisense의 Index 페이지입니다. Schema 4.0 심볼 인덱스를 검색/필터링하고 정의 위치를 IDE 코드 탭으로 즉시 이동합니다.",
    graph:
      "Unity Shader Web IDE Intellisense의 Graph 페이지입니다. Schema 4.0 include graph로 파일 의존성을 추적하고 루트 중심 include 흐름을 확인합니다.",
    docs: "Unity Shader Web IDE Intellisense의 Documents 페이지입니다. Workspaces, 단축키, 트러블슈팅을 포함한 IDE 도움말을 문서 사이트맵과 마크다운 본문으로 제공합니다.",
  },
  en: {
    code: "Unity Shader Web IDE Intellisense: the primary IDE entry for studying the latest Unity 6 URP/Core/HLSL shaders with code reading, go-to-definition/references, completion, semantic highlighting, and connected Index/Graph/Documents flows.",
    edit: "Workspaces page of Unity Shader Web IDE Intellisense for creating and editing virtual Assets tree shader files with ZIP export/import workflows.",
    index:
      "Index page of Unity Shader Web IDE Intellisense for searching schema 4.0 symbols, filtering by kind, and jumping directly back to IDE source locations.",
    graph:
      "Graph page of Unity Shader Web IDE Intellisense for exploring schema 4.0 include relationships and inspecting root-centric file flow.",
    docs: "Documents page of Unity Shader Web IDE Intellisense for Workspaces guides, shortcuts, and troubleshooting in markdown help pages.",
  },
  zh: {
    code: "Unity Shader Web IDE Intellisense：这是学习最新 Unity 6 URP/Core/HLSL 着色器的主 IDE 入口，支持代码阅读、定义/引用跳转、自动补全、语义高亮，以及 Index/Graph/Documents 联动流程。",
    edit: "Unity Shader Web IDE Intellisense 的 Workspaces 页面，可在虚拟 Assets 树中创建/编辑着色器，并支持 ZIP 导入导出。",
    index: "Unity Shader Web IDE Intellisense 的 Index 页面，可搜索 Schema 4.0 符号、按类型筛选并直接跳回 IDE 源码位置。",
    graph: "Unity Shader Web IDE Intellisense 的 Graph 页面，基于 Schema 4.0 引用图追踪 include 关系与根文件依赖流。",
    docs: "Unity Shader Web IDE Intellisense 的 Documents 页面，集中提供 Workspaces、快捷键与故障排查文档。",
  },
  ja: {
    code: "Unity Shader Web IDE Intellisense: 最新 Unity 6 の URP/Core/HLSL シェーダー学習向けの代表 IDE 入口であり、コード読解・定義/参照ジャンプ・補完・セマンティックハイライトと Index/Graph/Documents 導線を提供します。",
    edit: "Unity Shader Web IDE Intellisense の Workspaces ページです。仮想 Assets ツリーのシェーダー作成/編集と ZIP 入出力を利用できます。",
    index:
      "Unity Shader Web IDE Intellisense の Index ページです。Schema 4.0 シンボルを検索・絞り込み、IDE のソース位置へ直接移動します。",
    graph:
      "Unity Shader Web IDE Intellisense の Graph ページです。Schema 4.0 参照グラフの include 関係とルート中心の依存フローを確認します。",
    docs: "Unity Shader Web IDE Intellisense の Documents ページです。Workspaces 手順、ショートカット、トラブルシュートを閲覧できます。",
  },
};

export function getIdeSeo(locale: IdeLocale, workbenchPage: IdeWorkbenchPage): IdeSeoMeta {
  const titleSuffix = IDE_PAGE_TITLE_SUFFIX[workbenchPage];
  return {
    title: `Unity Shader Web IDE | ${titleSuffix}`,
    description: IDE_SEO_DESCRIPTIONS[locale][workbenchPage],
  };
}

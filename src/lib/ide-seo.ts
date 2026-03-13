import type { IdeLocale, IdeWorkbenchPage } from "./ide-page-config";

interface IdeSeoMeta {
  title: string;
  description: string;
}

const IDE_PAGE_TITLE_SUFFIX: Record<IdeWorkbenchPage, string> = {
  code: "Shader Viewer & Intellisense",
  edit: "Workspace Editor",
  index: "Schema 4.0 Symbol Index",
  graph: "Include Graph Explorer",
  docs: "IDE Help & Guides",
};

const IDE_SEO_DESCRIPTIONS: Record<IdeLocale, Record<IdeWorkbenchPage, string>> = {
  ko: {
    code: "Unity Shader Web IDE Intellisense: 최신 Unity 6 URP/Core/HLSL 셰이더를 읽고, 정의/참조 이동, 자동완성, 시맨틱 하이라이트, Index/Graph/Documents 흐름까지 한 페이지에서 이어지는 대표 IDE 진입점입니다.",
    edit:
      "Unity Shader Web IDE Intellisense의 Workspaces 편집 페이지입니다. 가상 Assets 트리에서 셰이더/HLSL 파일을 만들고 수정하며, ZIP 워크스페이스를 가져오고 내보내고, 브리지 설정까지 함께 점검할 수 있습니다.",
    index:
      "Unity Shader Web IDE Intellisense의 Schema 4.0 Symbol Index 검색 페이지입니다. 심볼, 타입, 매크로를 필터링하고 정의 위치를 IDE 코드 탭으로 바로 열 수 있습니다.",
    graph:
      "Unity Shader Web IDE Intellisense의 Include Graph 탐색 페이지입니다. Schema 4.0 include/reference 관계를 루트 중심으로 추적하고 파일 의존 흐름을 시각적으로 확인할 수 있습니다.",
    docs:
      "Unity Shader Web IDE Intellisense의 IDE Help & Guides 페이지입니다. Workspaces 사용법, 상세 설정, 단축키, 트러블슈팅 문서를 빠르게 탐색할 수 있습니다.",
  },
  en: {
    code: "Unity Shader Web IDE Intellisense: the primary IDE entry for studying the latest Unity 6 URP/Core/HLSL shaders with code reading, go-to-definition/references, completion, semantic highlighting, and connected Index/Graph/Documents flows.",
    edit:
      "Workspace editor of Unity Shader Web IDE Intellisense for creating and editing virtual Assets tree shader/HLSL files, checking bridge settings, and moving full ZIP workspace snapshots in and out.",
    index:
      "Schema 4.0 symbol index search page of Unity Shader Web IDE Intellisense for filtering symbols, types, and macros, then jumping straight back to IDE source locations.",
    graph:
      "Include graph explorer of Unity Shader Web IDE Intellisense for tracing schema 4.0 include and reference relationships and inspecting root-centric file flow.",
    docs:
      "IDE help and guides page of Unity Shader Web IDE Intellisense for workspace setup, detailed settings, shortcuts, and troubleshooting docs.",
  },
  zh: {
    code: "Unity Shader Web IDE Intellisense：这是学习最新 Unity 6 URP/Core/HLSL 着色器的主 IDE 入口，支持代码阅读、定义/引用跳转、自动补全、语义高亮，以及 Index/Graph/Documents 联动流程。",
    edit:
      "Unity Shader Web IDE Intellisense 的 Workspaces 编辑页面，可在虚拟 Assets 树中创建和修改着色器/HLSL 文件，检查桥接设置，并进行 ZIP 工作区导入导出。",
    index:
      "Unity Shader Web IDE Intellisense 的 Schema 4.0 Symbol Index 搜索页面，可筛选符号、类型与宏，并直接跳回 IDE 源码位置。",
    graph:
      "Unity Shader Web IDE Intellisense 的 Include Graph 浏览页面，可追踪 Schema 4.0 的 include/reference 关系并查看根文件驱动的依赖流。",
    docs:
      "Unity Shader Web IDE Intellisense 的 IDE Help & Guides 页面，集中提供 Workspaces、详细设置、快捷键与故障排查文档。",
  },
  ja: {
    code: "Unity Shader Web IDE Intellisense: 最新 Unity 6 の URP/Core/HLSL シェーダー学習向けの代表 IDE 入口であり、コード読解・定義/参照ジャンプ・補完・セマンティックハイライトと Index/Graph/Documents 導線を提供します。",
    edit:
      "Unity Shader Web IDE Intellisense の Workspaces 編集ページです。仮想 Assets ツリーでシェーダー/HLSL ファイルを作成・編集し、ブリッジ設定の確認や ZIP ワークスペースの入出力を行えます。",
    index:
      "Unity Shader Web IDE Intellisense の Schema 4.0 Symbol Index 検索ページです。シンボル、型、マクロを絞り込み、IDE のソース位置へ直接移動できます。",
    graph:
      "Unity Shader Web IDE Intellisense の Include Graph ページです。Schema 4.0 の include/reference 関係を追跡し、ルート中心の依存フローを確認できます。",
    docs:
      "Unity Shader Web IDE Intellisense の IDE Help & Guides ページです。Workspaces 手順、詳細設定、ショートカット、トラブルシュートを確認できます。",
  },
};

export function getIdeSeo(locale: IdeLocale, workbenchPage: IdeWorkbenchPage): IdeSeoMeta {
  const titleSuffix = IDE_PAGE_TITLE_SUFFIX[workbenchPage];
  return {
    title: `Unity Shader Web IDE | ${titleSuffix}`,
    description: IDE_SEO_DESCRIPTIONS[locale][workbenchPage],
  };
}

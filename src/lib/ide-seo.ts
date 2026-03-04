import type { IdeLocale, IdeWorkbenchPage } from "./ide-page-config";

interface IdeSeoMeta {
  title: string;
  description: string;
}

const IDE_PAGE_TITLE_SUFFIX: Record<IdeWorkbenchPage, string> = {
  code: "Shader Viewer V2",
  edit: "Workspaces",
  index: "Index",
  graph: "Graph",
  docs: "Documents",
};

const IDE_SEO_DESCRIPTIONS: Record<IdeLocale, Record<IdeWorkbenchPage, string>> = {
  ko: {
    code: "Unity Shader Web IDE. URP/Core 셰이더를 웹에서 탐색하고, 정의 이동·자동완성·하이라이팅을 포함한 인텔리센스로 빠르게 확인할 수 있는 Shader Viewer V2.",
    edit: "Unity Shader Web IDE Workspaces. 가상 Assets 폴더 트리에서 셰이더 파일을 생성/편집하고 URP/Core 인텔리센스를 함께 활용할 수 있는 작업 모드입니다.",
    index:
      "Unity Shader Web IDE index. Schema 4.0 심볼 인덱스를 검색하고 종류별로 필터링해 정의 위치를 Viewer 탭으로 바로 이동할 수 있습니다.",
    graph:
      "Unity Shader Web IDE Graph. Schema 4.0 include graph를 기반으로 파일 간 include 관계를 탐색하고 루트 파일을 중심으로 흐름을 확인할 수 있습니다.",
    docs: "Unity Shader Web IDE documents. IDE 도움말을 문서 사이트맵과 마크다운 본문으로 확인할 수 있는 문서 탭입니다.",
  },
  en: {
    code: "Unity Shader Web IDE for URP/Core shaders. Explore files with go-to-definition, completion, highlighting, and fast worker-based IntelliSense in Shader Viewer V2.",
    edit: "Unity Shader Web IDE Workspaces mode. Create and edit virtual Assets tree shader files with URP/Core IntelliSense and export/import ZIP workflows.",
    index:
      "Unity Shader Web IDE index tab. Search schema 4.0 symbols, filter by kind, and jump directly to source locations in the Viewer tab.",
    graph:
      "Unity Shader Web IDE graph tab. Explore include relationships with the schema 4.0 reference graph and inspect root-centric file flow.",
    docs: "Unity Shader Web IDE documents tab. Browse IDE help content through a sitemap and markdown-rendered pages.",
  },
  zh: {
    code: "Unity Shader Web IDE。可在浏览器中探索 URP/Core 着色器，并使用定义跳转、自动补全与高亮等 IntelliSense 功能。",
    edit: "Unity Shader Web IDE Workspaces 模式。可在虚拟 Assets 树中创建/编辑着色器文件，并配合 URP/Core IntelliSense。",
    index: "Unity Shader Web IDE Index 标签页。可搜索 Schema 4.0 符号、按类型筛选，并直接跳转到 Viewer 源码位置。",
    graph: "Unity Shader Web IDE Graph 标签页。基于 Schema 4.0 引用图探索 include 关系并查看以根文件为中心的依赖流。",
    docs: "Unity Shader Web IDE Documents 标签页。通过站点地图与 Markdown 正文浏览 IDE 帮助文档。",
  },
  ja: {
    code: "Unity Shader Web IDE。ブラウザ上で URP/Core シェーダーを探索し、定義ジャンプ・補完・ハイライト付き IntelliSense を利用できます。",
    edit: "Unity Shader Web IDE Workspaces モード。仮想 Assets ツリーでシェーダーファイルを作成/編集し、URP/Core IntelliSense と連携できます。",
    index:
      "Unity Shader Web IDE Index タブ。Schema 4.0 シンボルを検索し、種類で絞り込んで Viewer のソース位置へ直接移動できます。",
    graph:
      "Unity Shader Web IDE Graph タブ。Schema 4.0 リファレンスグラフで include 関係を追跡し、ルート中心の依存フローを確認できます。",
    docs: "Unity Shader Web IDE Documents タブ。サイトマップと Markdown 本文で IDE ヘルプドキュメントを閲覧できます。",
  },
};

export function getIdeSeo(locale: IdeLocale, workbenchPage: IdeWorkbenchPage): IdeSeoMeta {
  const titleSuffix = IDE_PAGE_TITLE_SUFFIX[workbenchPage];
  return {
    title: `Unity Shader Web IDE | ${titleSuffix}`,
    description: IDE_SEO_DESCRIPTIONS[locale][workbenchPage],
  };
}


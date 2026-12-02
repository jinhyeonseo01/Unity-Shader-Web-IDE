import type { IdeLocale, IdeWorkbenchPage } from "./ide-page-config";
import { SITE_NAME } from "./site-config";

interface IdeSeoMeta {
  title: string;
  description: string;
}

// Titles stay English in every locale (search results show the product name
// and the page's role); the descriptions are per locale.
const IDE_PAGE_TITLES: Record<IdeWorkbenchPage, string> = {
  code: `${SITE_NAME} — Unity 6 URP Shader Source & IntelliSense`,
  edit: `Shader Workspace Editor | ${SITE_NAME}`,
  index: `HLSL Symbol Index | ${SITE_NAME}`,
  graph: `Include Graph | ${SITE_NAME}`,
  docs: `Help & Guides | ${SITE_NAME}`,
};

const IDE_SEO_DESCRIPTIONS: Record<IdeLocale, Record<IdeWorkbenchPage, string>> = {
  ko: {
    code: "Unity 6 URP/Core 셰이더 소스를 브라우저에서 IntelliSense와 함께 읽습니다. 정의·참조 이동, 호버 정보, 키워드 변형을 Unity가 컴파일하는 방식대로 보여줍니다.",
    edit: "내 .shader·.hlsl 파일을 Unity 6 URP/Core 기준으로 브라우저에서 편집합니다. 같은 IntelliSense와 폴더, ZIP 가져오기·내보내기, 공유 링크를 지원합니다.",
    index: "Unity 6 URP/Core 셰이더의 HLSL 함수·구조체·매크로·변수를 검색하고 정의 위치로 바로 이동합니다.",
    graph: "Unity 6 URP/Core 셰이더 파일 사이의 #include 관계를 그래프로 따라갑니다.",
    docs: `${SITE_NAME} 사용 안내: 화면 구성, 키워드 변형, 분석기, 표시 설정, 워크스페이스, 단축키.`,
  },
  en: {
    code: "Read Unity 6 URP/Core shader source in the browser with IntelliSense: go to definition, references, hover info and keyword variants, resolved the way Unity compiles them.",
    edit: "Edit your own .shader and .hlsl files against Unity 6 URP/Core in the browser, with the same IntelliSense, folders, ZIP import and export, and share links.",
    index: "Search every HLSL function, struct, macro and variable in the Unity 6 URP/Core shaders and jump to where it is defined.",
    graph: "Follow the #include relationships between Unity 6 URP/Core shader files as an interactive graph.",
    docs: `Guides for the ${SITE_NAME}: the layout, keyword variants, the analyzer, display settings, workspaces and shortcuts.`,
  },
  "zh-cn": {
    code: "在浏览器中借助 IntelliSense 阅读 Unity 6 URP/Core 着色器源码：跳转到定义、查找引用、悬停信息，并按 Unity 的编译方式解析关键字变体。",
    edit: "在浏览器中基于 Unity 6 URP/Core 编辑你自己的 .shader 与 .hlsl 文件，提供同样的 IntelliSense、文件夹、ZIP 导入导出与分享链接。",
    index: "搜索 Unity 6 URP/Core 着色器中的 HLSL 函数、结构体、宏与变量，并直接跳转到定义位置。",
    graph: "以交互式图谱追踪 Unity 6 URP/Core 着色器文件之间的 #include 关系。",
    docs: `${SITE_NAME} 使用指南：界面布局、关键字变体、分析器、显示设置、工作区与快捷键。`,
  },
  ja: {
    code: "Unity 6 URP/Core のシェーダーソースを IntelliSense 付きでブラウザで読めます。定義・参照へのジャンプ、ホバー情報、キーワードバリアントを Unity のコンパイルどおりに表示します。",
    edit: "自分の .shader・.hlsl ファイルを Unity 6 URP/Core に対してブラウザで編集できます。同じ IntelliSense、フォルダー、ZIP の入出力、共有リンクに対応します。",
    index: "Unity 6 URP/Core シェーダーの HLSL 関数・構造体・マクロ・変数を検索し、定義位置へ直接ジャンプします。",
    graph: "Unity 6 URP/Core シェーダーファイル間の #include 関係をインタラクティブなグラフでたどります。",
    docs: `${SITE_NAME} の使い方：画面構成、キーワードバリアント、アナライザー、表示設定、ワークスペース、ショートカット。`,
  },
};

export function getIdeSeo(locale: IdeLocale, workbenchPage: IdeWorkbenchPage): IdeSeoMeta {
  return {
    title: IDE_PAGE_TITLES[workbenchPage],
    description: IDE_SEO_DESCRIPTIONS[locale][workbenchPage],
  };
}

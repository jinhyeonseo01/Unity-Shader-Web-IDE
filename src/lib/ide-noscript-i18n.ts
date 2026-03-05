import type { IdeLocale, IdeWorkbenchPage } from "./ide-page-config";

export type IdeNoscriptText = {
  heading: string;
  description: string;
  note: string;
  filesHeading: string;
  routesHeading: string;
  routeLabels: Record<IdeWorkbenchPage, string>;
};

export const IDE_NOSCRIPT_REPRESENTATIVE_FILE_IDS: readonly string[] = [
  "<URP>/Shaders/Lit.shader",
  "<URP>/Shaders/SimpleLit.shader",
  "<URP>/Shaders/Unlit.shader",
  "<URP>/Shaders/ShadowCasterPass.hlsl",
  "<URP>/Shaders/DepthOnlyPass.hlsl",
  "<URP>/ShaderLibrary/Core.hlsl",
  "<URP>/ShaderLibrary/Lighting.hlsl",
  "<URP>/ShaderLibrary/Shadows.hlsl",
  "<CORE>/ShaderLibrary/Common.hlsl",
  "<URP>/Shaders/PostProcessing/UberPost.shader",
];

const IDE_NOSCRIPT_TEXTS: Record<IdeLocale, IdeNoscriptText> = {
  ko: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "Unity 6 URP/Core shader 코드 탐색, 정의/참조 이동, 워크스페이스 편집, 심볼 인덱스/그래프 탐색을 제공하는 IDE입니다.",
    note: "JavaScript를 사용할 수 없는 환경을 위한 요약 목록입니다.",
    filesHeading: "대표 셰이더 코드 파일",
    routesHeading: "IDE 주요 페이지",
    routeLabels: {
      code: "셰이더 뷰어",
      edit: "워크스페이스",
      index: "인덱스",
      graph: "그래프",
      docs: "문서",
    },
  },
  en: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "This IDE provides Unity 6 URP/Core shader code exploration, definition/reference navigation, workspace editing, and symbol index/graph browsing.",
    note: "This summary is provided for non-JavaScript crawlers and basic browsers.",
    filesHeading: "Representative Shader Files",
    routesHeading: "IDE Surfaces",
    routeLabels: {
      code: "Shader Viewer",
      edit: "Workspaces",
      index: "Index",
      graph: "Graph",
      docs: "Documents",
    },
  },
  zh: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "该 IDE 提供 Unity 6 URP/Core 着色器代码浏览、定义/引用跳转、工作区编辑，以及符号索引与关系图浏览。",
    note: "这是面向禁用 JavaScript 的爬虫与基础浏览器的摘要内容。",
    filesHeading: "代表性着色器文件",
    routesHeading: "IDE 页面入口",
    routeLabels: {
      code: "着色器查看器",
      edit: "工作区",
      index: "索引",
      graph: "图谱",
      docs: "文档",
    },
  },
  ja: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "この IDE は Unity 6 URP/Core シェーダーのコード探索、定義/参照ジャンプ、ワークスペース編集、シンボル index/graph 閲覧を提供します。",
    note: "JavaScript を使えないクローラーや簡易ブラウザ向けの概要です。",
    filesHeading: "代表的なシェーダーファイル",
    routesHeading: "IDE ページ",
    routeLabels: {
      code: "シェーダービューア",
      edit: "ワークスペース",
      index: "インデックス",
      graph: "グラフ",
      docs: "ドキュメント",
    },
  },
};

export function getIdeNoscriptText(locale: IdeLocale): IdeNoscriptText {
  return IDE_NOSCRIPT_TEXTS[locale];
}

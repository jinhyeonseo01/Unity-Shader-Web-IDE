import type { SiteTextTable } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteTextTable = {
  seoTitles: {
    code: `${SITE_NAME} — Unity 6 URP 着色器源码与 IntelliSense`,
    edit: `着色器工作区编辑器 | ${SITE_NAME}`,
    index: `HLSL 符号索引 | ${SITE_NAME}`,
    graph: `Include 图谱 | ${SITE_NAME}`,
    docs: `帮助与指南 | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "在浏览器中借助 IntelliSense 阅读 Unity 6 URP/Core 着色器源码：跳转到定义、查找引用、悬停信息，并按 Unity 的编译方式解析关键字变体。",
    edit: "在浏览器中基于 Unity 6 URP/Core 编辑你自己的 .shader 与 .hlsl 文件，提供同样的 IntelliSense、文件夹、ZIP 导入导出与分享链接。",
    index: "搜索 Unity 6 URP/Core 着色器中的 HLSL 函数、结构体、宏与变量，并直接跳转到定义位置。",
    graph: "以交互式图谱追踪 Unity 6 URP/Core 着色器文件之间的 #include 关系。",
    docs: `${SITE_NAME} 使用指南：界面布局、关键字变体、分析器、显示设置、工作区与快捷键。`,
  },
  noscript: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "该 IDE 提供 Unity 6 URP/Core 着色器代码浏览、定义/引用跳转、工作区编辑，以及符号索引与关系图浏览。",
    note: "这是面向禁用 JavaScript 的爬虫与基础浏览器的摘要内容。",
    filesHeading: "代表性着色器文件",
    routesHeading: "IDE 页面入口",
    routeLabels: {
      code: "Shaders",
      edit: "工作区",
      index: "索引",
      graph: "图谱",
      docs: "文档",
    },
  },
  scaffold: {
    internalLinksLabel: "IDE 相关链接",
    homeLabel: "首页",
    browserRequirements: "需要 JavaScript 与现代浏览器。",
    summaryLead:
      "这是一个面向 Unity 6 URP/Core 内置着色器源码阅读的 Web IDE，可在浏览器中结合定义/引用跳转、自动补全与工作区编辑流程一起使用。",
    featuresHeading: "核心能力",
    supportLinksHeading: "相关指南",
    sourceIndexHeading: "完整着色器源码索引",
    sourceIndexLabel: "着色器源码索引",
    symbolIndexLabel: "HLSL 符号索引",
    sourceIndexDescription:
      "这些链接指向可供搜索爬虫跟随的服务端渲染源码页面。",
    representativeFilesDescription:
      "下面这些文件 ID 是该 IDE 默认重点参考的 URP/Core 代表性着色器入口。",
    workbenchLinksDescription:
      "下面这些 IDE 页面分别对应代码阅读、工作区编辑、符号搜索、关系图浏览与内置文档。",
    featureList: [
      "浏览 Unity 6 URP/Core 着色器源码",
      "定义/引用跳转与自动补全",
      "工作区编辑与 ZIP 导入导出",
      "符号索引与 include 图谱浏览",
    ],
  },
  helpSections: {
    start: "入门",
    reading: "阅读代码",
    analysis: "分析与设置",
    workspace: "工作区",
    reference: "参考",
  },
};

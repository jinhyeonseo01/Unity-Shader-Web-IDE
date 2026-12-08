import type { SiteTextTable } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteTextTable = {
  seoTitles: {
    code: `${SITE_NAME} — Unity 6 URP 著色器原始碼與 IntelliSense`,
    edit: `著色器工作區編輯器 | ${SITE_NAME}`,
    index: `HLSL 符號索引 | ${SITE_NAME}`,
    graph: `Include 圖譜 | ${SITE_NAME}`,
    docs: `說明與指南 | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "在瀏覽器中藉助 IntelliSense 閱讀 Unity 6 URP/Core 著色器原始碼：移至定義、尋找參考、懸停資訊，並依 Unity 的編譯方式解析關鍵字變體。",
    edit: "在瀏覽器中以 Unity 6 URP/Core 為基礎編輯你自己的 .shader 與 .hlsl 檔案，提供同樣的 IntelliSense、資料夾、ZIP 匯入匯出與分享連結。",
    index: "搜尋 Unity 6 URP/Core 著色器中的 HLSL 函式、結構、巨集與變數，並直接跳至定義位置。",
    graph: "以互動式圖譜追蹤 Unity 6 URP/Core 著色器檔案之間的 #include 關係。",
    docs: `${SITE_NAME} 使用指南：介面配置、關鍵字變體、分析器、顯示設定、工作區與快速鍵。`,
  },
  noscript: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "此 IDE 提供 Unity 6 URP/Core 著色器程式碼瀏覽、定義/參考跳轉、工作區編輯，以及符號索引與關係圖譜瀏覽。",
    note: "這是提供給停用 JavaScript 的爬蟲與基本瀏覽器的摘要內容。",
    filesHeading: "代表性著色器檔案",
    routesHeading: "IDE 頁面入口",
    routeLabels: {
      code: "Shaders",
      edit: "工作區",
      index: "索引",
      graph: "圖譜",
      docs: "文件",
    },
  },
  scaffold: {
    internalLinksLabel: "IDE 相關連結",
    homeLabel: "首頁",
    browserRequirements: "需要 JavaScript 與新式瀏覽器。",
    summaryLead:
      "這是一個用於閱讀 Unity 6 URP/Core 內建著色器原始碼的 Web IDE，可在瀏覽器中結合定義/參考跳轉、自動完成與工作區編輯流程一起使用。",
    featuresHeading: "核心功能",
    supportLinksHeading: "相關指南",
    sourceIndexHeading: "完整著色器原始碼索引",
    sourceIndexLabel: "著色器原始碼索引",
    symbolIndexLabel: "HLSL 符號索引",
    sourceIndexDescription:
      "這些連結指向可供搜尋爬蟲追蹤的伺服器端算繪原始碼頁面。",
    representativeFilesDescription:
      "以下檔案 ID 是此 IDE 預設重點參考的 URP/Core 代表性著色器入口。",
    workbenchLinksDescription:
      "以下 IDE 頁面分別對應程式碼閱讀、工作區編輯、符號搜尋、關係圖譜瀏覽與內建文件。",
    featureList: [
      "瀏覽 Unity 6 URP/Core 著色器原始碼",
      "定義/參考跳轉與自動完成",
      "工作區編輯與 ZIP 匯入匯出",
      "符號索引與 include 圖譜瀏覽",
    ],
  },
  helpSections: {
    start: "入門",
    reading: "閱讀程式碼",
    analysis: "分析與設定",
    workspace: "工作區",
    reference: "參考",
  },
};

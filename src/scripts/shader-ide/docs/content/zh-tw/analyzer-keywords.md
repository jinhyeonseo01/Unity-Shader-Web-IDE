---
title: 分析器與關鍵字
summary: 宿主著色器與 Pass、渲染環境、預設與個別關鍵字，以及淡化的程式碼
section: analysis
order: 10
updated: 2026-12-10
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Unity 著色器會針對每一種關鍵字組合分別編譯。像 `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` 這樣宣告的關鍵字是否開啟，決定了哪些 `#if` 區塊參與編譯、哪些被拿掉。IDE 用你選擇的關鍵字求值 `#if`，並 **把不會編譯的區塊淡化**。跳至定義和滑鼠懸停也會跟隨開啟的分支。

[![在目前關鍵字下不會編譯的 #if 區塊被淡化](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

選擇這些關鍵字的地方就是 **分析器**。

## 開啟分析器

- 左側欄的 **分析器** 按鈕（放大鏡）。它在側邊面板中開啟，再按一次可以收合。窄螢幕時按鈕在編輯器工具列左端，分析器以抽屜形式蓋在編輯器上開啟。
- 面板頂端的 **淡化未啟用程式碼** 開關與 [顯示設定](?doc=display-settings) 中的是同一個設定，可以一邊切換關鍵字一邊開關。

[![分析器面板](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## 宿主 .shader 與 Pass

`.hlsl` 標頭檔本身並不知道有哪些關鍵字：宣告它們的是 include 它的著色器 Pass。

- **宿主 .shader**：使用這個標頭檔的著色器。初始為索引分析這個標頭檔時使用的著色器。例如 `LitForwardPass.hlsl` 對應 `Lit.shader`。
- **Pass**：列出該著色器中 include 這個檔案的 Pass，顯示名稱和 LightMode 標籤。**自動** 是索引使用的 Pass：優先 Forward Pass，否則選檔案最少的 Pass（`自動：ForwardLit (UniversalForward)`）。選擇其他 Pass，就會改在那個 Pass 中分析這個檔案。
- 下方的藍色框概括了這個檔案目前所處的分析情境。
- `.shader` 檔案有自己的 Pass，因此不需要宿主。
- 沒有任何著色器 Pass include 的標頭檔以及工作區檔案會單獨分析，沒有宿主。

## 渲染環境

**巨集連接** 框中 **預設 · 渲染環境** 分頁下方的 **渲染環境**，以 Unity 中 URP Asset Inspector的方式選擇設定。IDE 用這些設定開啟的 URP 關鍵字和平台 define 進行分析。

- **平台**：建置目標的圖形 API（D3D11、Vulkan Android、Metal iOS……）。不同平台會改變 Unity 加入的 define（`SHADER_API_*`、`UNITY_NO_DXT5nm` 等）。無法直接量測的平台會標示為 **推斷**。
- **環境預設**：URP 範本中的 **PC Forward+**（PC_RPAsset），只換了渲染路徑的同一資源 **PC Forward**、**PC Deferred**、**PC Deferred+**，**Mobile Forward**（Mobile_RPAsset），以及關閉所有 URP 關鍵字的 **關閉**。修改下面任一個值都會變成 **自訂**。場景假設、平台和 Player · Graphics 設定維持不變。
- **Rendering / Lighting / Shadows / Renderer Features / Other**：URP Asset 和渲染器的設定，包括渲染路徑（Forward、Forward+、Deferred、Deferred+）、附加光源、陰影串聯、SSAO、貼花等。
- **Player · Graphics**：不是關鍵字的引擎設定，例如色彩空間和法線貼圖編碼。
- **場景假設**：單憑設定無法決定的內容：主光源是否投射陰影、光源是否帶 cookie、混合光照的光照模式、霧等。

下方的摘要列出這個環境在 Forward Pass 中開啟的關鍵字。把滑鼠移到關鍵字上，可以看到是哪些設定開啟了它。GBuffer、DepthNormals 等其他 Pass 會用適合它們的關鍵字分析（例如 Deferred 只在 GBuffer Pass 中開啟 `_RENDER_PASS_ENABLED`）。

在 **個別巨集** 分頁中開啟或關閉由環境決定的關鍵字，它就會作為 **覆寫** 保留下來；摘要會列出被覆寫的關鍵字。**清除覆寫** 會回到環境的值。渲染環境儲存在這個瀏覽器中，也包含在巨集設定匯出中。

## 材質與著色器預設

同一分頁上方的 **材質與著色器** 預設選擇材質和物件開啟的關鍵字。它不會改動渲染環境，因此任何預設都可以和任何環境預設搭配。

| 預設 | Pass | 開啟的內容 |
|---|---|---|
| 無 | — | 不開啟任何材質關鍵字 |
| Lit | Lit ForwardLit | GPU 實例化，法線、金屬度、遮蔽和自發光貼圖 |
| ComplexLit | ComplexLit ForwardLit | Lit 加清漆（`_CLEARCOAT`） |
| Terrain Lit | TerrainLit ForwardLit | 光照貼圖、法線與遮罩貼圖、高度混合、逐像素地形法線 |
| Lit + Lightmaps | Lit ForwardLit | 使用光照貼圖的物件上的 Lit（`LIGHTMAP_ON`、方向性光照貼圖）。Shadowmask 在場景假設的 **混合光源的光照模式** 中選擇 |
| Lit + DOTS Instancing | Lit ForwardLit | 用 DOTS 實例化（Entities Graphics）取代 GPU 實例化 |
| Lit + Motion Vectors | Lit MotionVectors | GPU 實例化、LOD 交叉淡化、預先計算的速度 |
| Lit + XR Single Pass | Lit ForwardLit | Lit 加 XR Single Pass Instanced（`STEREO_INSTANCING_ON`） |
| Unlit | Unlit Unlit | GPU 實例化 |
| SimpleLit | SimpleLit ForwardLit | GPU 實例化，法線、高光和自發光貼圖 |
| BakedLit | BakedLit BakedLit | GPU 實例化，法線貼圖，光照貼圖（`LIGHTMAP_ON`、方向性光照貼圖） |
| Particles Unlit | ParticlesUnlit ForwardLit | 透明表面，軟粒子 |
| Particles Lit | ParticlesLit ForwardLit | 透明表面，法線貼圖，軟粒子 |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU 實例化，最高風品質，法線貼圖，色調變化 |

其他配置由環境預設加設定組成：Deferred 和 Deferred+ 是環境預設，貼花在 **Renderer Features**，反射探針旋轉在 **Other**，Adaptive Probe Volumes 在 **Lighting**，帶 cookie 的光源是場景假設。

選擇預設後再修改關鍵字，預設名稱會變成 **自訂**。**巨集連接** 框頂端的 **匯出巨集設定** 和 **匯入巨集設定** 把目前的關鍵字組合與渲染環境（平台、設定、場景假設、覆寫）存成檔案並重新讀取。匯入不含環境的舊檔案時會保留目前的環境，與之不同的關鍵字會成為覆寫。

## 個別關鍵字

[![個別巨集清單](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

**個別巨集** 分頁逐一開啟或關閉關鍵字。按一下一列即可切換；滑鼠懸停可以看到說明。頂端的搜尋框在捲動清單時保持不動。

- 按一下區段標題可以摺疊或展開，旁邊的數字是區段中的項目數。最初只展開 **目前著色器內容**，搜尋時會展開有相符項目的區段。
- **目前著色器內容** 依 `#pragma` 行（關鍵字群組）列出關鍵字。只有一個關鍵字的群組（`multi_compile _ _FOG`）是開關；有多個關鍵字的群組是單選清單（**關閉** 或 **無** 會關閉整個群組）。滑鼠移到群組上可以看到它宣告在哪裡。由渲染環境開啟的關鍵字下方會顯示 **由以下設定開啟**（開啟它的設定、場景假設或平台）。

| 區段 | 內容 |
|---|---|
| 目前著色器內容 | 分析這個檔案的 Pass 用 `#pragma` 宣告的所有關鍵字。同時出現在下面區段中的關鍵字會註明所屬區段 |
| URP Asset / Renderer | 主光源與附加光源、陰影與軟陰影、光照層與 Cookie、渲染路徑（叢集光照迴圈、原生渲染 Pass、G-buffer 法線）、渲染層、LOD 交叉淡化、Alpha 輸出 |
| GI / 探針 | 探針體積、SH 求值、反射探針的混合/盒體投影/圖集、光照貼圖雙三次取樣、Shadowmask 與 Subtractive 混合 |
| Renderer Feature | Renderer Feature 開啟的關鍵字：螢幕空間環境光遮蔽與輻照度、螢幕空間陰影、DBuffer 貼花、螢幕空間反射 |
| 物件 / 引擎狀態 | 引擎在每次繪製時設定的關鍵字：物件上的光照貼圖、實例化、霧模式、XR 立體、精確光源陰影 Pass、偵錯檢視 |
| 材質 | 材質 Inspector 設定的關鍵字（Lit、SimpleLit、ComplexLit、Terrain、Particles），例如 `_NORMALMAP`、`_EMISSION` |
| Shader Graph | Shader Graph 寫入其產生之著色器的 define：`SHADERGRAPH_PREVIEW`（圖形編輯器的所有預覽）和 `SHADERGRAPH_PREVIEW_MAIN`（主預覽）。開啟後可依預覽的編譯方式閱讀 Custom Function 檔案。與 Unity 設定一樣，即使沒有宣告也會被定義 |
| Unity Player 設定 | 不是關鍵字，而是 Unity 依 Player 設定定義的 define（色彩空間、光照貼圖與法線貼圖編碼、著色器精度、虛擬紋理、Vulkan pre-transform）。開啟後即使沒有宣告也會被定義為 1 |
| 後處理 | 後處理、最終 blit、HDR 輸出、超解析度與鏡頭光暈 Pass 的關鍵字 |
| 2D / 自然 / 工具 | 2D 光源與精靈、SpeedTree、延遲光照、SSAO、螢幕空間反射、複製與 blit Pass 的關鍵字 |
| 已儲存的自訂 | 清單中沒有、由你自己加入的名稱（**加入巨集**）。儲存在這個瀏覽器中 |

> 一個群組（`multi_compile _ A B C`）中同一時間只會有一個關鍵字開啟。目前著色器內容清單遵守這條規則。如果在下面的區段中開啟同一群組的多個關鍵字，得到的是 Unity 永遠不會編譯的組合。

## 還原

- 分析器中的 **重設橋接**：把目前檔案的宿主和 Pass 還原為自動。
- 只把被覆寫的關鍵字還原為環境的值：**預設 · 渲染環境** 分頁中 **渲染環境** 下方的 **清除覆寫**。
- 把關鍵字、預設和渲染環境在內的一切還原到初始狀態：[顯示設定](?doc=display-settings) 中的 **全部重設**。

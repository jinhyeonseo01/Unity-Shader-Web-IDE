---
title: 工作區
summary: 在瀏覽器中的虛擬 Assets 資料夾裡撰寫和修改著色器
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

**工作區** 在瀏覽器中提供一個虛擬的 `Assets/` 資料夾，用來撰寫著色器。include 套件裡的著色器後，跳至定義、滑鼠懸停、自動完成和關鍵字分析都和在 Shaders 頁面中一樣可用。不會碰到任何真實的 Unity 專案。

[![在工作區中編輯著色器](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## 開始使用

1. 從頂端選單開啟 **工作區**。
2. 用檔案面板標題列中的 **新增檔案**、**新增資料夾** 按鈕，或在資料夾上按右鍵。在樹狀清單中輸入名稱後按 `Enter`，按 `Esc` 取消。
3. 工具列模式為 **編輯** 時可以直接修改檔案。**檢視** 則為唯讀。
4. 修改會在輸入時儲存到瀏覽器。`Ctrl(Cmd)+S` 會立即儲存目前狀態。

## 多個工作區

點選 `Assets` 列右側的工作區名稱會開啟工作區選單：選擇一個工作區即可切換（目前開啟的有勾選），也可以在這裡建立、重新命名和刪除工作區。至少會保留一個工作區。

## 檔案範本

| 範本 | 起始內容 |
|---|---|
| `.shader`（URP Unlit） | `.shader` 的預設範本。依 URP Unlit.shader 結構撰寫的無光照著色器（材質貼圖、顏色、Alpha 裁切、霧、DepthOnly 與 DepthNormalsOnly Pass） |
| `.shader`（URP Simple Lit，Blinn-Phong） | 接收陰影、附加光源和探針 GI 的光照著色器，附 ShadowCaster、DepthOnly、DepthNormalsOnly 和 Meta Pass |
| `.shader`（uGUI Image / Canvas UI） | 處理 Mask 模板、`UNITY_UI_CLIP_RECT` 和 `UNITY_UI_ALPHACLIP` 的 UI 著色器 |
| `.shader`（URP 全螢幕 Blit / PostFX） | 使用 Core `Blit.hlsl`（`Vert`、`_BlitTexture`）的全螢幕效果 |
| `.shader`（URP Particles Unlit） | 在檔案內直接寫出頂點顏色、混合模式、霧與軟粒子的粒子著色器 |
| `.urtshader`（Unified RT 包裝器） | Unified Ray Tracing 進入點，以及旁邊的一個 `.hlsl` include |
| `.hlsl`（URP 輔助 include） | 使用 `Core.hlsl` 和 `Lighting.hlsl` 的主光源輔助函式 |
| `.hlsl`（Shader Graph Custom Function） | Shader Graph File 模式的自訂函式（`_float` 與 `_half`） |
| `.hlsli` / `.cginc` | 附 include guard 的共用輔助檔案 |
| `.compute`（RWTexture kernel） | `CSMain` kernel 範例 |
| `.txt` | 空檔案 |

可以儲存 `.shader`、`.urtshader`、`.hlsl`、`.hlsli`、`.cginc`、`.compute` 和 `.txt` 檔案，名稱中沒有這些副檔名時會加上 `.hlsl`。**新增檔案** 使用你輸入的副檔名的預設範本。右鍵選單中的 **從範本新增** 可以從上面任一範本開始，範本的檔案名稱會被選取，方便直接修改。

## 操作檔案樹

焦點在檔案面板中時：

- `F2` 就地重新命名（選取副檔名之前的部分），`Delete` 或 `Backspace` 刪除（會先確認）。
- `Ctrl(Cmd)+C` / `X` / `V` 複製、剪下、貼上；`Ctrl(Cmd)+D` 建立複本。
- `Ctrl(Cmd)+Shift+C` 複製相對路徑（`Assets/...`）。
- 拖放即可移動。右鍵選單中有新增檔案、從範本新增、新增資料夾、剪下、複製、貼上、建立複本、複製相對路徑、重新命名、刪除、全部摺疊和全部展開。
- 用 `Ctrl(Cmd)` 和 `Shift` 可以選取多個項目。快速鍵和選單命令作用於最後選取的項目。

`Assets` 根目錄不能重新命名或刪除。

## 修改套件檔案 — 複製到工作區

Shaders 頁面中的檔案是唯讀的。在分頁或清單中的檔案上按右鍵 → **複製到工作區**，會把它複製到 `Assets/Localized/...` 下並切換到工作區。例如 `<URP>/Shaders/Lit.shader` 會變成 `Assets/Localized/URP/Shaders/Lit.shader`。原檔案保持不變，你在複本上做實驗。

## include 路徑

- 套件檔案用和 Unity 中相同的路徑 include：`#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`。
- 工作區檔案之間使用相對路徑（`#include "ToonLighting.hlsl"`、`"../Common.hlsl"`）或 `Assets/...` 路徑。檔案樹中的 **複製相對路徑** 可以取得準確的路徑。

## 匯出與載入 ZIP

- **匯出 ZIP**（檔案總管的 **⋯** 選單）：把整個工作區下載為 ZIP。ZIP 中的路徑不含 `Assets/`。
- **載入 ZIP**（檔案總管的 **⋯** 選單）：選擇一個 ZIP，再選擇要匯入的檔案類型。相同路徑的檔案會被覆寫。

## 用連結或內嵌分享

在工作區中，**複製連結** 和 **複製內嵌程式碼** 會把工作區檔案壓縮進網址，開啟的人會得到相同的檔案。內嵌預設是唯讀的；在網址中加上 `embedMode=editable` 可以讓工作區內嵌變為可編輯。工作區很大時網址會很長，聊天應用程式可能會截斷，這時請改為傳送 ZIP。

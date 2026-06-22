---
title: 虚拟工作区指南
summary: Assets 根目录编辑、Localize、ZIP/分享链接
section: workspace
order: 10
---

# Workspaces（虚拟 Assets）使用指南

Workspaces 会在浏览器中创建一个虚拟 `Assets/` 项目树，方便你安全地做着色器实验。  
你可以反复迭代 include、定义跳转与诊断，而不需要修改真实的 Unity 项目文件。

## 保存到哪里？

- 工作区的文件夹/文件/内容会写入浏览器存储（LocalStorage）。
- 已打开标签、光标位置等 UI 状态会以会话快照保存（SessionStorage）。
- 清理站点数据会清空两者；重要状态请使用 `Export ZIP`、`复制链接(Copy Link)` 或 `复制嵌入(Copy Embed)` 备份。

## 快速开始

1. 从顶部导航进入 **Workspaces**。
2. 用 Files 面板的 `New Folder` / `New File` 创建内容。
3. 确认模式是 `Edit` 后再修改内容。
4. 需要保存或分享时用 ZIP 导出、复制链接或复制嵌入。

## 支持的文件扩展名

Workspaces 只会保存/导入以下扩展名：

- `.hlsl`, `.hlsli`, `.cginc`
- `.shader`, `.urtshader`
- `.compute`
- `.txt`

## 新建文件模板（自动插入）

新建文件时会先选择模板，再由模板决定扩展名和初始内容。

- `.shader`
  - `.shader（URP forward starter）`
  - 提供 Unity 6.5 / URP 17.5 的 forward-only 基础 pass 集：
    - `UniversalForwardOnly`, `ShadowCaster`, `DepthOnly`, `DepthNormalsOnly`, `Meta`
  - 同时使用 `_CLUSTER_LIGHT_LOOP` 和内置 helper pass，尽量避免常见的 URP pass 合同缺失问题。
  - `UniversalGBuffer`、`MotionVectors`、`XRMotionVectors`、`Universal2D` 保持为按需追加的后续 pass，而不是强行塞进默认 starter。
  - `.shader（uGUI Image / Canvas UI）`
  - 以适配 `Image` / `CanvasRenderer` 的 UI 专用 ShaderLab 结构开始。
  - 包含：
    - 供 `Mask` 使用的 stencil 属性
    - 供 `RectMask2D` 使用的 `UNITY_UI_CLIP_RECT`
    - `UNITY_UI_ALPHACLIP`
    - `ZTest [unity_GUIZTestMode]`
  - `.shader（URP Fullscreen Blit / PostFX）`
  - 以 URP 全屏效果用的 blit shader 开始。
  - 使用 `_BlitTexture`、`_BlitScaleBias` 与全屏三角形路径，可直接接到 `Full Screen Pass Renderer Feature` 或 `AddBlitPass` 工作流。
  - `.shader（URP Particles Unlit）`
  - 按包内 `ParticlesUnlit.shader` 的结构开始：
    - 粒子 blend/state 属性
    - `ParticlesUnlitInput.hlsl`
    - `ParticlesUnlitForwardPass.hlsl`
    - depth / depth-normals pass
- `.urtshader`
  - 以 Unity 6.5 / URP 17.5 的 Unified RT wrapper 形态开始：
    - `#pragma only_renderers`
    - `UNIFIED_RT_GROUP_SIZE_*`
    - `UNIFIED_RT_RAYGEN_FUNC`
    - 同目录 `.hlsl` include
- `.hlsl (URP helper include)`
  - 从 `Core.hlsl` + `Lighting.hlsl` 与 Unity 6.5 / URP 17.5 主光 helper 开始。
- `.hlsl (Shader Graph Custom Function)`
  - 以 Unity 6.5 Shader Graph File 模式 custom function 模板开始。
  - 包含：
    - `SHADERGRAPH_PREVIEW`
    - `{Name}_float`
    - `{Name}_half`
  - 文件开头注释会说明 Shader Graph 节点 `Name` 与函数基名应如何保持一致。
- `.hlsli`
  - 适合复用 surface struct 和小型光照 helper 的 include-guard 共享模板。
- `.cginc`
  - 提供带 include guard 的 legacy 友好型 `fixed` / `fixed3` helper 骨架。
- `.compute`
  - 一个小而实用的 `CSMain` RWTexture kernel 示例。
- `.txt`
  - 默认为空。

## Files 树操作（鼠标/键盘）

在 Files 面板选中一个文件/文件夹后：

- `F2`：重命名
- `Delete` / `Backspace`：删除（会弹确认）
- `Ctrl/Cmd+C`：复制
- `Ctrl/Cmd+X`：剪切
- `Ctrl/Cmd+V`：粘贴
- `Ctrl/Cmd+D`：复制一份
- `Ctrl/Cmd+Shift+C`：复制相对路径（Workspaces 中会复制 `Assets/...`）

鼠标也支持：

- 拖放移动文件/文件夹
- 右键打开上下文菜单

注意：

- 根目录 `Assets` 不能重命名/删除。
- 支持 `Ctrl/Cmd`（切换）/`Shift`（范围）多选，选择数量会显示在 Files 面板徽标上。
  - 右键/快捷键动作会作用于当前主选（anchor）项。

## 编辑内置文件：Localize To Workspace

Shader Viewer 的内置文件是只读。要编辑它们：

1. 在 Code 页右键文件标签（或 Files 列表中的文件）。
2. 选择 `Localize To Workspace`。
3. 文件会复制到 `Assets/Localized/...`，并跳转到 Workspaces。

示例：

- `<URP>/Shaders/Lit.shader` → `Assets/Localized/URP/Shaders/Lit.shader`

提示：

- Localize 是安全机制：保留原始只读文件，在副本上实验修改。

## include：避免路径写错

在 Workspaces 中，最稳妥的方式是使用 Files 树中显示的真实路径。

- 在 Workspaces 右键文件 → `复制相对路径`
  - 会复制 `Assets/Shaders/MyCommon.hlsl`。
  - 直接粘贴为 `#include "Assets/Shaders/MyCommon.hlsl"` 可减少拼写/大小写错误。
- 支持工作区文件之间的相对 include。
  - 例如：从 `Assets/Shaders/A/Foo.hlsl` include `Assets/Shaders/Common.hlsl`：  
    `#include "../Common.hlsl"`。

保持 include 风格一致通常能提高补全/定义跳转的稳定性。

## ZIP 导出（Export ZIP）

用于归档或迁移工作区。

- 按钮：`Export ZIP`（或顶部 `导出(Export)`）
- 快捷键：`Ctrl/Cmd+Shift+S`（在 Workspaces 页面）

行为：

- 下载工作区所有文件的 ZIP。
- ZIP 内部路径会去掉 `Assets/` 前缀。
  - `Assets/Shaders/Foo.hlsl` → `Shaders/Foo.hlsl`

文件名：

- `<viewer-version>-workspace-YYYY-MM-DD-HH-MM-SS.zip`

## ZIP 导入（Load ZIP）

1. 点击 `Load ZIP` 并选择 ZIP 文件。
2. 会弹出提示让你选择要导入的扩展名。
   - 输入 `all` 或 `hlsl,hlsli` 这类逗号列表。
3. 只会创建/更新所选扩展名的文件。

重要：

- 只导入支持的扩展名。
- 同路径文件会被覆盖。
- ZIP 条目会自动归一化到 `Assets/` 下（也兼容旧的 `workspace/` 根）。

## 复制链接（Copy Link）/ 复制嵌入（Copy Embed）：共享可复现状态

`复制链接(Copy Link)` 会复制一个可复现当前视图的 URL。

- `复制嵌入(Copy Embed)` 会复制一个只渲染代码区域的 `<iframe>` 片段。
- 在 Workspaces 页面，`复制链接` 和 `复制嵌入` 都可能包含压缩后的工作区快照。
- 复制出的嵌入默认使用 `embed=code&embedMode=readonly`。
- 如果编辑器里有非空选区，`复制嵌入(Copy Embed)` 还会带上 `startLine` / `endLine`，只显示那一段选中的行范围。
- iframe 高度会按该选区或当前文件的行数来计算；如果内容过长，就在上限处停止增长，改为 iframe 内部滚动。
- `embedMode=editable` 只在 `/ide/workspaces/` 上有意义；即使手动添加到 `/ide/` 也仍然是只读。
- 工作区很大时 URL 或 iframe 片段可能被聊天软件/浏览器截断。
  - 这时 ZIP 导出/导入更可靠。

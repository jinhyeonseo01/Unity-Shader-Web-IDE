---
title: 工作区
summary: 在浏览器中的虚拟 Assets 文件夹里编写和修改着色器
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

**工作区** 在浏览器中提供一个虚拟的 `Assets/` 文件夹，用来编写着色器。include 包里的着色器后，跳转到定义、悬停、补全和关键字分析都和在 Shaders 页面中一样可用。不会碰到任何真实的 Unity 项目。

[![在工作区中编辑着色器](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## 开始使用

1. 从顶部菜单打开 **工作区**。
2. 用 Files 面板标题栏中的 **新建文件**、**新建文件夹** 按钮，或右键点击文件夹。在树中输入名称后按 `Enter`，按 `Esc` 取消。
3. 工具栏模式为 **编辑** 时可以直接修改文件。**查看** 则为只读。
4. 修改会在输入时保存到浏览器。`Ctrl(Cmd)+S` 会立即保存当前状态。

## 多个工作区

点击 `Assets` 行右侧的工作区名称会打开工作区菜单：选择一个工作区即可切换（当前打开的带勾），也可以在这里创建、重命名和删除工作区。至少会保留一个工作区。

## 文件模板

| 模板 | 起始内容 |
|---|---|
| `.shader`（URP Unlit） | `.shader` 的默认模板。按 URP Unlit.shader 结构编写的无光照着色器（纹理、颜色、Alpha 裁剪、雾效、DepthOnly 与 DepthNormalsOnly Pass） |
| `.shader`（URP Simple Lit，Blinn-Phong） | 接收阴影、附加光源和探针 GI 的光照着色器，带 ShadowCaster、DepthOnly、DepthNormalsOnly 和 Meta Pass |
| `.shader`（uGUI Image / Canvas UI） | 处理 Mask 模板、`UNITY_UI_CLIP_RECT` 和 `UNITY_UI_ALPHACLIP` 的 UI 着色器 |
| `.shader`（URP Fullscreen Blit / PostFX） | 使用 Core `Blit.hlsl`（`Vert`、`_BlitTexture`）的全屏效果 |
| `.shader`（URP Particles Unlit） | 在文件内直接写出顶点颜色、混合模式、雾效与软粒子的粒子着色器 |
| `.urtshader`（Unified RT wrapper） | Unified Ray Tracing 入口，以及旁边的一个 `.hlsl` include |
| `.hlsl`（URP helper include） | 使用 `Core.hlsl` 和 `Lighting.hlsl` 的主光源辅助函数 |
| `.hlsl`（Shader Graph Custom Function） | Shader Graph File 模式的自定义函数（`_float` 与 `_half`） |
| `.hlsli` / `.cginc` | 带 include guard 的共享辅助文件 |
| `.compute`（RWTexture kernel） | `CSMain` kernel 示例 |
| `.txt` | 空文件 |

可以保存 `.shader`、`.urtshader`、`.hlsl`、`.hlsli`、`.cginc`、`.compute` 和 `.txt` 文件，名称中没有这些扩展名时会加上 `.hlsl`。**新建文件** 使用你输入的扩展名的默认模板。右键菜单中的 **从模板新建** 可以从上面任一模板开始，模板的文件名会被选中，方便直接修改。

## 操作文件树

焦点在 Files 面板中时：

- `F2` 就地重命名（选中扩展名之前的部分），`Delete` 或 `Backspace` 删除（会先确认）。
- `Ctrl(Cmd)+C` / `X` / `V` 复制、剪切、粘贴；`Ctrl(Cmd)+D` 创建副本。
- `Ctrl(Cmd)+Shift+C` 复制相对路径（`Assets/...`）。
- 拖放即可移动。右键菜单中有新建文件、从模板新建、新建文件夹、剪切、复制、粘贴、创建副本、复制相对路径、重命名、删除、全部折叠和全部展开。
- 用 `Ctrl(Cmd)` 和 `Shift` 可以选择多个条目。快捷键和菜单命令作用于最后选中的条目。

`Assets` 根目录不能重命名或删除。

## 修改包文件 — Localize To Workspace

Shaders 页面中的文件是只读的。在标签页或列表中的文件上右键 → **Localize To Workspace**，会把它复制到 `Assets/Localized/...` 下并切换到工作区。例如 `<URP>/Shaders/Lit.shader` 会变成 `Assets/Localized/URP/Shaders/Lit.shader`。原文件保持不变，你在副本上做实验。

## include 路径

- 包文件用和 Unity 中相同的路径 include：`#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`。
- 工作区文件之间使用相对路径（`#include "ToonLighting.hlsl"`、`"../Common.hlsl"`）或 `Assets/...` 路径。文件树中的 **Copy Relative Path** 可以拿到准确的路径。

## 导出与载入 ZIP

- **导出 ZIP**（资源管理器的 **⋯** 菜单）：把整个工作区下载为 ZIP。ZIP 中的路径不含 `Assets/`。
- **加载 ZIP**（资源管理器的 **⋯** 菜单）：选择一个 ZIP，再选择要导入的文件类型。相同路径的文件会被覆盖。

## 用链接或嵌入分享

在工作区中，**复制链接** 和 **复制嵌入** 会把工作区文件压缩进地址，打开的人会得到相同的文件。嵌入默认是只读的；在地址中加上 `embedMode=editable` 可以让工作区嵌入变为可编辑。工作区很大时地址会很长，聊天应用可能会截断，这时请改为发送 ZIP。

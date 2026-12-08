---
title: 查找文件
summary: Files 面板的搜索与筛选、文件标签页，以及每个文件的独立页面
section: reading
order: 10
updated: 2026-12-02
---

## Files 面板

左侧的 Files 面板是按包分组的树：依次为 **URP**、**URP Config**、**Core** 和 **Built-in**（旧版 `.cginc`）。文件夹旁的数字是其中的文件数。点击文件即可在编辑器标签页中打开。

## 搜索与筛选

[![文件搜索与筛选](/images/ide-help/files-filter.webp)](/images/ide-help/files-filter.webp)

- 在搜索框中输入文件名或路径的一部分，树就会变成结果列表。搜索不区分大小写，匹配的部分会高亮。
- 搜索框右侧的筛选按钮可以按 **包** 和 **文件类型**（`.shader`、`.hlsl`、`.cginc`、`.compute`）缩小范围。按钮上会显示启用了几个筛选。
- 在编辑器中任何位置按 `/` 或 `Ctrl(Cmd)+P` 都能跳到搜索框。

## 标签页与右键菜单

- 拖动标签页可以调整顺序。`Ctrl(Cmd)+W` 关闭当前标签页。
- 在标签页或列表中的文件上右键，可以使用：
  - **在 Graph 中查看**：打开以此文件为根的 Graph 页面。
  - **Copy Relative Path**：复制文件标签，例如 `<URP>/ShaderLibrary/Lighting.hlsl`。
  - **Export File**：下载该文件。
  - **Localize To Workspace**：把只读的包文件复制到工作区，以便修改。见 [工作区](?doc=workspaces)。
  - **关闭当前标签页**、**关闭所有标签页**。

## 文件标签页

顶部菜单右端的 **文件** 页面按文件夹列出所有源文件。不打开 IDE 也能快速浏览整个列表。

## 每个文件的独立页面

每个包文件都有自己的地址。例如 `Lighting.hlsl` 是 `/urp/ShaderLibrary/Lighting.hlsl/`。打开它时 IDE 会直接打开这个文件，展开底部的 **Full source** 条可以以纯文本查看完整源码。搜索引擎通过这些地址找到源码。

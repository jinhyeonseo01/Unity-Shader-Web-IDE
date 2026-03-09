---
title: 核心快捷键
summary: 高频快捷键与 Workspaces 编辑操作
section: overview
order: 20
---

# 核心快捷键与右键菜单

本 IDE 基于 Monaco，因此尽量沿用 VS Code 风格快捷键。  
`Ctrl(Cmd)` 表示 Windows/Linux 用 `Ctrl`，macOS 用 `Cmd`。

## 最常用

- 定义/引用：`F12`、`Shift+F12`、`Alt+F12`（Peek）
- 补全：`Ctrl(Cmd)+Space`
- 搜索/跳转：`Ctrl(Cmd)+F`、`Ctrl(Cmd)+G`、`Alt+Left/Right`
- 标签：`Ctrl(Cmd)+W`
- 保存/导出：`Ctrl(Cmd)+S`（会话快照）、`Ctrl(Cmd)+Shift+S`（导出）

## 定义与引用（代码编辑器）

- `F12`：跳转定义
- `Shift+F12`：查找引用
- `Alt+F12`：Peek Definition（内联预览）
- `Ctrl(Cmd)+Click`：鼠标跳转定义
- `Ctrl(Cmd)+Enter`：跳转定义替代键（浏览器拦截 `F12` 时很有用）
- `Alt+Left` / `Alt+Right`：导航历史后退/前进

## 搜索与编辑（代码编辑器）

- `Ctrl(Cmd)+F`：查找
- `Ctrl(Cmd)+H`：替换（仅 Workspaces 的 Edit 模式）
- `Ctrl(Cmd)+/`：切换行注释（仅 Edit 模式）
- `Alt+Up / Alt+Down`：移动行（仅 Edit 模式）
- `Alt+Shift+Up / Alt+Shift+Down`：复制行（仅 Edit 模式）
- `Ctrl(Cmd)+Shift+K`：删除行（仅 Edit 模式）
- `Ctrl(Cmd)+Z`：撤销（仅 Edit 模式）
- `Ctrl(Cmd)+Shift+Z` 或 `Ctrl(Cmd)+Y`：重做（仅 Edit 模式）

只读上下文（内置 Shader Viewer 文件）会忽略编辑类快捷键。

## Files 面板（Workspaces 树）快捷键

以下快捷键在 Workspaces 页面、且 Files 面板有焦点时生效：

- `F2`：重命名
- `Delete` / `Backspace`：删除（会弹确认）
- `Ctrl(Cmd)+C`：复制
- `Ctrl(Cmd)+X`：剪切
- `Ctrl(Cmd)+V`：粘贴
- `Ctrl(Cmd)+D`：复制一份
- `Ctrl(Cmd)+Shift+C`：复制相对路径（Workspaces 中复制 `Assets/...`）

提示：

- 也支持拖放移动文件/文件夹。
- 支持多选，但快捷键动作会作用于当前主选（anchor）项。

## 导出与分享

- `Ctrl(Cmd)+Shift+S`：按当前页面导出
  - Workspaces：ZIP
  - Code：当前文件
  - Documents：当前文档（.md）
- 右上角 `复制链接(Copy Link)`：复制可复现当前视图的 URL
  - Workspaces 链接可能包含压缩后的工作区快照。

## 缩放

- `Ctrl(Cmd)++`：放大
- `Ctrl(Cmd)+-`：缩小
- `Ctrl(Cmd)+0`：重置缩放
- `Ctrl(Cmd)+鼠标滚轮`：在编辑器上方调整缩放

## 右键菜单

### 代码编辑器（定义/引用）

- 在代码中右键可使用跳转定义/查找引用等操作。
- 执行前会先把光标同步到点击的 token，避免“光标在别处导致跳转错位”。

### 文件标签 / 文件列表（文件动作）

右键文件标签或 Files 列表项可使用：

- `复制相对路径`
- `导出文件`
- `Localize To Workspace`（把只读内置文件复制到 Workspaces）

### Workspaces 树（文件/文件夹动作）

- 右键可创建/复制/重命名/删除、复制路径、剪切/粘贴、全部折叠/展开等。

## 说明

- 浏览器/操作系统全局快捷键可能覆盖 IDE 快捷键（尤其 `F12`）。可改用 `Ctrl/Cmd+Enter` 或右键菜单。

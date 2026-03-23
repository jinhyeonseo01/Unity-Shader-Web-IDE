---
title: IDE 概览
summary: 覆盖 Shader Viewer/Workspaces/Index/Graph 的完整使用流程
section: overview
order: 10
---

# IDE 概览

这个 IDE 用于在浏览器中浏览 Unity 6 URP/Core 着色器源码，并通过 Workspaces 立即进行编辑实验。

- **Shader Viewer**：只读参考浏览 + 定义/引用导航
- **Workspaces**：浏览器内的虚拟 `Assets/` 树，用于创建/编辑文件
- **Index**：全项目符号搜索（快速跳到定义）
- **Graph**：可视化 `#include` 关系，理解依赖链
- **Documents**：本使用手册

## 3 分钟上手

1. 打开 `/zh/ide`，在 **快速开始(Quick Start)** 标签中点一个文件。
2. 将光标放在标识符（函数/结构体/宏）上，使用 `F12`（跳转定义）/ `Shift+F12`（查找引用）。
3. 需要修改时进入 **Workspaces**：创建新文件，或对只读文件执行 `Localize To Workspace`。
4. 用 **Index** 搜索符号并跳转到位置。
5. 用 **Graph** 查看 include 链（从左侧 Files 选择根文件）。
6. 需要可复现 URL 时用右上角 `复制链接(Copy Link)`，需要能直接贴到别站的 iframe 时用 `复制嵌入(Copy Embed)`。
7. 用 `导出(Export)` 下载当前文件（或工作区 ZIP）。

## 各页面用途

### Shader Viewer（代码）

- 浏览内置文件（只读）。
- 优化用于阅读与导航（定义/引用/悬停/签名）。
- 要编辑内置文件，请先复制到 Workspaces。

### Workspaces（虚拟 Assets）

- 以 `Assets/` 为根的浏览器虚拟文件系统。
- 支持创建/移动/复制文件与文件夹、ZIP 导入导出、可复现的分享链接。
- 只有在 `Edit` 模式下才可编辑。

### Index（符号搜索）

- 搜索项目符号（函数/类型/宏/值）。
- 主要用途是快速跳转到定义位置。

### Graph（include 图）

- 可视化 `#include` 关系。
- 可切换 upstream/downstream，并用 depth 控制展开范围。

### Documents

- 内置说明书与 FAQ。
- 可用搜索框快速查找文档。

## 复制链接 vs 复制嵌入 vs 导出(Export) vs 复制相对路径

- `复制链接(Copy Link)`
  - 复制可复现当前视图的 URL。
  - 在 Workspaces 页面，链接可包含压缩后的工作区快照（工作区越大 URL 越长）。
- `复制嵌入(Copy Embed)`
  - 复制一个可直接粘贴的 `<iframe>` 片段，只渲染 IDE 的代码区域。
  - 复制出的嵌入默认始终带有 `embed=code&embedMode=readonly`。
  - 如果编辑器里有非空选区，还会带上 `startLine` / `endLine`，只渲染那一段选中的行范围。
  - iframe 高度会按复制时可见的行数估算；如果内容太长，就在上限处停止增长，改为在 iframe 内部滚动。
  - 在 Workspaces 页面，它会包含与 `复制链接` 相同的压缩工作区快照；工作区过大时更建议使用 `Export ZIP`。
- `导出(Export)`
  - Code 页面：下载当前文件。
  - Workspaces 页面：下载整个工作区 ZIP。
  - Documents 页面：下载当前文档 `.md`。
- `复制相对路径(Copy relative path)`
  - 复制准确的 include 路径。
  - 在 Workspaces 中会复制 `Assets/...`，最适合直接粘贴到 `#include`。

## Index 使用指南（符号页）

1. 打开 **Index**。
2. 输入符号名称的一部分（不区分大小写）。
3. 可选：用 kind 过滤（例如 `function`、`struct`、`macro`）。
4. 点击符号名称/位置/`跳转到位置`，即可进入代码。
5. 若结果被截断（truncated），请缩小搜索词或 kind 范围。

提示：

- 不知道符号在哪个文件时，Index 通常是最快的路径。

## Graph 使用指南（include 图）

Graph 会从选定的根文件展开 include 关系。

### 1) 切换根节点

- 在 Graph 页面，从左侧 Files 点击一个文件即可设为根。
- 也可以在图中把某个节点设为根。
- 用后退/前进按钮浏览根节点历史。

### 2) 搜索根节点

- 点击放大镜打开搜索面板。
- 按文件路径搜索（例如 `Lit.shader`、`ShadowCasterPass.hlsl`）。
- 可用类型过滤（Shader/HLSL/Compute）。

### 3) 控制方向与深度

- 方向：
  - `Downstream`：根 include → 依赖
  - `Upstream`：谁 include 这个根
- 深度（Depth）：
  - 深度越大展开越远。
  - 图非常大时可能会被截断（truncated）。请降低 depth 并选择更窄的根文件。

### 4) 从节点跳到代码

- `在 Shader Viewer 中打开` 会在 Code 页面打开对应文件。
- 常见流程：Graph → 选节点 → 直接跳到代码阅读。

### 5) 图太复杂时

- 使用 `Reset` 重置控制。
- 在 Settings 中调节布局参数（center/repel/link/radial 等）。
- 可临时移除节点以便聚焦（根节点不可移除）。

## 符号加载状态说明

- `Loading symbols...`：后台正在加载符号。
- `Symbol load failed...`：跨文件 IntelliSense 可能受限。
- `Retry`：重新触发加载。

## 保存/恢复规则

- Workspaces 的文件与树状态保存于浏览器存储（多数情况下刷新后仍保留）。
- 已打开标签/活动标签/光标位置以会话快照保存（同一会话可恢复）。
- 深链（`?file=&line=&col=`）与分享载荷优先级更高。

## 语言与路由

- 可通过右上角语言选择器切换语言。
- 切换时会保留当前页面上下文（code/index/graph/docs）。

---
title: 故障排查 FAQ
summary: 符号加载失败、高亮、分享链接问题处理
section: support
order: 10
---

# 故障排查 FAQ

本页按“现象 → 检查 → 处理”整理。

## 1) 出现 `Symbol load failed` 或 `Loading symbols...`

现象：

- 工具栏出现符号加载失败/加载中标识
- 跨文件 IntelliSense（包含 Index/Graph）变弱

处理：

1. 点击工具栏 `Retry`
2. 等待片刻，确认 Index/Graph 是否恢复可用
3. 必要时刷新页面后重试

说明：

- 加载器已内置有限重试与缓存回退，用于应对短暂网络问题。

## 2) Index 搜索结果为空或过少

检查：

- 符号仍在加载（查看加载标识）
- kind 过滤是否过于严格

处理：

1. 等待符号加载完成后再搜索
2. 将 kind 过滤改为 `all`，并简化搜索词
3. 点击 `Retry` 后重试

## 3) Graph 为空或根节点不变化

检查：

- Graph 根节点由左侧 Files 面板“选中的文件”决定
- Graph 状态是否显示 `No graph data`

处理：

1. 先从左侧 Files 面板点击一个文件作为根节点
2. 打开放大镜搜索面板，搜索文件并设置为根
3. 刷新页面后重试

说明：

- 图过大时会被截断（truncated）。降低 depth 并选择更窄的根文件。

## 4) 跳转定义（`F12`）不工作或跳到奇怪位置

检查：

- 光标是否在标识符 token 上（不是注释/字符串）
- 是否处于非激活预处理分支
- 符号加载是否完成（或未失败）

处理：

1. 使用 `Ctrl/Cmd+Enter`（替代键）或右键菜单动作
2. 用 Index 搜索符号并跳转到位置
3. 点击 `Retry` 后重试

提示：

- 某些浏览器会用 `F12` 打开 DevTools，导致 IDE 收不到快捷键。此时 `Ctrl/Cmd+Enter` 最方便。

## 5) Workspaces 无法编辑

检查：

- 模式选择器是否为 `Edit`
- 当前文件是否为 workspace 文件（不是内置只读文件）

处理：

- 内置文件请先执行 `Localize To Workspace` 再编辑。

## 6) 分享链接无法复现预期状态

可能原因：

- URL 被截断或编码被改写（聊天软件常会缩短长链接）
- 浏览器对超长 URL 的策略限制

处理：

1. 重新分享原始完整 URL
2. 载荷过大时改用 ZIP 导入导出

## 7) ZIP 导入/导出与预期不符

检查：

- Workspaces 只导入支持的扩展名（`.hlsl/.hlsli/.cginc/.shader/.urtshader/.compute/.txt`）
- 导入时会提示选择扩展名，确认是否选择了期望的类型

重要：

- 同路径文件会被覆盖。
- 导出 ZIP 会去掉 `Assets/` 前缀（例如 `Assets/Shaders/Foo.hlsl` 在 ZIP 中是 `Shaders/Foo.hlsl`）。
  - 导入时会再归一化到 `Assets/` 下。

## 8) `复制相对路径` 格式不是预期

说明：

- Workspaces 中复制路径会输出 `Assets/...`（推荐用于 include）。
- 内置 Viewer 文件可能复制 `<URP>/...` 这类文件 ID（参考标识）。

处理：

- 需要用于 include 时，请先 Localize（或在 Workspaces 新建）并从 Workspaces 树复制路径。

## 9) Graph/Index 跳转位置不符合预期

检查：

- 目标文件是否存在于当前 manifest
- 当前语言路由是否一致（`/ide` 与 `/zh/ide`）

处理：

1. 在同一路由语言下重试
2. 先从 Files 面板打开目标文件，再执行跳转

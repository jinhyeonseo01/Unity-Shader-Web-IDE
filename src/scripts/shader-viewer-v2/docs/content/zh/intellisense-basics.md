# IntelliSense 基础

本页说明为什么 IntelliSense/高亮会随加载状态与代码上下文而变化。

## 可用能力

- 补全（`Ctrl/Cmd+Space`）
- Hover 与 Signature Help
- 跳转定义（`F12`）与查找引用（`Shift+F12`）
- 诊断（主要在 Workspaces 编辑模式）
- 语义高亮

## 精度爬坡（先后顺序）

1. 词法高亮立即出现。
2. 项目符号在后台加载。
3. 加载完成后刷新 semantic tokens/diagnostics。
4. 跨文件补全/定义精度提升。

## 为什么高亮看起来偏弱

- 符号仍在加载或加载失败
- 预处理上下文很重（`#if`、`#ifdef`、`defined(...)`）
- 光标/Token 位于注释或字符串
- 难解析片段触发 parser degraded mode

## 预处理与宏说明

- 如果宏在当前 project/include 上下文中无法确认，
  语义分类会保持保守。
- 词法高亮与核心导航仍可用。
- 当符号加载不同步时可用重试按钮恢复。

## 符号加载失败时

1. 点击工具栏 `Retry`
2. 等待刷新后复查 Index/Graph
3. 必要时刷新页面后重试

加载器内置有限重试与缓存回退，用于处理瞬时故障。

## 提升 Workspaces 精度的小建议

- include 路径尽量保持一致，并优先使用相对路径。
- 使用正确扩展名（`.hlsl`、`.hlsli`、`.shader`、`.compute`）。
- 大规模重构后可重新打开文件刷新上下文。

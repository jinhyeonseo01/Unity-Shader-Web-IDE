---
title: IntelliSense 基础
summary: 精度提升流程与高亮/预处理注意事项
section: intellisense
order: 10
---

# IntelliSense 基础

本 IDE 的 IntelliSense 由 **当前文件解析** + **项目符号后台加载** + **include 图上下文** 共同驱动。  
刚打开时你可能只看到词法高亮；符号加载完成后，跨文件补全/定义跳转/诊断会更准确。

## 可用能力

- 补全：`Ctrl/Cmd+Space`
- Hover / Signature Help
- 跳转定义：`F12`（替代：`Ctrl/Cmd+Enter`）
- 查找引用：`Shift+F12`
- 诊断（主要在 Workspaces 的 Edit 模式）
- 语义高亮（semantic tokens）

## 精度爬坡（先后顺序）

1. 词法高亮立即出现。
2. 项目符号在后台加载。
3. 加载完成后刷新 semantic tokens/diagnostics。
4. 跨文件补全/定义精度提升。

## 精确模式的行为

- 打开文件始终先完成。即使精确的 include-aware 分析还没结束，编辑器也会先可用。
- 在精确模式下，可以为当前文件在后台预先准备精确预处理快照。
- Hover、补全、签名帮助现在采用 fast-first 的 progressive 流程。
  - 如果 fast 结果先出现，IDE 会在交互附近显示一个小的状态浮层，同时继续进行 precise 追踪。
  - 如果之后拿到了 precise 结果，Monaco 会重新触发该交互，并用更准确的结果替换当前内容。
  - 如果 precise 路线最终不可用，则当前结果保持不变，状态浮层会固定为 `快速模式`。
- `F12` / `Shift+F12` 在 enhanced accuracy mode 开启时仍然优先走 precise 导航；必要时会短暂显示精度弹窗并等待精确快照。
- 如果 enhanced accuracy mode 关闭，hover/completion/signature help/definition/references 都会有意直接走 fast 路线，并且这不算 fallback。
- 可在 Highlight 面板里通过 `后台精确预热` 控制 open/edit 之后是否自动准备。

## 定义/引用跳转更稳定的 3 个条件

通常在以下条件满足时，定义/引用跳转最稳定：

1. 符号加载已完成（或至少相关文件已打开，具备足够上下文）
2. include 字符串与真实文件匹配
3. 光标在真实标识符 token 上（不在注释/字符串/非激活分支）

在 Workspaces 中，使用“复制路径”相关功能是减少 include 拼写错误的最快方式。

## 为什么右键“跳转定义”和 F12 表现一致

虽然 Monaco 自带右键菜单动作，但本 IDE 额外保证：

- 右键菜单执行前，会先把光标同步到点击的 token
- 定义/声明类动作会走与 `F12` 相同的导航路径

所以即使光标原本在别处，也会按你右键的符号来解析。

## `.shader` 注意事项（ShaderLab + 内嵌 HLSL）

`.shader` 混合了 ShaderLab 宿主语法与内嵌 HLSL（`HLSLPROGRAM/ENDHLSL`）。

- HLSL 诊断（未定义符号等）只对内嵌 HLSL 区间生效。
- ShaderLab 宿主行不参与 HLSL 诊断（避免噪声/误报）。

如果诊断看起来“缺失”，先确认光标是否在 HLSL block 内。

## 为什么高亮看起来偏弱

- 符号仍在加载或加载失败
- 预处理上下文很重（`#if`、`#ifdef`、`defined(...)`）
- 光标/Token 位于注释或字符串
- 难解析片段触发 parser degraded mode

词法高亮与核心导航仍可用；语义能力可能会更保守。

## 预处理与宏说明

- 如果宏在当前 project/include 上下文中无法确认，语义分类会保持保守。
- 同一名字在激活/非激活分支中可能表现不同。
- 符号加载不同步时可用 `Retry`，并考虑在 Workspaces 中简化 include/宏上下文。

## 符号加载失败时

1. 点击工具栏 `Retry`
2. 等待刷新后复查 Index/Graph
3. 必要时刷新页面后重试

加载器内置有限重试与缓存回退，用于处理瞬时故障。

## 提升 Workspaces 精度的小建议

- include 路径保持一致。
  - Workspaces 的 `复制相对路径` 会复制 `Assets/...`，最适合用作 include literal。
- 使用正确扩展名（`.hlsl`、`.hlsli`、`.shader`、`.compute`）。
- 大编辑后可用 `Ctrl/Cmd+S` 促使更新/诊断刷新更稳定。
- 浏览器拦截 `F12` 时用 `Ctrl/Cmd+Enter` 或右键菜单替代。

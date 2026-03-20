---
title: IntelliSense Analyzer Host 与 Pass 指南
summary: 说明 Host .shader 与 Pass / Program Scope 如何决定 standalone HLSL 的主分析上下文。
section: intellisense
order: 22
---

# IntelliSense Analyzer: Host .shader 与 Pass / Program

[返回详细设置索引](?doc=intellisense-detailed-settings)

这个页面只讲 **Analyzer** 标签上半部分，也就是决定当前文件按哪个 host `.shader` 与 embedded HLSL 范围来解释的部分。

[![Analyzer 标签中的 host / pass 控制区域](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

Analyzer 上半部分就是把当前文件固定到某个 `Host .shader` 与 `Pass / Program` 上下文的核心区域。

## 为什么需要这组设置？

单独打开一个 `.hlsl` 时，通常会缺少这些信息：

- 它究竟是被哪个 `.shader` include 的
- 它属于哪个 `HLSLPROGRAM`、`Pass`、`LightMode` 上下文
- 它周围有哪些外部 macro 或 pragma 组合是激活的

Analyzer 标签正是通过 **host bridge** 来补齐这些上下文。

## `Host .shader` 是什么意思？

`Host .shader` 用来指定哪个 ShaderLab host 应该拥有当前 `.hlsl` 的分析上下文。

例如选择 `Lit.shader` 之后，IDE 会沿着 include chain 追溯，并推导出：

- 相关 reachable file 集合
- ancestor include chain
- ancestor 文件中 prefix-visible 的声明和 macro
- 选定 pass/program 上下文中的 bridge macro

所以 host 选择并不是“参考文件”而已，它是 **解释当前 HLSL 的基准点**。

## 为什么需要 `Pass / Program`？

同一个 `.shader` 里可能包含多个嵌入式 `HLSLPROGRAM` block。某些 block 会包含当前 `.hlsl`，另一些则不会，或者它们启用的 pragma、macro 集合不同。

因此 `Pass / Program` 的作用是：告诉 IDE **在选定 host 中，到底采用哪个 embedded HLSL block 作为当前上下文**。

行为概览：

- `Auto infer`
  - IDE 会根据 include ancestry 自动推断匹配的 block
  - 即使候选不止一个，只要最短 ancestry 等价，仍可折叠成共享上下文
  - `Auto infer` 是默认选择，但同一个下拉框始终可以直接切换到具体 block 或 `Treat as include all`
- `Treat as include all`
  - 将多个匹配 block 的上下文做 union
  - 当 auto inference 过于保守时很有用
- 明确选择某个 block
  - 即使 auto 已经命中，也可以从同一个下拉框直接选择
  - 当 auto 仍然含糊，或者你只想固定在某个 pass 上时使用

strict `F12` 和 references **不会**把含糊的 bridge 当成 strict-ready。如果自动推断仍有歧义，系统会优先阻止错误跳转，而不是勉强给出结果。

## 实际推荐顺序

1. 先选对 host `.shader`
2. pass/program 先保持 `Auto infer`
3. 观察 hover、definition、references 是否恢复正常
4. 如果仍觉得上下文不足，再尝试 `Treat as include all`
5. 只有在你明确想锁定单个 pass 时，再直接选择某个 block

## 相关页面

- [Analyzer 标签: Direct HLSL Link 与 Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General 标签: 精度模式与变暗显示](?doc=intellisense-general-tab)
- [General 标签: 缓存与重置](?doc=intellisense-cache-and-reset)

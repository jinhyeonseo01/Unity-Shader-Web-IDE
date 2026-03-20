---
title: IntelliSense Direct Link 与宏指南
summary: 说明当 host 和 pass 仍不足时，如何使用 Direct HLSL Link 与 Direct Macro Link 补足上下文。
section: intellisense
order: 23
---

# IntelliSense Analyzer: Direct HLSL Link 与 Direct Macro Link

[返回详细设置索引](?doc=intellisense-detailed-settings)

这个页面讲 **Analyzer** 标签下半部分，也就是 `Direct HLSL Link` 与 `Direct Macro Link`。

[![Analyzer 标签中的 direct link 区域](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

Analyzer 下半部分同时包含 `Direct HLSL Link` 和 `Direct Macro Link` 的 preset-first 入口。

## Direct HLSL Link

`Direct HLSL Link` 是一个补充面板，用于在 host/pass 推断还不够时，**手动附加额外的 HLSL 系 reachable 文件**。

常见用途：

- host shader 是对的，但你还想更强地附加某个 helper include
- 当前文件被多个 host 共用，auto bridge 给出的上下文还不够
- 你想尝试加几个额外 HLSL 文件，观察 hover 或 `F12` 的变化

关键区别：

- Direct HLSL Link 充当的是 **补充 reachable file**
- 它不会像 host bridge 一样建立 ancestor prefix visibility

也就是说，它是补上下文，不是替代真实 include 祖先关系。

## Direct Macro Link

Direct Macro Link 用于管理当前 analyzer bridge 文脉中的 **外部注入宏集合**。

这个区域分成两个子标签。

[![Direct Macro Link - Presets](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

Presets 标签用于快速应用代表性的 URP 和引擎宏组合。

[![Direct Macro Link - Individual Macros](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

Individual Macros 标签用于细调顶部已保存自定义面板和下方可搜索的分组开关。

### Presets 标签

Preset 可以一次性应用命名好的外部宏 bundle。

可见顺序是：

- `None`
- `Custom`
- `Lit`
- `ComplexLit`、`Terrain Lit`、`Lit + Lightmaps` 等扩展 preset

默认选择是 `Lit`。也就是说，普通 URP Lit 风格文件打开时，会先带着 Lit 基线外部宏上下文进入分析。

含义：

- `None`
  - 不做外部宏补正，仅使用最小上下文
- `Custom`
  - 用户已经手动修改过宏集合
- `Lit` 等
  - 套用常见 URP renderer、shader keyword 系统会外部注入的代表性宏组合

### Individual Macros 标签

[![Direct Macro Link - Individual Macros expanded](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

这张扩展截图把顶部的 saved custom 面板和下方可搜索的分组宏开关放到了同一个画面里。

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

你可以在这里：

- 按组打开或关闭内建宏
- 直接添加自己的宏 token
- 删除已保存的自定义宏

Direct Macro Link 处理的不是当前文件内部写出来的 `#define`。它处理的是 IDE 需要理解为 **由引擎、Renderer、shader keyword 系统从外部注入的 token**。

例如：

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

## `Lit` preset 表示什么？

默认的 `Lit` preset 代表 **常见 URP Lit 外部上下文** 的基线。

它试图反映的内容包括：

- 光照和阴影相关 keyword
- reflection probe、GI、lightmap 相关 keyword
- instancing、stereo、platform 相关 keyword
- Lit 材质常见的 surface feature keyword

因此，`Lit` 不是“这个文件里自己 `#define` 了哪些宏”，而是 **外部提供的典型 URP Lit 上下文**。

## 相关页面

- [Analyzer 标签: Host .shader 与 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [General 标签: 精度模式与变暗显示](?doc=intellisense-general-tab)
- [General 标签: 缓存与重置](?doc=intellisense-cache-and-reset)

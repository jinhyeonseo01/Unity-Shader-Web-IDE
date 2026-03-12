---
title: IntelliSense 详细设置指南
summary: 详细说明高精度模式、.shader 桥接、Direct HLSL / Macro Link 与缓存行为。
section: intellisense
order: 20
---

# IntelliSense 详细设置指南

本指南基于右上角 **Detailed Settings** 按钮打开的 IntelliSense 设置弹层进行说明。  
所有截图都统一使用 **英文 UI**，并且都可以点击放大。

[![详细设置 General 标签](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

General 标签主要处理 **预处理精度**, **高亮表现**, **缓存 / 设置维护**。

[![详细设置 Analyzer 标签](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

Analyzer 标签用于决定当前 `.hlsl` 应该按 **哪个 `.shader` / pass 上下文** 来解释。

## 什么时候应该打开 Detailed Settings？

最常见的场景有：

- hover / F12 / Shift+F12 的结果和预期不一致
- 当前 `.hlsl` 只有放到某个特定 `.shader` pass 里才真正有意义
- `#if`、`#ifdef`、`defined(...)` 等预处理分支非常复杂，导致高亮或跳转不稳定
- 你希望 branch truth 更接近 URP 中真实的外部注入宏环境

可以把这个弹层理解成：告诉 IDE **当前文件应该在什么上下文里被解释**。

## General 标签

[![General 标签中的预处理控制区域](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

这个区块把下面会讲到的 enhanced-accuracy toggle、background precise warm-up，以及两种 inactive-region dimming 选项放在了一起。

### Enhanced Preprocess Trace Accuracy Mode

开启 `Enhanced Preprocess Trace Accuracy Mode` 后，IDE 会准备考虑 include / macro / active branch 的 **精确预处理快照**，而不是只看当前文件的局部词法状态。

开启后：

- hover / completion / signature help 可以从 fast 结果升级成更准确的 precise 结果
- `F12` / `Shift+F12` 可能要求 strict precise 路径，以避免跳进错误的 active branch 或 overload
- inactive branch 的变暗效果会更贴近真实的 preprocess truth

关闭后：

- 编辑器反应会更轻
- 在 include / macro 很复杂的文件里，准确度可能下降
- 这不是 fallback，而是 IDE 有意选择了 fast 路径

### Background Precise Preparation

`Background Precise Preparation` 控制在打开文件或上下文变化后，是否 **预先启动 precise warm-up**。

- On:
  - 你在阅读文件时，后台就开始准备 precise 快照
  - hover 和导航更容易更早进入 precise 路线
- Off:
  - 只在真正需要时才准备
  - 适合想减少后台分析开销的情况

### 非激活区域变暗

General 标签里有两层不同的变暗效果：

- `Dim inactive preprocess and behavior`
  - 基于 semantic token，对 inactive branch 内的标识符和行为类 token 做弱化显示
- `Dim inactive branch regions`
  - 基于 Monaco range decoration，对整个 inactive branch 区域做弱化显示

前者偏向“token 级”，后者偏向“区域级”。  
二者都在 enhanced preprocess accuracy 开启时最有价值。

## Analyzer 标签

Analyzer 标签用于决定 **当前文件应当使用哪个 host/pass 上下文来解释**。

单独打开一个 `.hlsl` 时，通常会缺少这些信息：

- 它究竟是被哪个 `.shader` include 的
- 它属于哪个 `HLSLPROGRAM` / `Pass` / `LightMode` 上下文
- 它周围有哪些外部宏 / pragma 组合是激活的

Analyzer 标签正是通过 **host bridge** 来补齐这些上下文。

[![Analyzer 标签中的 host / pass 控制区域](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

Analyzer 上半部分就是把当前文件固定到某个 `Host .shader` 与 `Pass / Program` 上下文的核心区域。

## `Host .shader` 是什么意思？

`Host .shader` 用来指定哪个 ShaderLab host 应该拥有当前 `.hlsl` 的分析上下文。

例如 `SpaceTransforms.hlsl` 这类文件本身可以单独阅读，但真实的 branch truth 和部分声明可见性，仍然依赖于祖先 include 上下文。  
如果在这里选择 `Lit.shader`，IDE 会沿着 include chain 追溯，并推导出：

- 相关 reachable file 集合
- 祖先 include chain
- 祖先文件中 prefix-visible 的声明 / macro
- 选定 pass/program 上下文中的 bridge macro

所以 host 选择并不是“参考文件”而已，它是 **解释当前 HLSL 的基准点**。

## 为什么需要 `Pass / Program Scope`？

同一个 `.shader` 里可能包含多个嵌入式 `HLSLPROGRAM` block。  
某些 block 会包含当前 `.hlsl`，另一些则不会，或者它们启用的 pragma / macro 集合不同。

因此 `Pass / Program Scope` 的作用是：告诉 IDE **在选定 host 中，到底采用哪个 embedded HLSL block 作为当前上下文**。

行为概览：

- `Auto infer`
  - IDE 会根据 include ancestry 自动推断匹配的 block
  - 即使候选不止一个，只要最短 include ancestry 等价，仍可折叠成共享上下文
- `Treat as include all`
  - 将多个匹配 block 的上下文做 union
  - 当 auto inference 过于保守、你想先看更宽的上下文时很有用
- 明确选择某个 block
  - 当 auto 仍然含糊，或者你只想固定在某个 pass 上时使用

strict `F12` / references **不会**把含糊的 bridge 当成 strict-ready。  
如果自动推断仍有歧义，系统会优先阻止错误跳转，而不是随便给出结果。

## Direct HLSL Link

`Direct HLSL Link` 是一个补充面板，用于在 host/pass 推断还不够时，**手动附加额外的 HLSL 系 reachable 文件**。

[![Analyzer 标签中的 direct link 区域](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

Analyzer 下半部分同时包含 `Direct HLSL Link` 和 `Direct Macro Link` 的 preset-first 入口。

常见用途：

- host shader 是对的，但你还想更强地附加某个 helper include
- 当前文件被多个 host 共用，auto bridge 给出的上下文还不够
- 你想尝试加几个额外 HLSL 文件，观察 hover / F12 的变化

关键区别：

- Direct HLSL Link 充当的是 **补充 reachable file**
- 它不会像 host bridge 一样建立 ancestor prefix visibility

也就是说，它是补上下文，不是替代真实 include 祖先关系。

## Direct Macro Link

Direct Macro Link 用于管理当前 analyzer bridge 文脉中的 **外部注入宏集合**。

这个区域分成两个子标签。

[![Direct Macro Link - Presets](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

Presets 标签用于快速应用代表性的 URP / 引擎宏组合。

[![Direct Macro Link - Individual Macros](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

Individual Macros 标签用于细调分组开关和自定义宏。

### Presets 标签

Preset 可以一次性应用命名好的外部宏 bundle。

可见顺序是：

- `None`
- `Custom`
- `Lit`
- `ComplexLit`、`Terrain Lit`、`Lit + Lightmaps` 等扩展 preset

默认选择是 `Lit`。  
也就是说，普通 URP Lit 风格文件打开时，会先带着 Lit 基线外部宏上下文进入分析。

含义：

- `None`
  - 不做外部宏补正，仅使用最小上下文
- `Custom`
  - 用户已经手动修改过宏集合
- `Lit` 等
  - 套用常见 URP renderer / shader keyword 系统会外部注入的代表性宏组合

### Individual Macros 标签

Individual Macros 标签保留了既有的分组结构：

[![Direct Macro Link - Individual Macros expanded](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

这张扩展截图把分组宏开关和底部的 saved custom 输入区域放到了同一个画面里。

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

你可以在这里：

- 按组打开 / 关闭内建宏
- 直接添加自己的宏 token
- 删除已保存的自定义宏

Direct Macro Link 处理的不是当前文件内部写出来的 `#define`。  
它处理的是 IDE 需要理解为 **由引擎、Renderer、shader keyword 系统从外部注入的 token**。

例如：

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

这些 token 很重要，因为真实运行时的 shader variant 很可能从外部启用它们。IDE 知道这些后，branch truth 会更接近实际情况。

## `Lit` preset 表示什么？

默认的 `Lit` preset 代表 **常见 URP Lit 外部上下文** 的基线。

它试图反映的内容包括：

- 光照 / 阴影相关 keyword
- reflection probe / GI / lightmap 相关 keyword
- instancing / stereo / platform 相关 keyword
- Lit 材质常见的 surface feature keyword

因此，`Lit` 不是“这个文件里自己 `#define` 了哪些宏”，而是 **外部提供的典型 URP Lit 上下文**。

## 为什么需要缓存控制？

Detailed Settings 底部的缓存操作，是为了在保持 IDE 响应性的同时，降低重新下载和重新计算的成本。

[![General 标签中的缓存与重置区域](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

General 标签下半部分专门放置缓存清理和上下文重置这类维护动作。

### Symbol cache

Symbol cache 会把整个项目的 symbol / index chunk 存在浏览器里，避免每次都从零重新获取。

它存在的原因：

- 更快恢复 Index / Graph / 跨文件 hover / F12 / references
- hydration 重试时复用已经缓存好的 chunk

清除后：

- 已存储的 symbol chunk 和 hydration checkpoint 会被删除
- IDE 会重新开始 project-symbol hydration
- Index / Graph 与跨文件 IntelliSense 会暂时回到 loading 状态

### Highlight cache

Highlight cache 用来清除持久化的 precise preprocess snapshot 和相关 branch-analysis cache。

它存在的原因：

- include / macro / bridge 上下文变化很大，需要完整 fresh recompute
- 你怀疑高亮结果已经过期或状态错乱

清除后：

- precise preprocess cache 会被删除
- active file 和相关上下文会重新计算
- precise analysis 的 loading popup 可能会再次出现一段时间

### Reset Settings

Reset Settings 会把以下内容恢复为默认值：

- General 标签的开关
- 当前文件的 analyzer bridge 设置
- Direct HLSL Link
- Direct Macro Link 的 preset 与个别宏选择

也就是把当前文件上下文最快速地重置回干净基线。

## 推荐排查顺序

当结果不对时，通常按这个顺序最有效：

1. 先确认 **Host `.shader`** 是否正确
2. 先保持 pass/program 为 `Auto infer` 观察结果
3. 如果 auto 仍然太弱或太宽，尝试 `Treat as include all` 或直接选定某个 block
4. 如果上下文仍不足，再通过 `Direct HLSL Link` 添加补充 include
5. 如果 branch truth 仍然不够真实，再通过 `Direct Macro Link` 调整 `Lit` preset 或单个宏
6. 如果状态仍然可疑，使用 `Clear Cache` 或 `Reset Settings`

## 优先怀疑什么？

### hover 偏弱，但 F12 正常

- 先怀疑 best-effort precise 和 strict precise 的差异
- 确认 host bridge / Direct HLSL Link / Direct Macro Link 是否也正确进入了 hover 路径
- 清理 highlight cache 往往是合理的重试方式

### F12 / references 被完全阻塞

- strict root-complete 可能还没完成
- bridge program resolution 可能仍然是 ambiguous
- 在这种情况下，系统会优先阻止错误跳转，而不是勉强给出错误结果

### 某个宏分支始终不对

建议按这个顺序检查：

- 选中的 host `.shader` 是否正确
- Direct Macro Link 的 preset 是否合适
- 是否需要手动补一个自定义外部 keyword

## 总结

- **General 标签**: 预处理精度、显示效果、缓存维护
- **Analyzer 标签**: 决定当前 `.hlsl` 按哪个 `.shader` / pass 上下文解释
- **Host `.shader`**: 当前分析上下文的锚点
- **Direct HLSL Link**: 补充缺失的 include 上下文
- **Direct Macro Link**: 补充外部注入的宏 / keyword 上下文
- **Delete Symbol Cache**: 重新开始 project-symbol hydration
- **Clear Cache**: 重新计算 precise preprocess 与高亮
- **Reset Settings**: 把当前文件上下文恢复到默认值

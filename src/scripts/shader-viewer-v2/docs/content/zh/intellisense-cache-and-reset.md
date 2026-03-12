---
title: IntelliSense 缓存与重置指南
summary: 说明 General 标签下半部分的 symbol cache、highlight cache 与 reset actions。
section: intellisense
order: 24
---

# IntelliSense General 标签: 缓存与重置

[返回详细设置索引](?doc=intellisense-detailed-settings)

这个页面只讲 **General** 标签下半部分的维护区域。

[![General 标签中的缓存与重置区域](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

General 标签下半部分专门放置缓存清理与重置动作。

## Symbol cache

Symbol cache 会把整个项目的 symbol 与 index chunk 存在浏览器里，避免每次都从零重新获取。

它存在的原因：

- 更快恢复 Index、Graph、跨文件 hover、`F12`、references
- hydration 重试时复用已经缓存好的 chunk

清除后：

- 已存储的 symbol chunk 和 hydration checkpoint 会被删除
- IDE 会重新开始 project-symbol hydration
- Index、Graph 与跨文件 IntelliSense 会暂时回到 loading 状态

## Highlight cache

Highlight cache 用来清除持久化的 precise preprocess snapshot 和相关 branch-analysis cache。

它存在的原因：

- include、macro、bridge 上下文变化很大，需要完整 fresh recompute
- 你怀疑高亮结果已经过期或状态错乱

清除后：

- precise preprocess cache 会被删除
- active file 和相关上下文会重新计算
- precise analysis 的 loading popup 可能会再次出现一段时间

## Reset Settings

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
6. 如果状态仍然可疑，使用 cache clear 或 reset actions

## 优先怀疑什么？

### hover 偏弱，但 `F12` 正常

- 先怀疑 best-effort precise 和 strict precise 的差异
- 确认 host bridge、Direct HLSL Link、Direct Macro Link 是否也正确进入了 hover 路径
- 清理 highlight cache 往往是合理的重试方式

### `F12` 或 references 被完全阻塞

- strict root-complete 可能还没完成
- bridge program resolution 可能仍然是 ambiguous
- 在这种情况下，系统会优先阻止错误跳转，而不是勉强给出错误结果

### 某个宏分支始终不对

建议按这个顺序检查：

- 选中的 host `.shader` 是否正确
- Direct Macro Link 的 preset 是否合适
- 是否需要手动补一个自定义外部 keyword

## 相关页面

- [Analyzer 标签: Host .shader 与 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [Analyzer 标签: Direct HLSL Link 与 Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General 标签: 精度模式与变暗显示](?doc=intellisense-general-tab)

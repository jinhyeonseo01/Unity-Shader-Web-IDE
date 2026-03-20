---
title: IntelliSense 详细设置指南
summary: 把详细设置指南拆成多页后的索引页。
section: intellisense
order: 20
---

# IntelliSense 详细设置指南

这个页面是右上角 **Detailed Settings** IntelliSense 设置弹层的索引页。  
所有截图都统一使用 **英文 UI**，并且都可以点击放大。

[![详细设置 General 标签](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

General 标签处理预处理精度、高亮表现、缓存和设置维护。

[![详细设置 Analyzer 标签](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

Analyzer 标签用于决定当前 `.hlsl` 应该按哪个 `.shader` / pass 上下文来解释。

## 按主题阅读

现在不再需要一次读完整个长页面，可以直接进入对应的小页面：

- [General 标签: 精度模式与变暗显示](?doc=intellisense-general-tab)
- [Analyzer 标签: Host .shader 与 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [Analyzer 标签: Direct HLSL Link 与 Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General 标签: 缓存与重置](?doc=intellisense-cache-and-reset)

## 什么时候应该打开 Detailed Settings？

最常见的场景有：

- hover / F12 / Shift+F12 的结果和预期不一致
- 当前 `.hlsl` 只有放到某个特定 `.shader` pass 里才真正有意义
- `#if`、`#ifdef`、`defined(...)` 等预处理分支非常复杂
- 你希望 branch truth 更接近 URP 中真实的外部注入宏环境

可以把这个弹层理解成：告诉 IDE **当前文件应该在什么上下文里被解释**。

## 快速分流

按你当前的问题先看对应页面会更快：

- hover 偏弱，或者 inactive 区域显示不对  
  [General 标签: 精度模式与变暗显示](?doc=intellisense-general-tab)
- standalone `.hlsl` 需要正确的 host `.shader` 或 pass  
  [Analyzer 标签: Host .shader 与 Pass / Program](?doc=intellisense-analyzer-host-pass)
- 宏分支仍然不对  
  [Analyzer 标签: Direct HLSL Link 与 Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- 状态像是过期了，或者你想恢复默认值  
  [General 标签: 缓存与重置](?doc=intellisense-cache-and-reset)

## 推荐顺序

当结果不对时，通常按这个顺序最有效：

1. 先确认 **Host `.shader`** 是否正确
2. pass/program 先保持 `Auto infer`，但同一个下拉框随时可以切换到具体 block 或 `Treat as include all`
3. 如果 auto 仍然太弱，就扩大 program 范围或固定某个 block
4. 只有在 host/pass 仍不够时，再添加 `Direct HLSL Link`
5. 如果 branch truth 还是不够真实，再调整 `Direct Macro Link`
6. 只有在上下文本身已经正确的前提下，再考虑清缓存或重置

## 总结

- **General 标签**: 预处理精度、变暗显示、缓存、重置
- **Analyzer 标签**: host `.shader`、pass/program、direct link、宏上下文
- **阅读方式**: 从最符合当前问题的小页面开始看即可

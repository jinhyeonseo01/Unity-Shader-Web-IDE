---
title: IntelliSense General 标签指南
summary: 说明精度增强模式、Background Precise Preparation 与 inactive branch 的变暗显示。
section: intellisense
order: 21
---

# IntelliSense General 标签指南

[返回详细设置索引](?doc=intellisense-detailed-settings)

这个页面只讲 **General** 标签中与预处理精度和显示效果有关的部分。

[![General 标签中的预处理控制区域](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

这个区块包含 enhanced-accuracy toggle、background precise warm-up，以及两种 inactive-region dimming 选项。

## Enhanced Preprocess Trace Accuracy Mode

开启 `Enhanced Preprocess Trace Accuracy Mode` 后，IDE 会准备考虑 include、macro、active branch 的 **精确预处理快照**，而不是只依赖局部词法视图。

开启后：

- hover、completion、signature help 可以从 fast 结果升级成更准确的 precise 结果
- `F12` 和 `Shift+F12` 可能会等待 strict precise 路径，以避免跳到错误的 branch 或 overload
- inactive branch 的变暗效果会更贴近真实的 preprocess truth

关闭后：

- 编辑器反应更轻
- 在 include 或 macro 很复杂的文件里，准确度可能下降
- 这不是 fallback 失效，而是 IDE 有意使用 fast 路径

## Background Precise Preparation

`Background Precise Preparation` 控制在打开文件或上下文变化后，是否 **预先启动 precise warm-up**。

- On:
  - 你在阅读文件时，后台就开始准备 precise 快照
  - hover 和导航更容易更早进入 precise 路线
- Off:
  - 只在真正需要时才准备
  - 适合想减少后台分析开销的情况

## inactive 区域变暗

General 标签里有两层不同的变暗效果：

- `Dim inactive preprocess and behavior`
  - 基于 semantic token，对 inactive branch 内的标识符和行为类 token 做弱化显示
- `Dim inactive branch regions`
  - 基于 Monaco range decoration，对整个 inactive branch 区域做弱化显示

前者偏向 token 级，后者偏向区域级。二者都在 enhanced preprocess accuracy 开启时最有价值。

## 什么时候先调这里？

- include-heavy 文件里 hover 偏弱时，先看精度增强模式
- 如果编辑器偏重，先尝试关闭 background preparation，而不是直接关掉精度增强模式
- 如果 branch truth 是对的，但画面显得太重，可以分别调整两种变暗效果

## 相关页面

- [Analyzer 标签: Host .shader 与 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [Analyzer 标签: Direct HLSL Link 与 Direct Macro Link](?doc=intellisense-direct-links-and-macros)
- [General 标签: 缓存与重置](?doc=intellisense-cache-and-reset)

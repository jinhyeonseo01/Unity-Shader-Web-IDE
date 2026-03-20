---
title: IntelliSense Detailed Settings
summary: Overview page for the detailed settings guides, with links to smaller topic-specific pages.
section: intellisense
order: 20
---

# IntelliSense Detailed Settings

This index page explains how the detailed settings guides are organized.  
All screenshots use the **English UI** for consistency, and every image can be clicked to enlarge.

[![Detailed settings general tab](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

The General tab covers preprocess accuracy, highlight presentation, and maintenance actions.

[![Detailed settings analyzer tab](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

The Analyzer tab decides which `.shader` / pass context should interpret the current `.hlsl` file.

## Read by topic

Use the smaller pages below instead of one long walkthrough:

- [General Tab: Accuracy and Dimming](?doc=intellisense-general-tab)
- [Analyzer: Host Shader and Pass Selection](?doc=intellisense-analyzer-host-pass)
- [Analyzer: Direct Links and Macro Context](?doc=intellisense-direct-links-and-macros)
- [General Tab: Cache and Reset Actions](?doc=intellisense-cache-and-reset)

## When should you open Detailed Settings?

You will use this popover most often in the following cases:

- hover / F12 / Shift+F12 results are not what you expect
- the current `.hlsl` only makes full sense inside a specific `.shader` pass
- preprocessor branches such as `#if`, `#ifdef`, and `defined(...)` are heavily nested
- you want branch truth to reflect externally injected URP-style macros more closely

In short, this is the place where you tell the IDE **which context the current file should be interpreted in**.

## Quick routing

If you want to find the right page quickly:

- hover feels weak, or inactive regions do not look right  
  Read [General Tab: Accuracy and Dimming](?doc=intellisense-general-tab)
- a standalone `.hlsl` needs the right host `.shader` or pass  
  Read [Analyzer: Host Shader and Pass Selection](?doc=intellisense-analyzer-host-pass)
- macro branches still look wrong after host selection  
  Read [Analyzer: Direct Links and Macro Context](?doc=intellisense-direct-links-and-macros)
- the state looks stale or you want to restore defaults  
  Read [General Tab: Cache and Reset Actions](?doc=intellisense-cache-and-reset)

## Recommended order

When something looks wrong, this order is usually the most efficient:

1. set the correct **Host `.shader`**
2. keep pass/program on `Auto infer` first, but use the same dropdown to switch to a specific block or `Treat as include all` whenever you need to
3. widen or pin the program scope only if auto inference is still weak
4. add supplemental files through `Direct HLSL Link` only when host/pass still is not enough
5. tune `Direct Macro Link` if branch truth still looks unrealistic
6. use cache clear or reset actions only after the context itself looks correct

## Summary

- **General tab**: preprocess accuracy, dimming, cache, and reset
- **Analyzer tab**: host `.shader`, pass/program, direct links, and macro context
- **Best reading path**: start from the topic page that matches your current problem

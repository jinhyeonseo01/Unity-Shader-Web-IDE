---
title: IntelliSense General Tab
summary: How enhanced accuracy mode, background preparation, and inactive-branch dimming work.
section: intellisense
order: 21
---

# IntelliSense General Tab

[Back to Detailed Settings Index](?doc=intellisense-detailed-settings)

This page focuses on the **General** tab items related to preprocess accuracy and visual presentation.

[![General tab preprocess controls](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

This block contains the enhanced-accuracy toggle, background precise warm-up, and the two inactive-region dimming options.

## Enhanced Preprocess Trace Accuracy Mode

When `Enhanced Preprocess Trace Accuracy Mode` is on, the IDE prepares a **precise preprocess snapshot** that accounts for include chains, macros, and active branches instead of relying only on a local lexical view.

With this mode on:

- hover, completion, and signature help can upgrade from a fast result to a more accurate precise result
- `F12` and `Shift+F12` may wait for the strict precise path to avoid the wrong branch or overload
- inactive-branch dimming follows real preprocess truth more closely

With this mode off:

- the editor responds more lightly
- accuracy can drop on include-heavy or macro-heavy files
- this is an intentional fast path, not a broken fallback

## Background Precise Preparation

`Background Precise Preparation` controls whether the IDE should **warm the precise snapshot in advance** after file open or context changes.

- On:
  - precise warm-up starts while you are already reading the file
  - hover and navigation can reach the precise lane sooner
- Off:
  - precise work starts only when it is actually needed
  - useful when you want to reduce background analysis

## Dimming inactive areas

The General tab has two different dimming layers:

- `Dim inactive preprocess and behavior`
  - semantic-token-centered dimming for identifiers and behavior-class tokens inside inactive branches
- `Dim inactive branch regions`
  - Monaco range-decoration dimming for the whole inactive region, including plain text and unresolved lexical tokens

The first is token-oriented, and the second is region-oriented. Both are most meaningful when enhanced preprocess accuracy is enabled.

## When should you change these first?

- if hover looks weaker than expected on include-heavy files, start by enabling enhanced accuracy mode
- if the editor feels heavier than you want, turn off background preparation before turning off enhanced accuracy entirely
- if branch truth looks correct but the screen still feels too busy, adjust the two dimming toggles independently

## Related pages

- [Analyzer: Host Shader and Pass Selection](?doc=intellisense-analyzer-host-pass)
- [Analyzer: Direct Links and Macro Context](?doc=intellisense-direct-links-and-macros)
- [General Tab: Cache and Reset Actions](?doc=intellisense-cache-and-reset)

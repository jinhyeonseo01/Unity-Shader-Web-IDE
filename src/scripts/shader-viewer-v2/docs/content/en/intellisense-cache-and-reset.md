---
title: IntelliSense Cache and Reset
summary: What symbol cache, highlight cache, and reset actions do in the General tab.
section: intellisense
order: 24
---

# IntelliSense General Tab: Cache and Reset Actions

[Back to Detailed Settings Index](?doc=intellisense-detailed-settings)

This page explains the lower maintenance section of the **General** tab.

[![General tab cache controls](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

The lower part of the General tab is reserved for cache and reset actions.

## Symbol cache

The symbol cache stores project-wide symbol and index chunks in the browser so the IDE does not need to fetch everything again from scratch.

Why it exists:

- faster recovery for Index, Graph, cross-file hover, `F12`, and references
- better retry behavior when hydration resumes from previously cached chunks

If you clear it:

- stored symbol chunks and the hydration checkpoint are removed
- the IDE starts project-symbol hydration again
- Index, Graph, and cross-file IntelliSense can temporarily return to a loading state

## Highlight cache

The highlight cache clears persisted precise preprocess snapshots and related branch-analysis caches.

Why it exists:

- when include, macro, or bridge context changed a lot and you want a fully fresh recompute
- when highlighting looks suspiciously stale or inconsistent

If you clear it:

- the precise preprocess cache is removed
- the active file and related context are recomputed
- the precise-analysis loading popup may appear again for a while

## Reset Settings

Reset Settings restores the following to defaults:

- General tab toggles
- current-file analyzer bridge settings
- Direct HLSL Link
- Direct Macro Link preset and individual macro selections

This is the fastest way to return the current file context to a clean baseline.

## Recommended troubleshooting order

When something looks wrong, this sequence is usually the most efficient:

1. set the correct **Host `.shader`**
2. keep pass/program on `Auto infer` first and inspect the result
3. if auto inference is still too broad or too weak, try `Treat as include all` or choose a specific block directly
4. if context is still insufficient, add helper files through `Direct HLSL Link`
5. if branch truth is still weak, tune `Direct Macro Link` through the `Lit` preset or individual macros
6. if state still looks suspicious, use cache clear or reset actions

## What should you suspect first?

### Hover feels weak, but `F12` works

- suspect the difference between best-effort precise and strict precise first
- verify that the host bridge, Direct HLSL Link, and Direct Macro Link are attached to the hover path as expected
- clearing the highlight cache is often a reasonable retry

### `F12` or references are blocked completely

- strict root-complete readiness may not be finished yet
- bridge program resolution may still be ambiguous
- in this situation, blocking is preferred over navigating to a wrong target

### A specific macro branch keeps resolving incorrectly

Check these in order:

- is the selected host `.shader` correct?
- is the Direct Macro Link preset appropriate?
- do you need to add an extra custom external keyword manually?

## Related pages

- [Analyzer: Host Shader and Pass Selection](?doc=intellisense-analyzer-host-pass)
- [Analyzer: Direct Links and Macro Context](?doc=intellisense-direct-links-and-macros)
- [General Tab: Accuracy and Dimming](?doc=intellisense-general-tab)

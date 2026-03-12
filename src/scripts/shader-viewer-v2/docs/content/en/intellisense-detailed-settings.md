---
title: IntelliSense Detailed Settings
summary: Detailed walkthrough of enhanced accuracy mode, .shader bridging, direct HLSL/macro links, and cache behavior.
section: intellisense
order: 20
---

# IntelliSense Detailed Settings

This guide explains the IntelliSense settings popover opened from the top-right **Detailed Settings** button.  
All screenshots use the **English UI** for consistency, and every image can be clicked to enlarge.

[![Detailed settings general tab](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

The General tab controls **preprocess accuracy**, **highlight presentation**, and **cache/settings maintenance**.

[![Detailed settings analyzer tab](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

The Analyzer tab decides **which `.shader` / pass context** should be used to interpret the current `.hlsl` file.

## When should you open Detailed Settings?

You will use it most often in the following cases:

- hover / F12 / Shift+F12 results are not what you expect
- the current `.hlsl` only makes full sense inside a specific `.shader` pass
- preprocessor branches such as `#if`, `#ifdef`, and `defined(...)` are heavily nested, so highlighting or navigation feels unstable
- you want branch truth to reflect URP-style externally injected macros more closely

In short, this popover is the place where you tell the IDE **which context the current file should be interpreted in**.

## General tab

[![General tab preprocess controls](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

This block covers the enhanced-accuracy toggle, background precise warm-up, and the two inactive-region dimming options discussed below.

### Enhanced Preprocess Trace Accuracy Mode

When `Enhanced Preprocess Trace Accuracy Mode` is on, the IDE prepares a **precise preprocess snapshot** that accounts for include chains, macros, and active branches instead of relying on a purely local lexical view.

With this mode on:

- hover / completion / signature help can upgrade from a fast result to a more accurate precise result
- `F12` / `Shift+F12` may require the strict precise path to avoid navigating through the wrong active branch or overload
- inactive-branch dimming follows real preprocess truth more closely

With this mode off:

- the editor responds more lightly
- accuracy can drop on include-heavy or macro-heavy files
- this is not treated as fallback; the IDE is intentionally using the fast route

### Background Precise Preparation

`Background Precise Preparation` controls whether the IDE should **warm the precise snapshot in advance** after file open or context changes.

- On:
  - precise warm-up starts while you are already reading the file
  - hover and navigation can reach the precise lane sooner
- Off:
  - precise work starts only when it is actually needed
  - useful when you want to reduce background analysis

### Dimming inactive areas

The General tab has two different dimming layers:

- `Dim inactive preprocess and behavior`
  - semantic-token-centered dimming for identifiers and behavior-class tokens inside inactive branches
- `Dim inactive branch regions`
  - Monaco range-decoration dimming for the whole inactive region, including plain text and unresolved lexical tokens

The first is token-oriented, and the second is region-oriented.  
Both are most meaningful when enhanced preprocess accuracy is enabled.

## Analyzer tab

The Analyzer tab decides **which host/pass context should be used to interpret the current file**.

A standalone `.hlsl` file often lacks important information when opened by itself:

- which `.shader` includes it
- which `HLSLPROGRAM` / `Pass` / `LightMode` context it belongs to
- which external macros or pragma combinations are active around it

The Analyzer tab fills that gap by attaching a **host bridge** to the current `.hlsl`.

[![Analyzer tab host and pass controls](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

The first analyzer block is where you pin the current file to a host `.shader` and a pass/program scope.

## What does `Host .shader` mean?

`Host .shader` chooses the ShaderLab host that should own the current `.hlsl` file's analysis context.

For example, a file such as `SpaceTransforms.hlsl` is meaningful on its own, but real branch truth and some declaration visibility still depend on ancestor include context.  
If you choose `Lit.shader` as the host, the IDE follows the include chain back from that shader and derives:

- the relevant reachable-file set
- ancestor include-chain context
- prefix-visible declarations and macros from ancestor files
- bridge macros that are active for the selected pass/program context

So host selection is not just a reference file. It becomes the **anchor point for interpreting the current HLSL file**.

## Why is `Pass / Program Scope` needed?

The same `.shader` can contain multiple embedded `HLSLPROGRAM` blocks.  
Some blocks may include the current `.hlsl`, while others may not, or may enable a different pragma/macro set.

That is why `Pass / Program Scope` tells the IDE **which embedded HLSL block inside the chosen host should define the active context**.

Behavior summary:

- `Auto infer`
  - the IDE inspects include ancestry and finds matching embedded blocks
  - even if there are multiple candidates, it can still collapse them into one shared context when the shortest include ancestry is equivalent
- `Treat as include all`
  - unions the context of multiple matching blocks
  - useful when auto inference is too conservative and you want to inspect a broader context
- explicit block selection
  - useful when auto inference is ambiguous or when you want to lock the current file to one specific pass

Strict `F12` / references do **not** treat an ambiguous bridge as strict-ready.  
If auto inference is still ambiguous, blocking is preferred over navigating to the wrong place.

## Direct HLSL Link

`Direct HLSL Link` is a supplemental panel for cases where host/pass inference alone is not enough. It lets you attach **extra reachable HLSL-family files manually**.

[![Analyzer tab direct links](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

The lower analyzer block contains `Direct HLSL Link` and the preset-first entry point for `Direct Macro Link`.

It is useful when:

- the host shader is correct, but you still want to attach a specific helper include more strongly
- the current file is shared by multiple hosts and the auto bridge is not enough for the result you want
- you want to experiment by adding a few extra HLSL files and observing how hover/F12 changes

Important difference:

- Direct HLSL Link acts as an **extra reachable-file supplement**
- it does not create ancestor prefix visibility in the same way a host bridge does

In other words, it supplements missing context. It does not replace the actual include ancestry of the current file.

## Direct Macro Link

Direct Macro Link manages the **externally injected macro set** used by the current analyzer bridge context.

This area is split into two subtabs.

[![Direct Macro Link - Presets](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

The Presets tab quickly applies representative URP/engine macro bundles.

[![Direct Macro Link - Individual Macros](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

The Individual Macros tab exposes grouped toggles and saved custom macro editing.

### Presets tab

Presets apply a named external-macro bundle in one step.

The visible order is:

- `None`
- `Custom`
- `Lit`
- extended presets such as `ComplexLit`, `Terrain Lit`, and `Lit + Lightmaps`

The default selection is `Lit`.  
That means the common URP Lit-style macro context is already used as the initial baseline together with the host bridge.

Meaning of each state:

- `None`
  - use the minimum context without external macro correction
- `Custom`
  - the user has manually changed the macro set
- `Lit` and similar presets
  - apply representative macro bundles that are usually injected externally by URP renderer or shader-keyword systems

### Individual Macros tab

The Individual Macros tab keeps the grouped structure:

[![Direct Macro Link - Individual Macros expanded](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

This expanded view shows the grouped macro families and the saved custom entry area in one screen.

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

This tab lets you:

- toggle built-in macros by group
- add your own macro tokens directly
- delete saved custom macros

The key point is that Direct Macro Link is not for `#define`s written inside the current file.  
It is for tokens that the IDE should treat as **externally injected by the engine, renderer, or shader-keyword system**.

Examples:

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

These matter because real runtime shader variants can enable them externally, and branch truth becomes much more realistic when the IDE knows about them.

## What does the `Lit` preset represent?

The default `Lit` preset is meant to be a baseline for **common URP Lit external context**.

It tries to reflect the kinds of conditions typically enabled around URP Lit shader variants:

- lighting and shadow keywords
- reflection probe, GI, and lightmap keywords
- instancing, stereo, and platform keywords
- material-surface feature keywords frequently used by Lit shaders

So `Lit` does not mean "the macros defined inside this file".  
It means a representative **externally supplied URP Lit context**.

## Why do cache controls exist?

The cache actions at the bottom of Detailed Settings exist to reduce re-download and recompute cost while keeping the IDE responsive.

[![General tab cache controls](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

The lower part of the General tab is reserved for cache and reset actions.

### Symbol cache

The symbol cache stores project-wide symbol/index chunks in the browser so the IDE does not need to fetch everything again from scratch.

Why it exists:

- faster recovery for Index / Graph / cross-file hover / F12 / references
- better retry behavior when hydration resumes from previously cached chunks

If you clear it:

- stored symbol chunks and the hydration checkpoint are removed
- the IDE starts project-symbol hydration again
- Index / Graph and cross-file IntelliSense can temporarily return to a loading state

### Highlight cache

The highlight cache clears persisted precise preprocess snapshots and related branch-analysis caches.

Why it exists:

- when include/macro/bridge context changed a lot and you want a fully fresh recompute
- when highlighting looks suspiciously stale or inconsistent

If you clear it:

- precise preprocess cache is removed
- the active file and related context are recomputed
- the precise-analysis loading popup may appear again for a while

### Reset Settings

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
6. if state still looks suspicious, use `Clear Cache` or `Reset Settings`

## What should you suspect first?

### Hover feels weak, but F12 works

- suspect the difference between best-effort precise and strict precise first
- verify that the host bridge, Direct HLSL Link, and Direct Macro Link are attached to the hover path as expected
- clearing the highlight cache is often a reasonable retry

### F12 / references are blocked completely

- strict root-complete readiness may not be finished yet
- bridge program resolution may still be ambiguous
- in this situation, blocking is preferred over navigating to a wrong target

### A specific macro branch keeps resolving incorrectly

Check these in order:

- is the selected host `.shader` correct?
- is the Direct Macro Link preset appropriate?
- do you need to add an extra custom external keyword manually?

## Summary

- **General tab**: preprocess accuracy, visual presentation, cache maintenance
- **Analyzer tab**: decides which `.shader` / pass context interprets the current `.hlsl`
- **Host `.shader`**: anchor point for the current analysis context
- **Direct HLSL Link**: supplements missing include context
- **Direct Macro Link**: supplements externally injected macro / keyword context
- **Delete Symbol Cache**: restart project-symbol hydration
- **Clear Cache**: recompute precise preprocess and highlighting
- **Reset Settings**: restore the current file context to defaults

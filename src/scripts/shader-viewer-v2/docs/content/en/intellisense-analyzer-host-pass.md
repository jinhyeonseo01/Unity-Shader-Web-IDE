---
title: IntelliSense Analyzer Host and Pass
summary: How Host .shader and Pass / Program Scope define the main analysis context for a standalone HLSL file.
section: intellisense
order: 22
---

# IntelliSense Analyzer: Host Shader and Pass Selection

[Back to Detailed Settings Index](?doc=intellisense-detailed-settings)

This page explains the top part of the **Analyzer** tab, where you decide which host `.shader` and embedded HLSL scope should interpret the current file.

[![Analyzer tab host and pass controls](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

The first analyzer block is where you pin the current file to a host `.shader` and a pass/program scope.

## Why this exists

A standalone `.hlsl` file often lacks important information when opened by itself:

- which `.shader` includes it
- which `HLSLPROGRAM`, `Pass`, or `LightMode` context it belongs to
- which external macros or pragma combinations are active around it

The Analyzer tab fills that gap by attaching a **host bridge** to the current `.hlsl`.

## What does `Host .shader` mean?

`Host .shader` chooses the ShaderLab host that should own the current `.hlsl` file's analysis context.

If you choose a file such as `Lit.shader` as the host, the IDE follows the include chain back from that shader and derives:

- the relevant reachable-file set
- ancestor include-chain context
- prefix-visible declarations and macros from ancestor files
- bridge macros that are active for the selected pass/program context

So host selection is not just a reference file. It becomes the **anchor point for interpreting the current HLSL file**.

## Why is `Pass / Program Scope` needed?

The same `.shader` can contain multiple embedded `HLSLPROGRAM` blocks. Some blocks may include the current `.hlsl`, while others may not, or may enable a different pragma and macro set.

That is why `Pass / Program Scope` tells the IDE **which embedded HLSL block inside the chosen host should define the active context**.

Behavior summary:

- `Auto infer`
  - the IDE inspects include ancestry and finds matching embedded blocks
  - if multiple candidates share the same shortest ancestry, it can still collapse them into one shared context
  - auto infer is the default choice, but the same dropdown still lets you switch to a specific block or `Treat as include all`
- `Treat as include all`
  - unions the context of multiple matching blocks
  - useful when auto inference is too conservative and you want to inspect a broader context
- explicit block selection
  - available from the same dropdown even when auto inference already found a match
  - useful when auto inference is ambiguous or when you want to lock the file to one specific pass

Strict `F12` and references do **not** treat an ambiguous bridge as strict-ready. If auto inference is still ambiguous, blocking is preferred over navigating to the wrong place.

## Practical reading order

1. choose the correct host `.shader`
2. leave pass/program on `Auto infer`
3. inspect whether hover, definition, and references now look correct
4. widen to `Treat as include all` only if you still need more context
5. pin an explicit block only when you want one exact pass

## Related pages

- [Analyzer: Direct Links and Macro Context](?doc=intellisense-direct-links-and-macros)
- [General Tab: Accuracy and Dimming](?doc=intellisense-general-tab)
- [General Tab: Cache and Reset Actions](?doc=intellisense-cache-and-reset)

---
title: IntelliSense Basics
summary: Accuracy ramp and practical highlighting expectations
section: intellisense
order: 10
---

# IntelliSense Basics

IntelliSense here is the combination of **current-file parsing**, **background project symbol hydration**, and **include graph context**.  
At first you may only see lexical highlighting; after symbols hydrate, cross-file completion/definition/diagnostics become more accurate.

## Features

- Completion: `Ctrl/Cmd+Space`
- Hover / Signature Help
- Go to Definition: `F12` (alternative: `Ctrl/Cmd+Enter`)
- Find References: `Shift+F12`
- Diagnostics (mostly meaningful in Workspaces Edit mode)
- Semantic highlighting (semantic tokens)

## Accuracy ramp (what happens first)

1. Lexical highlighting appears immediately.
2. Project symbols hydrate in background.
3. After hydration, semantic tokens/diagnostics refresh.
4. Cross-file completion/definition becomes more accurate.

## Precise mode behavior

- Opening a file stays open-first. The editor becomes usable before precise include-aware analysis finishes.
- In precise mode, the IDE can warm a precise preprocess snapshot in background for the active file.
- Hover, completion, and signature help now run as fast-first progressive interactions.
  - If the fast result appears first, the IDE shows a small attached status overlay while precise tracking continues.
  - If a precise result becomes available later, Monaco retriggers the interaction and replaces the visible result with the more accurate payload.
  - If the precise route cannot be used, the current result stays visible and the status overlay settles on `Fast mode`.
- `F12` / `Shift+F12` still prefer precise navigation when enhanced accuracy mode is on, and may briefly show an accuracy popup while waiting.
- If enhanced accuracy mode is off, hover/completion/signature help/definition/references all use the fast route intentionally without treating it as fallback.
- The Highlight panel exposes `Background Precise Preparation` if you want the warm-up to happen automatically after open/edit.

## Three conditions for reliable definition/reference navigation

Definition/reference navigation is usually most stable when:

1. Symbol hydration is complete (or at least relevant files are open and context is available)
2. Include literals match real files
3. The caret is on an actual identifier token (not inside comments/strings/inactive branches)

In Workspaces, using the copy-path actions is the easiest way to avoid include typos.

## Why right-click “Go to Definition” behaves like F12

Monaco provides default context menu actions, but this IDE additionally guarantees:

- The caret is synchronized to the clicked token first
- Definition/declaration actions use the same navigation path as `F12`

So even if your caret was elsewhere, actions resolve relative to what you right-clicked.

## Notes for `.shader` (ShaderLab + embedded HLSL)

`.shader` files mix ShaderLab host syntax and embedded HLSL blocks (`HLSLPROGRAM/ENDHLSL`).

- HLSL diagnostics (undefined symbols, etc) are evaluated only inside embedded HLSL block ranges.
- ShaderLab host lines are not part of HLSL diagnostics (to avoid noisy false positives).

If diagnostics look “missing”, make sure you are inside an HLSL block.

## Why highlighting can look weaker

- Symbol hydration is still running or failed
- Heavy preprocessor sections (`#if`, `#ifdef`, `defined(...)`)
- Caret/token is inside comments or string literals
- Parser degraded mode for difficult sections

Lexical highlighting and core navigation remain available; semantic features may stay conservative.

## Preprocessor and macro notes

- If a macro cannot be confirmed in the active project/include context, semantic classification may stay conservative.
- The same name can behave differently across active/inactive branches.
- Use `Retry` when symbol hydration is out of sync, and consider simplifying include/macro context in Workspaces.

## If symbol loading fails

1. Click the toolbar `Retry` button.
2. Wait for refresh and re-check Index/Graph visibility.
3. If needed, reload the page and retry.

The loader uses bounded retries and cache fallback for transient failures.

## Tips for better results in Workspaces

- Keep include paths consistent.
  - `Copy relative path` in Workspaces copies `Assets/...`, which is the safest include literal.
- Use correct file extensions (`.hlsl`, `.hlsli`, `.shader`, `.compute`).
- After large edits, `Ctrl/Cmd+S` can help flush updates and stabilize diagnostics refresh.
- If your browser intercepts `F12`, use `Ctrl/Cmd+Enter` or the context menu.

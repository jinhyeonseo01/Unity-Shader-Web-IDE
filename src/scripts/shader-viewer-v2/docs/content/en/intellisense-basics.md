# IntelliSense Basics

This page explains why IntelliSense/highlighting can feel different depending on loading state and code context.

## Features You Get

- Completion (`Ctrl/Cmd+Space`)
- Hover and Signature Help
- Go to Definition (`F12`) and Find References (`Shift+F12`)
- Diagnostics (primarily in Workspaces edit mode)
- Semantic highlighting

## Accuracy Ramp (What Happens First)

1. Lexical highlighting appears immediately.
2. Project symbols hydrate in background.
3. After hydration, semantic tokens/diagnostics refresh.
4. Cross-file completion/definition becomes more accurate.

## Why Highlighting Can Look Weaker

- Symbol hydration is still running or failed
- Heavy preprocessor sections (`#if`, `#ifdef`, `defined(...)`)
- Cursor/token is in comments or string literals
- Parser degraded mode for difficult sections

## Preprocessor and Macro Notes

- If a macro cannot be confirmed in the active project/include context,
  semantic classification may stay conservative.
- Lexical highlighting and core navigation still remain available.
- Use retry when symbol hydration is out of sync.

## If Symbol Loading Fails

1. Click the toolbar `Retry` button.
2. Wait for refresh and re-check Index/Graph visibility.
3. If needed, reload the page and retry.

The loader uses bounded retries and cache fallback for transient failures.

## Tips for Better Results in Workspaces

- Keep include paths consistent and relative where appropriate.
- Use correct file extensions (`.hlsl`, `.hlsli`, `.shader`, `.compute`).
- After large refactors, reopen files to refresh context.

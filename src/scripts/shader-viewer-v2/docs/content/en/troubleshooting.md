---
title: Troubleshooting FAQ
summary: Recover from symbol load, highlight, and link-state issues
section: support
order: 10
---

# Troubleshooting FAQ

This page follows a “symptom → checks → actions” format.

## 1) I see `Symbol load failed` or `Loading symbols...`

Symptoms:

- Toolbar shows symbol loading badge (failed or in-progress)
- Cross-file IntelliSense (including Index/Graph) feels limited

Actions:

1. Click toolbar `Retry`
2. Wait a moment and verify Index/Graph visibility
3. Reload the page and retry if needed

Note:

- The loader already uses bounded retries and cache fallback for transient failures.

## 2) Index results are empty or too small

Checks:

- Symbol hydration is still running (check the loading badge)
- Kind filter is too narrow

Actions:

1. Wait for hydration to finish and retry the search
2. Set kind filter to `all` and simplify the query
3. Click `Retry` and re-check

## 3) Graph is empty or the root does not change

Checks:

- Graph root is driven by the selected file from the left Files panel
- Graph status shows `No graph data`

Actions:

1. Click a root file from the left Files panel first
2. Use the Graph search panel (magnifier icon) and set a root from results
3. Reload and retry

Note:

- Very large graphs can be truncated for performance. Reduce depth and choose a narrower root.

## 4) Go to Definition (`F12`) does not work or jumps somewhere unexpected

Checks:

- Caret is on an identifier token (not inside comments/strings)
- You are not in an inactive preprocessor branch
- Symbol hydration is complete (or at least not failed)

Actions:

1. Use `Ctrl/Cmd+Enter` (alternative) or the context menu action
2. Use Index to search the symbol and jump to its location
3. Click `Retry` and try again

Tip:

- Some browsers intercept `F12` for DevTools. `Ctrl/Cmd+Enter` is the quickest alternative.

## 5) I cannot edit in Workspaces

Checks:

- Mode selector is `Edit`
- Current file is a workspace file (not a built-in read-only file)

Action:

- Use `Localize To Workspace` for built-in files before editing.

## 6) Shared link does not reproduce expected state

Possible causes:

- URL got truncated or encoding was altered (messengers often shorten long URLs)
- Browser policy limits for very long URLs

Actions:

1. Re-share the original full URL (no truncation)
2. Use ZIP export/import when the workspace payload is too large

## 7) ZIP import/export behaves differently than expected

Checks:

- Workspaces imports only supported extensions (`.hlsl/.hlsli/.cginc/.shader/.urtshader/.compute/.txt`)
- Import prompts for extensions: make sure you selected the ones you expected

Important:

- Import overwrites existing files at the same path.
- Export ZIP strips the `Assets/` prefix inside the archive (e.g. `Assets/Shaders/Foo.hlsl` becomes `Shaders/Foo.hlsl`).
  - Import normalizes paths back under `Assets/`.

## 8) `Copy relative path` doesn’t look like expected

Explanation:

- In Workspaces, path copy uses `Assets/...` (recommended for includes).
- Built-in viewer files can copy a file-id style label like `<URP>/...` (reference identifier).

Action:

- If your goal is an include literal, Localize the file (or create it in Workspaces) and copy the path from the Workspaces tree.

## 9) Graph/Index navigation opens a wrong or unexpected location

Checks:

- Target file exists in the current manifest
- Locale route is consistent (`/ide` vs `/en/ide`, etc)

Actions:

1. Retry from the same locale route
2. Open the target file first from the Files panel, then run the jump again

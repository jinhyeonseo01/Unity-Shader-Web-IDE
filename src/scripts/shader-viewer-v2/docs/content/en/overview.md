---
title: IDE Overview
summary: Practical end-to-end usage flow across all IDE tabs
section: overview
order: 10
---

# IDE Overview

This IDE helps you explore Unity 6 URP/Core shader sources in the browser, then immediately try edits in the same UI via Workspaces.

- **Shader Viewer**: read-only reference browsing with definition/reference navigation
- **Workspaces**: a virtual `Assets/` tree for creating and editing files safely
- **Index**: project-wide symbol search (jump to definitions fast)
- **Graph**: visualize `#include` relationships to understand dependencies
- **Documents**: this user manual

## Start in 3 Minutes

1. Open `/ide` and select a sample file from the **Quick Start** tab.
2. Place the caret on an identifier (function/struct/macro) and use `F12` (Go to Definition) / `Shift+F12` (Find References).
3. If you want to edit, go to **Workspaces** and create a new file, or `Localize To Workspace` from a read-only file.
4. Use **Index** to search symbols and jump to their locations.
5. Use **Graph** to inspect include chains (pick a root from the left Files panel).
6. Use `Copy Link` for a reproducible URL, or `Copy Embed` for a paste-ready iframe.
7. Use `Export` to download the current file (or a workspace ZIP).

## What Each Page Is For

### Shader Viewer (Code)

- Browse built-in files in read-only mode.
- Optimized for reading and navigation (definition/reference/hover/signature).
- If you need to modify a built-in file, copy it into Workspaces first.

### Workspaces (Virtual Assets)

- A browser-based virtual filesystem rooted at `Assets/`.
- Create/move/duplicate files and folders, import/export ZIP, and share reproducible links.
- Editing is enabled only in `Edit` mode.

### Index (Symbol Search)

- Search project symbols (functions/types/macros/values).
- Designed for jumping to definitions quickly.

### Graph (Include Graph)

- Visualize `#include` relationships.
- Switch upstream/downstream and adjust depth to understand dependencies.

### Documents

- Built-in manual and FAQ pages.
- Use the search box to find documents quickly.

## Copy Link vs Copy Embed vs Export vs Copy Relative Path

- `Copy Link`
  - Copies a URL that reproduces the current view.
  - On Workspaces, the link can include a compressed workspace snapshot (large workspaces make longer URLs).
- `Copy Embed`
  - Copies a ready-to-paste `<iframe>` snippet that renders only the IDE code area.
  - The copied embed always uses `embed=code&embedMode=readonly`.
  - If the editor has a non-empty selection, the copied embed also includes `startLine` / `endLine` and shows only that selected line span.
  - The iframe height is estimated from the visible line span at copy time, then capped so large snippets scroll inside the iframe instead of growing forever.
  - On Workspaces, it includes the same compressed workspace snapshot as `Copy Link`; very large workspaces are better shared with `Export ZIP`.
- `Export`
  - Code page: download current file.
  - Workspaces page: download the whole workspace as ZIP.
  - Documents page: download the current doc as `.md`.
- `Copy relative path`
  - Copies an exact include path.
  - In Workspaces it copies `Assets/...`, which is the safest to paste into includes.

## Index Guide (Symbol Page)

1. Open **Index**.
2. Type part of a symbol name (case-insensitive).
3. Optionally narrow by kind (e.g. `function`, `struct`, `macro`).
4. Click the symbol name, position, or `Go to location` to jump into code.
5. If results are truncated, narrow the query or kind filter.

Tip:

- If you don’t know which file contains a symbol, Index is usually the fastest path.

## Graph Guide (Include Graph)

Graph expands include relationships from a selected root file.

### 1) Change the root

- On the Graph page, click a file in the left Files panel to set it as root.
- You can also set a node as root from inside the graph.
- Use the back/forward buttons to move through root history.

### 2) Search for a root

- Open the search panel (magnifier icon).
- Search by file path (e.g. `Lit.shader`, `ShadowCasterPass.hlsl`).
- Use type filters (Shader/HLSL/Compute) to narrow the list.

### 3) Control direction and depth

- Direction:
  - `Downstream`: root includes -> dependencies
  - `Upstream`: who includes the root
- Depth:
  - Higher depth expands farther.
  - Very large graphs can be truncated for performance. Lower depth and pick a narrower root.

### 4) Jump from nodes to code

- `Open in Shader Viewer` opens that file on the Code page.
- Common workflow: Graph -> pick a node -> jump into code.

### 5) When it gets noisy

- Use `Reset` to restore controls.
- Use Settings to tune layout forces (center/repel/link/radial, etc).
- You can temporarily remove nodes to declutter (the root cannot be removed).

## Reading Symbol Loading Status

- `Loading symbols...`: background hydration in progress.
- `Symbol load failed...`: cross-file IntelliSense can be limited.
- `Retry`: start hydration again.

## Save/Restore Rules

- Workspaces files and tree state are stored in browser storage (survive refresh in most cases).
- Open tabs / active tab / cursor position are stored as a session snapshot (restored within the same session).
- Deep links (`?file=&line=&col=`) and share payloads take priority over snapshots.

## Locale and Routing

- Use the top-right language selector to switch locale.
- The current page context (code/index/graph/docs) is preserved while switching routes.

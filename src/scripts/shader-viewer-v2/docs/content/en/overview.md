# IDE Overview

This IDE is designed for browsing Unity URP/Core shaders and testing edits in the browser.  
The core workflow is: `read-only reference analysis (Shader Viewer)` + `editable sandbox work (Workspaces)`.

## Start in 3 Minutes

1. Open `/ide` and click a file from the **Quick Start** tab.
2. Use `F12` / `Shift+F12` to inspect definitions and references.
3. Move to **Workspaces** if you need editing.
4. Use **Index** to search symbols and jump to source.
5. Use **Graph** to inspect include relationships.

## What Each Page Is For

- `Shader Viewer` (`/ide`)
- Read-only exploration of built-in project files
- Best for source reading and semantic navigation
- `Workspaces` (`/ide/workspaces`)
- Editable virtual `Assets` tree in browser
- File/folder management + ZIP import/export
- `Index` (`/ide/index`)
- Search schema 4.0 symbols by name/kind/detail/path
- Jump directly to source locations
- `Graph` (`/ide/graph`)
- Visual include relationship explorer
- Change graph root by selecting files on the left
- `Documents` (`/ide/docs`)
- Built-in user manual pages (this section)

## Recommended Usage Flow

1. **Read:** open built-in files in Shader Viewer
2. **Locate:** narrow targets with Index search
3. **Understand dependencies:** inspect include chains in Graph
4. **Experiment:** edit in Workspaces
5. **Share/Reproduce:** use Share link or ZIP export

## Understanding Status Indicators

- `Loading symbols...`: project symbol hydration in progress
- `Symbol load failed...`: cross-file IntelliSense is limited
- `Retry`: manually restart symbol hydration
- After hydration finishes: diagnostics and semantic tokens are refreshed

## Behavior Rules (User-facing)

- Lexical highlighting always exists.
- Semantic highlighting is applied only when symbol resolution is reliable.
- Built-in project files are read-only; edit in Workspaces.
- Preprocessor-heavy sections may look more conservative until symbols are fully resolved.

## Tabs, Restore, and Deep Links

- Code/Workspaces preserve:
- opened tabs
- active tab
- per-file cursor position
- Returning to those pages restores the snapshot.
- Explicit deep links (`?file=&line=&col=`) and workspace share payloads take priority.

## Locale and Routing

- You can switch language from the top-right selector.
- The current page context (code/index/graph/docs) is preserved while switching locale routes.

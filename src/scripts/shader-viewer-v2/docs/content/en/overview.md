# IDE Overview

Shader Viewer V2 runs on `/ide` routes and provides a unified web IDE for URP/Core shader exploration and editing workflows.

## Runtime Surfaces

- `Shader Viewer` (`/ide`, `/en/ide`): read-only exploration of built-in project files
- `Workspaces` (`/ide/workspaces`, `/en/ide/workspaces`): editable virtual `Assets` project
- `Documents` (`/ide/docs`, `/en/ide/docs`): markdown-based built-in help docs

## What Each Page Is For

- Shader Viewer
  - Starts with a Quick Start tab and curated `.shader/.hlsl/.compute` shortcuts.
  - Optimized for navigation features such as definition, references, hover, and signatures.
- Workspaces
  - In-browser virtual filesystem with `Assets` root.
  - Supports create/edit/move/delete and relative include resolution between virtual files.
- Documents
  - Renders physical markdown sources from `src/scripts/shader-viewer-v2/docs/content/<locale>/*.md`.

## Architecture at a Glance

```text
Monaco(Main Thread)
  -> Worker RPC
  -> Language Service Core
     -> ShaderLab Router
     -> HLSL Parser + Semantic IR
     -> Query Engine
```

- Main thread handles UI state, tabs/panels, and Monaco provider wiring.
- Worker handles semantic analysis and language features.

## IntelliSense and Highlighting Behavior

- Lexical highlighting is always the baseline.
- Semantic overlays apply only when symbol/binding resolution is reliable.
- Preprocessor branch state is tracked and reflected in semantic modifiers.
- Project symbols are hydrated in background; once hydration completes, diagnostics and semantic tokens are refreshed.

## Tab and Restore Policy

- Code/Edit routes keep a temporary `sessionStorage` snapshot:
  - open tabs
  - active tab
  - per-file cursor position
- Returning through feature navigation restores that snapshot.
- Explicit deep-link (`?file=&line=&col=`) or workspace share payload takes precedence over restored state.

## Panels and Navigation

- Left panel
  - Shader Viewer/Workspaces: file explorer (tree in Workspaces)
  - Documents: sitemap
- Right panel
  - Outline: current file symbols
  - Status: file state, symbol hydration status, diagnostics context

## URL and Sharing

- `file`, `line`, `col` query params can place the initial cursor.
- Locale switching keeps the active workbench route context.
- Workspaces can be shared with compressed payload links for reproducible state.

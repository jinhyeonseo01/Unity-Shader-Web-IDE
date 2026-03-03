---
title: Shader Viewer V2 IntelliSense Spec
description: Canonical architecture and contracts for Worker-based IDE runtime (schema 3.0).
updated: 2026-03-04
spec_version: 3
---

# Shader Viewer V2 IntelliSense Spec

Scope: `src/scripts/shader-viewer-v2/**` runtime + generated `viewer-v2/**` contracts.  
Non-scope: v1 viewer bootstrap.

## 1. Runtime Surfaces

- Korean:
  - `/ide/` (Shader Viewer, read-only)
  - `/ide/workspaces/` (Workspaces, editable)
  - `/ide/docs/` (Documents)
- English:
  - `/en/ide/`
  - `/en/ide/workspaces/`
  - `/en/ide/docs/`
- Legacy `/viewer-v2` routes redirect to `/ide`.

## 2. Architecture

```text
Monaco Main Thread
  -> Worker RPC
  -> Language Service Core
     -> ShaderLab Scope Router
     -> HLSL Parser + Semantic IR
     -> Domain Index + Context Router
     -> Resolver API
```

## 3. Responsibility Split

### 3.1 Main Thread (`bootstrap.ts`, `ui/*`, `state/*`)

- Render IDE layout/tabs/panels.
- Keep document/workspace UI state.
- Bridge Monaco providers to worker RPC.
- Show diagnostics/markers and loading status.
- Manage share/export/import/session UX.
- Resolve v2 UI text via single key catalog: `src/scripts/shader-viewer-v2/i18n.ts`.

### 3.2 Worker (`worker/**`)

- Open/update/close documents.
- Parse + semantic indexing.
- Domain-aware query routing.
- Resolve completion/hover/definition/reference/signature/symbol/diagnostics.
- Emit diagnostics notifications.

## 4. Parsing Model

### 4.1 ShaderLab Router

- Extract embedded blocks:
  - `HLSLPROGRAM/ENDHLSL`
  - `HLSLINCLUDE/ENDHLSL`
  - `CGPROGRAM/ENDCG`
  - `CGINCLUDE/ENDCG`
- Build `blockMap` + `sourceMap`.
- Route host cursor positions to embedded HLSL contexts.

### 4.2 HLSL Parsing/Semantic

- Primary path: AST-first parser adapter.
- Semantic IR core:
  - `TypeRef`
  - `Binding`
  - `ScopeGraph`
  - `StructRegistry`
  - `SemanticUse`
- Preprocessor state (include/define/active-branch) is part of semantic context.

### 4.3 Failure Policy

- Parser failure => document-level `token-only degraded mode`.
- Degraded mode behavior:
  - keep lexical highlight
  - keep basic file navigation/search
  - return limited IntelliSense with reason codes

## 5. Domain Index + Context Router

Separated indexes (no cross-domain ranking):

- `MacroIndex`
- `IncludeIndex`
- `TypeIndex`
- `ValueIndex`
- `LexicalSet` (keyword/type/intrinsic baseline)

Context router output kinds:

- `IncludeLiteral`
- `Directive`
- `TypePos`
- `ValuePos`
- `MemberAccess`
- `Attribute`
- `SemanticSlot`

Query rule: route first, then resolve only in routed domain(s).

## 6. Resolver API Contract

Providers must call resolver APIs only (no direct raw symbol scans):

- `resolveCompletions(queryContext)`
- `resolveDefinition(queryContext)`
- `resolveReferences(queryContext)`
- `resolveHover(queryContext)`
- `resolveSignatureHelp(queryContext)`
- `resolveDocumentSymbols(docId)`
- `resolveDiagnostics(docId)`

Member completion (`a.b.c`) must be chain-resolved by type transitions through `StructRegistry`.

## 7. Runtime Data Contract (Schema 3.0)

Root: `book/public/generated/<version>/viewer-v2/**`

### 7.1 `manifest.json`

Required fields:

- `schemaVersion: "3.0"`
- `files[]`
- `includeGraph[]`
- `languageCatalogPath`
- `domainIndexPaths` (`macro/include/type/value`)
- `typeTablePaths[]`
- `bindingTablePaths[]`

### 7.2 Domain/Type/Binding Chunks

- `domains/*-index.json` + `domains/*-*.json`
- `types/type-table-index.json` + `types/type-table-*.json`
- `bindings/binding-table-index.json` + `bindings/binding-table-*.json`

Chunking target: ~1MB, stable ordering for low git churn.

## 8. RPC Contract

Requests:

- `configureProject`
- `openDocument`, `updateDocument`, `closeDocument`
- `getCompletions`, `getHover`, `getDefinitions`, `getReferences`
- `getSignatureHelp`, `getDocumentSymbols`, `getDiagnostics`
- `getSemanticTokens`
- `mapHostToEmbedded`, `mapEmbeddedToHost`

Notifications:

- `publishDiagnostics`

## 9. Viewer/Workspaces Contract

- Viewer (`/ide`) is read-only.
- Workspaces (`/ide/workspaces`) is editable virtual project mode.
- Editor mode selection uses a toolbar list UI (`View` / `Edit`) instead of a toggle button.
- Workspaces route initializes in edit mode and re-applies editability after model switches (no initial view-mode flash).
- If no editor tab is open on Shader Viewer page, show a quick-start surface (`# 시작하기`/`# Getting Started`) with representative `.shader`/`.hlsl`/`.compute` file actions.
- Quick-start surface layout uses vertical category sections with horizontally arranged file-action buttons.
- Files panel on Shader Viewer page includes a quick-start virtual section at top for opening representative files.
- Workspaces extends project symbols with virtual files; built-in viewer symbols remain available.
- Root virtual folder name is `Assets`.
- Workspace include resolution supports relative paths between virtual files.
- Workspace include literal definition should also resolve to viewer/project files via include-literal fallback matching.
- Documents (`/ide/docs`) markdown content is sourced from physical files:
  - `src/scripts/shader-viewer-v2/docs/content/<locale>/*.md`
  - runtime catalog maps metadata (`docId/title/summary`) to those markdown files.

## 10. Highlighting Policy

- Lexical-first baseline for keywords/types/intrinsics/directives.
- Semantic tokens only for reliable identifier categories (decl/use/member/call).
- No semantic token override on preprocessor lines or comments.
- Comment context suppresses hover/completion/definition/reference/signature.
- In Workspaces `Edit` mode, diagnostics markers remain visible even when the active file is read-only.

## 10.1 Editor Context Menu Positioning

- On Monaco editor right-click over code, cursor position must sync to clicked token position before context-menu actions run.
- This guarantees `Go to Definition` / `Find References` from context menu resolve the clicked symbol, not stale caret position.
- Definition/reference providers must treat unresolved targets as partial failures and keep returning remaining valid locations.

## 11. Minimal Invariants

1. v1 runtime/outputs remain isolated and unaffected.
2. Worker state is document-version aware; stale updates must not overwrite newer versions.
3. Include graph and preprocessor active-branch must participate in definition/completion filtering.
4. Schema 3.0 paths are canonical for v2 runtime.
5. Deep-link query `file` + `line` + `col` must position Monaco cursor to the requested location on initial load.
6. On tab switch and file-id remap (move/rename), runtime must keep URL `?file=` synced with current editor file.

## 12. Generation/Validation Entry Points

- `tools/generate-shader-viewer-index-v2.mjs`
- `tools/verify-shader-viewer-index-v2.mjs`
- `tools/collect-unity-language-catalog.mjs`

See `tools/GENERATION_SCRIPTS_SPEC.md` for pipeline-level contracts.

## 13. UI i18n Contract (v2)

- v2 runtime UI strings are key-based and centralized in one source file:
  - `src/scripts/shader-viewer-v2/i18n.ts`
- Locale-aware text must be read through `getViewerV2Text(locale, key, params?)`.
- Context menu labels and toolbar/workspace action button labels must follow selected locale route (`/ide/*` vs `/en/ide/*`).
- Language switch navigation must use relative route transitions (same host), not canonical absolute origin jumps.
- Non-editor UI font uses locale-aware UI font policy (`data-svv2-locale`), while Monaco code editor text remains code font.

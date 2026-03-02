---
title: Generation Script Spec (AI-Friendly)
description: Machine-readable behavior spec for tools generation scripts (mjs-only).
updated: 2026-02-20
spec_version: 3
---

# Generation Script Spec (AI-Friendly)

This file is the source-of-truth for generation behavior in `tools/`.

Policy:
- Canonical implementations are `*.mjs` scripts.
- `*.ps1` generation wrappers were removed; use Node entrypoints directly.
- Generated outputs (`book/generated/**`, `book/public/generated/**`, `dist/**`) are artifacts, not source-of-truth.

## Path Tokens

- `<repoRoot>`: repository root (`Learning-Modern-Unity-Shaders`)
- `<projectRoot>`: value of `--unity-project-root`
- `<versionDir>`: version directory (default pattern: `urp-<version>`)

## Inventory

| path | role | type |
|---|---|---|
| `tools/generate-all.mjs` | full pipeline orchestration | entrypoint |
| `tools/generate-urp-hlsl-code-pages.mjs` | per-file code viewer docs generation | entrypoint |
| `tools/generate-urp-hlsl-symbol-index.mjs` | function/struct/macro/include index generation | entrypoint |
| `tools/generate-urp-hlsl-xref.mjs` | key symbol definition/reference xref generation | entrypoint |
| `tools/generate-urp-lit-map.mjs` | Lit.shader include/pass map generation | entrypoint |
| `tools/generate-shader-viewer-index.mjs` | viewer runtime JSON generation | entrypoint |
| `tools/collect-unity-language-catalog.mjs` | URP/Core keyword/extension/definition catalog generation for Viewer V2 | entrypoint |
| `tools/generate-shader-viewer-index-v2.mjs` | viewer-v2 runtime JSON generation (manifest/files/domain-index/type-table/binding-table) | entrypoint |
| `tools/verify-shader-viewer-index-v2.mjs` | viewer-v2 runtime JSON validation | entrypoint |
| `tools/_lib/generated-pipeline-config.mjs` | generated pipeline config loading/helpers | library |
| `tools/_lib/generated-pipeline-context.mjs` | package resolution context + versionDir resolution | library |
| `tools/_lib/package-resolve.mjs` | Unity package embedded/cache resolver | library |
| `tools/_lib/hlsl-intrinsics.mjs` | canonical HLSL intrinsic list + builtin doc seed | library |
| `tools/_lib/generated-code-nav.mjs` | alias/path/anchor/link helpers | library |
| `tools/_lib/hlsl-parse.mjs` | shared HLSL parsing helpers | library |

## Call Graph (Canonical)

- `tools/generate-all.mjs`
  - `tools/generate-urp-hlsl-code-pages.mjs`
  - `tools/generate-urp-lit-map.mjs` (twice: stable + versioned)
  - `tools/generate-urp-hlsl-symbol-index.mjs`
  - `tools/generate-urp-hlsl-xref.mjs`
  - `tools/generate-shader-viewer-index.mjs`
  - `tools/generate-shader-viewer-index-v2.mjs`

## Canonical Scripts

### `tools/generate-all.mjs`

```yaml
kind: entrypoint
purpose: Run full URP/Core generation pipeline and refresh generated README + graph-view docs.
parameters:
  - name: --unity-project-root
    default: "."
reads:
  - tools/generated-pipeline.config.json
  - package sources under <projectRoot>/Packages/* or <projectRoot>/Library/PackageCache/*
writes:
  - <repoRoot>/book/generated/urp-lit-map.md
  - <repoRoot>/book/generated/<versionDir>/urp-lit-map.md
  - <repoRoot>/book/generated/<versionDir>/symbols/*
  - <repoRoot>/book/generated/<versionDir>/xref/lit-key-symbols.md
  - <repoRoot>/book/generated/<versionDir>/code/*
  - <repoRoot>/book/generated/graph-view/index.md
  - <repoRoot>/book/i18n/en/generated/graph-view/index.md
  - <repoRoot>/book/generated/README.md
  - <repoRoot>/book/public/generated/<versionDir>/viewer/*
failure_mode:
  - throws when required URP package root is missing
idempotency:
  - deterministic overwrite for same inputs
```

### `tools/generate-urp-hlsl-code-pages.mjs`

```yaml
kind: entrypoint
purpose: Generate per-file Shader Code Viewer markdown pages and code index.
parameters:
  - name: --unity-project-root
    default: "."
  - name: --output-dir
    default: <repoRoot>/book/generated/<versionDir>/code
notes:
  - rewrites stale old code docs to fallback pages
  - writes legacy anchors for symbol deep-links
```

### `tools/generate-urp-hlsl-symbol-index.mjs`

```yaml
kind: entrypoint
purpose: Generate markdown symbol indices for URP/Core HLSL and shader files.
parameters:
  - name: --unity-project-root
    default: "."
  - name: --output-dir
    default: <repoRoot>/book/generated/<versionDir>/symbols
writes:
  - functions.md
  - structs.md
  - macros.md
  - includes.md
  - files.md
  - shader-files.md
  - compute-files.md
notes:
  - parses embedded HLSL blocks in .shader files only
```

### `tools/generate-urp-hlsl-xref.mjs`

```yaml
kind: entrypoint
purpose: Generate cross-reference markdown for key symbols.
parameters:
  - name: --unity-project-root
    default: "."
  - name: --symbols
    default: built-in lit symbol list
  - name: --max-refs-per-symbol
    default: 30
  - name: --output-path
    default: <repoRoot>/book/generated/<versionDir>/xref/lit-key-symbols.md
notes:
  - uses ripgrep if available, fallback to in-process scan
```

### `tools/generate-urp-lit-map.mjs`

```yaml
kind: entrypoint
purpose: Generate Lit.shader include map, pass/lightmode summary, and key symbol definition map.
parameters:
  - name: --unity-project-root
    default: "."
  - name: --output-path
    default: book/generated/urp-lit-map.md
```

### `tools/generate-shader-viewer-index.mjs`

```yaml
kind: entrypoint
purpose: Generate runtime JSON index/chunks used by Shader Viewer and Reference Graph.
writes:
  - <repoRoot>/book/public/generated/<versionDir>/viewer/manifest.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer/files/*.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer/symbols/symbol-index.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer/symbols/symbol-*.json
notes:
  - symbol-index.json includes buildVersion (local time, minute precision)
  - manifest `builtinDocs.intrinsics`는 `tools/_lib/hlsl-intrinsics.mjs` 기준으로 생성됨
  - manifest `shaderPassRanges[fileId]`는 shaderlab `outline.kind === "pass"` range에서 생성됨
  - `shaderPassRanges`가 비어 있는 구 데이터는 런타임에서 include line 기반 추론 fallback 경로를 사용함
```

### `tools/collect-unity-language-catalog.mjs`

```yaml
kind: entrypoint
purpose: Collect Unity shader-related extensions/keywords/definitions from URP/Core packages and emit Viewer V2 language catalog JSON.
parameters:
  - name: --unity-project-root
    default: "."
  - name: --version-dir
    default: "" # when omitted, all generated urp-* version dirs
writes:
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/language-catalog.json
notes:
  - merges curated baseline with package scan results
  - baseline `hlsl.types` includes scalar/vector/matrix families (`float4`, `half3x3`, `min16*`) and common resource/object types
  - keeps required keywords (`in/out/inout/uniform`, `[fastopt]`, `[unroll]`, pragma directives, semantics) even if package frequency is low
  - extracts only line-leading attribute blocks (`^[ ... ]`) to avoid false positives from array indexing
  - classifies attributes with HLSL/property allowlists + `Properties` block context
```

### `tools/generate-shader-viewer-index-v2.mjs`

```yaml
kind: entrypoint
purpose: Generate Viewer V2 runtime JSON (manifest/files/domain-index/type-table/binding-table) with schema 3.0 + semantic enrichment.
parameters:
  - name: --unity-project-root
    default: "."
  - name: --version-dir
    default: "" # when omitted, all generated urp-* version dirs
reads:
  - <repoRoot>/book/public/generated/<versionDir>/viewer/manifest.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer/files/*.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer/symbols/*.json # legacy bootstrap symbols
writes:
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/manifest.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/files/*.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/domains/*-index.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/domains/*-*.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/types/type-table-index.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/types/type-table-*.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/bindings/binding-table-index.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/bindings/binding-table-*.json
  - <repoRoot>/book/public/generated/<versionDir>/viewer-v2/language-catalog.json
notes:
  - writes `ViewerManifestV2` schema `3.0` with `domainIndexPaths`, `typeTablePaths`, `bindingTablePaths`
  - chunk planner targets ~1MB (`chunkTargetBytes=1048576`) and keeps stable ordering to reduce git churn
  - legacy `symbolTablePath` fallback is removed in schema 3.0
  - enriches symbol kinds with V2 fields (`scopeId`, `containerSymbolId`, `overloadGroupId`, `signatureHash`, `stageMask`, `sourceKind`)
  - parses file source (hlsl/embedded hlsl) to add missing semantic declarations (`parameter`, `variable`, `field`) and merges with legacy symbol chunks
  - emits optional schema extensions: `symbols[*].typeRefId`, `types[*].qualifiedKey/sourceFileId/sourceScopeId`, `bindings[*].containerBindingId`
```

### `tools/verify-shader-viewer-index-v2.mjs`

```yaml
kind: entrypoint
purpose: Validate Viewer V2 manifest/file payload/domain-index/type-table/binding-table integrity.
checks:
  - required paths exist (`manifest`, `domain-index/chunks`, `type-table`, `binding-table`, `language-catalog`, `files`)
  - domain symbol/reference totals match merged chunk totals
  - type/binding count totals match merged chunk totals
  - binding `typeRefId` must resolve in merged type tables
  - required binding decl kinds must exist (`function/include/macro/type`; `urp-17.3.0` adds `local/param/field/global`)
  - file payload symbol linkage shape is valid
```

## Recommended Commands

- Full pipeline:
  - `node tools/generate-all.mjs --unity-project-root .`
- Package script:
  - `pnpm gen:all`
- Viewer-only JSON refresh:
  - `pnpm gen:shader-viewer-index`
- Viewer V2 JSON refresh:
  - `pnpm gen:shader-viewer-index-v2`
- Viewer V2 catalog-only refresh:
  - `pnpm gen:unity-language-catalog`

## Invariants

- `manifest.json` is global viewer index (files/includeGraph/symbol chunk hints).
- `manifest.includeGraph` entries may include `kind`, `languageContext`, `range` metadata for graph/runtime context.
- `manifest.shaderPassRanges` is optional and stores per-shader pass line ranges for V2 sector mapping.
  - shape: `Record<fileId, Array<{ name, startLine, endLine }>>`
- `viewer/symbols/symbol-index.json` is symbol-chunk index with `buildVersion` for cache validation.
- `viewer-v2/manifest.json` is the Worker LS runtime index for Viewer V2 (schema 3.0).
- `viewer-v2/language-catalog.json` is canonical token/keyword/extension/definition contract for Viewer V2.
- `viewer-v2/domains/*-index.json` are canonical domain index manifests (macro/include/type/value).
- `viewer-v2/domains/*-*.json` are canonical domain symbol/reference chunks.
- `viewer-v2/types/type-table-index.json` and `type-table-*.json` are canonical TypeRef chunks.
- `viewer-v2/bindings/binding-table-index.json` and `binding-table-*.json` are canonical Binding chunks.
- Reference Graph uses `manifest.json` and includeGraph, not symbol chunks.
- Shader Viewer V2 loading uses domain/type/binding indexes + chunks with Cache API/TTL/buildVersion checks.

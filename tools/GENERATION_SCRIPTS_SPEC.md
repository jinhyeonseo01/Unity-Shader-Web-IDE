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

## Recommended Commands

- Full pipeline:
  - `node tools/generate-all.mjs --unity-project-root .`
- Package script:
  - `pnpm gen:all`
- Viewer-only JSON refresh:
  - `pnpm gen:shader-viewer-index`

## Invariants

- `manifest.json` is global viewer index (files/includeGraph/symbol chunk hints).
- `manifest.includeGraph` entries may include `kind`, `languageContext`, `range` metadata for graph/runtime context.
- `manifest.shaderPassRanges` is optional and stores per-shader pass line ranges for V2 sector mapping.
  - shape: `Record<fileId, Array<{ name, startLine, endLine }>>`
- `viewer/symbols/symbol-index.json` is symbol-chunk index with `buildVersion` for cache validation.
- Reference Graph uses `manifest.json` and includeGraph, not symbol chunks.
- Shader Viewer symbol loading uses `symbol-index.json` + chunks with Cache API/TTL/buildVersion checks.

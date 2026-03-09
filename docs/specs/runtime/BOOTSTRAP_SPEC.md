---
title: Shader Viewer v1 Bootstrap Spec
description: Runtime contract for src/scripts/shader-viewer/bootstrap.ts.
updated: 2026-03-09
spec_version: 3
---

# Shader Viewer v1 Bootstrap Spec

Scope: `src/scripts/shader-viewer/bootstrap.ts` only.  
Non-scope: index generation, parser internals, v2 IDE worker pipeline.

## 1. Runtime Entry

- Entry function mounts elements with `data-shader-viewer-root`.
- Required dataset:
  - `data-viewer-version`
- Optional dataset:
  - `data-file-id`
  - `data-initial-files-collapsed`
  - `data-initial-outline-collapsed`

## 2. Runtime Inputs

- Manifest: `/generated/<version>/viewer/manifest.json`
- File payloads: `/generated/<version>/viewer/files/*.json`
- Symbol chunks:
  - primary index: `/generated/<version>/viewer/symbols/symbol-index.json`
  - chunk files from index `chunks[].path`

## 3. Bootstrap Sequence

1. Validate root dataset.
2. Load Monaco + register shader languages.
3. Load manifest.
4. Resolve symbol chunk context (index/chunks/buildVersion).
5. Load symbol chunks (cache-aware).
6. Build UI shell + editor.
7. Index symbols/references/includes into in-memory maps.
8. Register Monaco providers (hover/definition/reference/document symbols).
9. Resolve initial file and initial navigation target.
10. Bind interactions (F12, refs, history, search, panel toggles).

## 4. State Model (Minimal)

- File/model cache:
  - `fileCache`, `modelByFileId`, pending-load maps
- Symbol/reference indexes:
  - by id, by name, by file, by symbol
- UI state:
  - current file/symbol
  - panel collapsed state + widths
  - nav back/forward/current

## 5. Cache Policy

- Cache store: `shader-viewer.symbol-table.v1`
- TTL: 1 hour
- Revalidate via `symbol-index.json` + `buildVersion`
- If cache API unavailable or failed: network fallback

## 6. URL/Navigation Contract

- Deep-link query keys: `file`, `line`, `col`, `symbol`, `ref`, `svnav`
- Initial navigation priority:
  1. `ref + symbol`
  2. `symbol`
  3. `line/col`
  4. legacy hash anchor
- Runtime browsing keeps clean path; share action emits full query URL.

## 7. Invariants

1. Coordinates are 1-based line/column.
2. `fileId` must match manifest canonical ids.
3. Include/definition/reference resolution must map to valid Monaco URI.
4. File/model/symbol loading must dedupe concurrent requests.
5. v1 viewer remains read-only.

## 8. Related Specs

- v2 worker IDE: `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- generation contracts: `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
- reference graph runtime: `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`

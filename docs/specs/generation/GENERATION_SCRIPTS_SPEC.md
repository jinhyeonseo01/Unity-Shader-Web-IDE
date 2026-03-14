---
title: Generation Scripts Spec
description: Canonical generation pipeline, shared config, and validation contracts for tools/*.mjs.
updated: 2026-03-14
spec_version: 11
---

# Generation Scripts Spec

This document defines structural contracts for the supported generation pipeline and the shared config that drives it.

## 1. Global Policy

- Canonical generators are `tools/*.mjs`.
- Supported generated outputs are artifacts, not source-of-truth:
  - `book/public/generated/**`
  - `dist/**`
- Public markdown docs under `book/generated/**` are retired and are not part of the supported generation surface.
- One-off maintenance helpers may exist under `tools/manual/**`, but they are not part of the supported build/dev pipeline.

## 2. Shared Pipeline Config

Shared config file:

- `tools/generated-pipeline.config.json`

Consumed by active pipeline scripts:

- `tools/generate-all.mjs`
- `tools/generate-shader-viewer-index-v2.mjs`
- `tools/verify-shader-viewer-index-v2.mjs`
- `tools/collect-unity-language-catalog.mjs`

Main fields:

- `publicGeneratedRoot`: JSON/static output root (default: `book/public/generated`)
- `versionPrefix`: generated version directory prefix (default: `urp-`)
- `versionDirPattern`: version directory match regex for index/verify scripts
- `packages`: package definitions used for source scanning and alias mapping
  - `scope`
  - `alias`
  - `packageName`
  - `required`
  - `sourceSubdirs`
  - `isPrimary`

## 3. Pipeline Entrypoints

- Full supported pipeline:
  - `tools/generate-all.mjs`
  - thin wrapper around v2 generation + verification
- v2 runtime JSON (schema 4.0):
  - `tools/generate-shader-viewer-index-v2.mjs`
- v2 catalog:
  - `tools/collect-unity-language-catalog.mjs`
- v2 validation:
  - `tools/verify-shader-viewer-index-v2.mjs`

Manual one-off helpers:

- live under `tools/manual/**`
- are not wired into `package.json` build/dev entrypoints

Build/preview contract:

- `pnpm build` must refresh `viewer-v2` generated payloads before Astro copies `book/public/**` into `dist/**`.
- `pnpm preview` must serve the already built `dist/**` output only and must not mutate source generated artifacts under `book/public/generated/**`.

## 4. Required Inputs

- Unity package source roots:
  - `Packages/com.unity.render-pipelines.universal`
  - `Packages/com.unity.render-pipelines.core`
- If missing, apply fallback policy:
  - `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`

## 5. Output Contracts (Minimal)

### 5.1 Viewer v2 (Schema 4.0)

`book/public/generated/<version>/viewer-v2/**`

- stable live-root files:
  - `manifest.json`
  - `language-catalog.json`
- clean-rebuild bootstrap inputs:
  - `files/*.json`
  - `domains/*-index.json`, `domains/*-*.json`
  - `types/type-table-index.json`, `types/type-table-*.json`
  - `bindings/binding-table-index.json`, `bindings/binding-table-*.json`
- manifest-advertised build payloads:
  - `builds/<encoded-buildVersion>/files/*.json`
  - `builds/<encoded-buildVersion>/domains/*-index.json`, `builds/<encoded-buildVersion>/domains/*-*.json`
  - `builds/<encoded-buildVersion>/types/type-table-index.json`, `builds/<encoded-buildVersion>/types/type-table-*.json`
  - `builds/<encoded-buildVersion>/bindings/binding-table-index.json`, `builds/<encoded-buildVersion>/bindings/binding-table-*.json`

Chunking target: about 1MB per chunk with stable ordering.

Publish contract:

- `viewer-v2/files/*.json` plus flat-root `domains/`, `types/`, and `bindings/` payloads are the canonical clean-rebuild bootstrap inputs for `tools/generate-shader-viewer-index-v2.mjs`.
- `viewer-v2/builds/**` is publish output and reusable cache only; clean deploy must not require any preexisting build subtree.
- `tools/generate-shader-viewer-index-v2.mjs` must write a complete sibling staging tree first, then publish into the stable live root through `builds/<encoded-buildVersion>/...` plus manifest-last commit.
- Live `viewer-v2/` output must not expose a new `manifest.json` until the corresponding build subtree is fully present.
- Generation must reconstruct `manifest.files` from flat bootstrap file payloads and must rebuild `includeGraph` from payload source content instead of copying a previous live manifest as the single source of truth.
- Empty publish is a hard contract violation:
  - generator must fail if bootstrap file payloads are missing
  - generator must fail if bootstrap domain payloads are unreadable from both current-build and flat-root sources
  - generator must fail if bootstrap type or binding tables are unreadable from both current-build and flat-root sources
  - generator must fail if the resulting manifest would publish `files.length === 0`
- Stable-root publish order is normative:
  1. create a sibling staging root such as `viewer-v2.__staging__*`
  2. write the full next build tree into staging
  3. copy or rename the staged build subtree into the stable live root under `viewer-v2/builds/<encoded-buildVersion>/...`
  4. prune stale build subtrees that are no longer retained
  5. replace `viewer-v2/manifest.json` last through temp-write + atomic rename
  6. remove the staging root after a successful publish
- The loader/runtime may continue reading the old manifest + old build subtree until the final manifest replacement; partial mixed-build trees must not become visible through the manifest-advertised paths.

## 6. Required Commands

- Full refresh:
  - `node tools/generate-all.mjs --unity-project-root .`
  - or `pnpm gen:all`
- v2 refresh only:
  - `pnpm gen:shader-viewer-index-v2`
- v2 verify:
  - `pnpm check:shader-viewer-index-v2`
- v2 intellisense consistency check:
  - `pnpm check:intellisense-v2`

## 7. Invariants

1. `manifest.json` is the global runtime index.
2. v2 runtime consumes schema `4.0` contracts from `viewer-v2/**`.
3. Validation must run after generation before deploy.
4. Shared config changes must keep generator and validator expectations aligned.
5. Supported runtime contracts must not imply navigable public generated-code/doc pages.
6. Generated schema-4.0 symbols must emit canonical `symbolId` plus derived `symbolKey`; `symbolKey` is a stable lookup key, not a replacement for canonical relational identity.
7. Generated callable symbols keep `signatureHash` as the schema-4.0 overload identity, and generated callable references should mirror that identity through `resolvedOverloadKey` alongside `resolvedSymbolId`.
8. Generator call resolution for fallback semantic scan must share the same callable winner contract as the interactive worker and runtime parser for recoverable same-line callsites:
   - `tools/generate-shader-viewer-index-v2.mjs` imports `src/scripts/shader-viewer-v2/shared/callable-ranking-core.js`
   - fallback callable refs use the shared same-arity tuple `argCountPenalty -> strongMismatchCount -> unknownEvidenceCount -> numericConversionCost -> scopeDistance -> locality -> lineDistance -> symbolId`
   - `resolvedOverloadKey` must continue to mirror the chosen callable symbol's `signatureHash`
9. Generated binding tables keep `bindingId` as the canonical binding identifier and should continue to serialize the current `bind:${symbolId}` pattern unless a later schema version changes that contract explicitly.
10. Runtime-only synthetic namespaces such as `sym:include-target:*`, `include-target:*`, `field:${symbolId}`, and `use:${refId}` must not be serialized into persisted `viewer-v2/**` outputs.
11. Every file written during one `viewer-v2` generation run must share the same single-run `buildVersion`.
12. `buildVersion` must be run-unique at better than minute precision; full ISO timestamp with milliseconds is the current canonical default.
13. `generatedAt` and the derived `buildVersion` for one generation run must be computed once and reused consistently across manifest, domain indexes/chunks, type tables, binding tables, and per-file payloads for that publish.
14. Validation must reject any `viewer-v2` publish where `manifest.files[*].filePath` does not exist in the emitted build subtree.
15. `pnpm check:intellisense-v2` must continue to include a synthetic clean-deploy regeneration guard that removes `viewer-v2/builds/**` and proves the generator can rebuild a non-empty manifest from flat-root bootstrap inputs alone.

## 8. Maintenance Notes

1. When moving this pipeline to another project, copy `tools/generated-pipeline.config.json` first.
2. Adjust `packages`, `versionPrefix`, and `versionDirPattern` before running generators.
3. If a package root is missing, apply the fallback policy before generation.
4. Keep config consumers and this spec in sync when generator entrypoints change.
5. Move non-pipeline maintenance scripts under `tools/manual/**` rather than mixing them into supported generator entrypoints.

## 9. Operational Playbooks

Task-level recipes/checklists are kept in:

- `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`

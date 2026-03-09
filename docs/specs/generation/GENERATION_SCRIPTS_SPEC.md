---
title: Generation Scripts Spec
description: Canonical generation pipeline, shared config, and validation contracts for tools/*.mjs.
updated: 2026-03-09
spec_version: 5
---

# Generation Scripts Spec

This document defines structural contracts for the generation pipeline and the shared config that drives it.

## 1. Global Policy

- Canonical generators are `tools/*.mjs`.
- Generated outputs are artifacts, not source-of-truth:
  - `book/generated/**`
  - `book/public/generated/**`
  - `dist/**`

## 2. Shared Pipeline Config

Shared config file:

- `tools/generated-pipeline.config.json`

Consumed by:

- `tools/generate-all.mjs`
- `tools/generate-shader-viewer-index.mjs`
- `tools/verify-shader-viewer-index.mjs`
- `tools/generate-urp-hlsl-symbol-index.mjs`
- `tools/generate-urp-hlsl-xref.mjs`
- `tools/generate-urp-lit-map.mjs`

Main fields:

- `generatedRoot`: markdown output root (default: `book/generated`)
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

- Full pipeline:
  - `tools/generate-all.mjs`
- v2 runtime JSON (schema 4.0):
  - `tools/generate-shader-viewer-index-v2.mjs`
- v2 catalog:
  - `tools/collect-unity-language-catalog.mjs`
- v2 validation:
  - `tools/verify-shader-viewer-index-v2.mjs`

Related docs generation:
- `generate-urp-hlsl-symbol-index.mjs`
- `generate-urp-hlsl-xref.mjs`
- `generate-urp-lit-map.mjs`

## 4. Required Inputs

- Unity package source roots:
  - `Packages/com.unity.render-pipelines.universal`
  - `Packages/com.unity.render-pipelines.core`
- If missing, apply fallback policy:
  - `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`

## 5. Output Contracts (Minimal)

### 5.1 v2 Viewer (Schema 4.0)

`book/public/generated/<version>/viewer-v2/**`

- `manifest.json`
- `language-catalog.json`
- `files/*.json`
- `domains/*-index.json`, `domains/*-*.json`
- `types/type-table-index.json`, `types/type-table-*.json`
- `bindings/binding-table-index.json`, `bindings/binding-table-*.json`

Chunking target: about 1MB per chunk with stable ordering.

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

1. `manifest.json` is global runtime index.
2. v2 runtime consumes schema `4.0` contracts from `viewer-v2/**`.
3. Validation must run after generation before deploy.
4. Shared config changes must keep generator and validator expectations aligned.

## 8. Migration / Maintenance Notes

1. When moving this pipeline to another project, copy `tools/generated-pipeline.config.json` first.
2. Adjust `packages`, `versionPrefix`, and `versionDirPattern` before running generators.
3. If a package root is missing, apply the fallback policy before generation.
4. Keep config consumers and this spec in sync when generator entrypoints change.

## 9. Operational Playbooks

Task-level recipes/checklists are moved to:
- `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`

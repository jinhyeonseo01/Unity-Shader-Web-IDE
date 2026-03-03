---
title: Generation Scripts Spec
description: Canonical generation/validation contracts for tools/*.mjs.
updated: 2026-03-04
spec_version: 4
---

# Generation Scripts Spec

This document defines only structural contracts for generation scripts.

## 1. Global Policy

- Canonical generators are `tools/*.mjs`.
- Generated outputs are artifacts, not source-of-truth:
  - `book/generated/**`
  - `book/public/generated/**`
  - `dist/**`

## 2. Pipeline Entrypoints

- Full pipeline:
  - `tools/generate-all.mjs`
- v1 runtime JSON:
  - `tools/generate-shader-viewer-index.mjs`
- v2 runtime JSON (schema 4.0):
  - `tools/generate-shader-viewer-index-v2.mjs`
- v2 catalog:
  - `tools/collect-unity-language-catalog.mjs`
- v2 validation:
  - `tools/verify-shader-viewer-index-v2.mjs`

Related docs generation:
- `generate-urp-hlsl-code-pages.mjs`
- `generate-urp-hlsl-symbol-index.mjs`
- `generate-urp-hlsl-xref.mjs`
- `generate-urp-lit-map.mjs`

## 3. Required Inputs

- Unity package source roots:
  - `Packages/com.unity.render-pipelines.universal`
  - `Packages/com.unity.render-pipelines.core`
- If missing, apply fallback policy:
  - `tools/PACKAGE_FALLBACK_POLICY.md`

## 4. Output Contracts (Minimal)

### 4.1 v1 Viewer

`book/public/generated/<version>/viewer/**`

- `manifest.json`
- `files/*.json`
- `symbols/symbol-index.json`
- `symbols/symbol-*.json`

### 4.2 v2 Viewer (Schema 4.0)

`book/public/generated/<version>/viewer-v2/**`

- `manifest.json`
- `language-catalog.json`
- `files/*.json`
- `domains/*-index.json`, `domains/*-*.json`
- `types/type-table-index.json`, `types/type-table-*.json`
- `bindings/binding-table-index.json`, `bindings/binding-table-*.json`

Chunking target: about 1MB per chunk with stable ordering.

## 5. Required Commands

- Full refresh:
  - `node tools/generate-all.mjs --unity-project-root .`
  - or `pnpm gen:all`
- v2 refresh only:
  - `pnpm gen:shader-viewer-index-v2`
- v2 verify:
  - `pnpm check:shader-viewer-index-v2`
- v2 intellisense consistency check:
  - `pnpm check:intellisense-v2`

## 6. Invariants

1. `manifest.json` is global runtime index.
2. v2 runtime consumes schema `4.0` contracts from `viewer-v2/**`.
3. Validation must run after generation before deploy.
4. v1 and v2 outputs are independent and both must remain buildable.

## 7. Operational Playbooks

Task-level recipes/checklists are moved to:
- `docs/skills/SHADER_VIEWER_WORKFLOWS.md`

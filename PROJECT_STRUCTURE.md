---
title: Project Structure Spec
description: Minimal structural map for agents working in Learning-Modern-Unity-Shaders.
updated: 2026-03-04
spec_version: 4
---

# Project Structure Spec

This document keeps only the information needed to understand project architecture.

## 1. Goal

- Astro-based static documentation site for Unity URP/Core shader study.
- Includes:
  - Generated reference docs.
  - Web Shader IDE / Viewer v2 (`/ide`, `/en/ide`, `/zh/ide`, `/ja/ide`) with worker-based IntelliSense.

## 2. Top-Level Map

- `src/`: site/runtime source (`pages`, `layouts`, viewer runtimes, i18n, markdown pipeline).
- `book/`: authored docs + generated docs.
  - `book/generated/**`: generated markdown artifacts.
  - `book/public/generated/**`: runtime JSON artifacts for viewers.
- `tools/`: generation/verification scripts (`*.mjs`) and tooling specs.
- `Packages/`: Unity package sources used by generators.
- `PackageLoader/`: fallback Unity package source when root `Packages/` is incomplete.

## 3. Runtime Surfaces

### 3.1 Docs Site Runtime

- Entry pages: `src/pages/**`
- Layout shell: `src/layouts/DocsLayout.astro`
- Sidebar/TOC: `src/components/SidebarNav.astro`, `src/components/TocPanel.astro`
- Markdown/doc routing: `src/lib/docs.ts`, `src/lib/doc-routes.ts`, `src/lib/markdown.ts`
- Shared SEO helpers (canonical/hreflang/locale metadata): `src/lib/seo.ts`

### 3.2 Web Shader IDE / Viewer v2 Runtime

- Main bootstrap: `src/scripts/shader-viewer-v2/bootstrap.ts`
- Bootstrap support modules:
  - `src/scripts/shader-viewer-v2/bootstrap/quick-start.ts`
  - `src/scripts/shader-viewer-v2/state/session-storage.ts`
  - `src/scripts/shader-viewer-v2/state/workbench-session.ts`
- Index page modules: `src/scripts/shader-viewer-v2/index/symbol-index-model.ts`, `src/scripts/shader-viewer-v2/ui/symbol-index-page.ts`
- Workbench page-id parser/helpers: `src/scripts/shader-viewer-v2/state/workbench-state.ts`
- Shared HTTP helper: `src/scripts/shared/http/fetch-json.ts`
- Contract spec: `src/scripts/shader-viewer/INTELLISENSE_V2_SPEC.md`
- Data root: `book/public/generated/<version>/viewer-v2/**`
- Worker entry: `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
- Route surfaces: `/ide`, `/ide/workspaces`, `/ide/index`, `/ide/graph`, `/ide/docs` (+ `/en/...`, `/zh/...`, `/ja/...` variants)

### 3.3 Reference Graph Runtime

- Runtime: `src/scripts/reference-graph/**`
- Support modules:
  - `src/scripts/reference-graph/i18n.ts`
  - `src/scripts/reference-graph/url-state.ts`
- Contract spec: `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`
- Uses `viewer-v2/manifest.json` include graph data.

## 4. Generation Pipeline (Source Of Truth)

- Orchestrator: `tools/generate-all.mjs`
- Canonical behavior: `tools/GENERATION_SCRIPTS_SPEC.md`
- v2 viewer JSON: `tools/generate-shader-viewer-index-v2.mjs`
- v2 verify: `tools/verify-shader-viewer-index-v2.mjs`
- Package fallback policy: `tools/PACKAGE_FALLBACK_POLICY.md`

## 5. Data Contracts (Minimal)

- v2: `book/public/generated/<version>/viewer-v2/manifest.json` + domain/type/binding chunk indexes
- Schema authority:
  - v2 runtime/worker behavior: `INTELLISENSE_V2_SPEC.md`

## 6. Source vs Artifact Rule

- Edit directly: `src/**`, `tools/**`, authored docs (`book/*.md`, `book/imported/**`), specs.
- Do not hand-edit generated outputs unless debugging:
  - `book/generated/**`
  - `book/public/generated/**`
  - `dist/**`, `.astro/**`

## 7. Required Agent Start Flow

1. Read `AGENTS.md`.
2. Read this file.
3. Read `README.md` AI Spec Index.
4. Open only the relevant domain spec for the task.
5. Edit source/spec first, regenerate artifacts after.

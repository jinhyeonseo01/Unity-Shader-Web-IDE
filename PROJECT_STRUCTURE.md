# Project Structure Spec (AI-Friendly)

This file is a concise source-of-truth for AI/code agents working in this repository.

## 1. Project Goal

- Static documentation site for Unity 6 URP rendering and shader study.
- Built with Astro + TypeScript + Tailwind.
- Includes generated shader reference pages and a read-only Monaco-based Shader Code Viewer.

## 2. Top-Level Directory Map

Use this as the first mental model:

- `src/`
  - Web app source (layouts, pages, markdown renderer, sidebar grouping, viewer runtime).
- `book/`
  - Markdown content source for the site.
  - `book/generated/`: generated markdown references (versioned).
  - `book/public/generated/`: generated JSON payloads consumed at runtime.
- `tools/`
  - Generation scripts (`.mjs`) for symbol/reference/viewer metadata.
  - AI-readable generation behavior spec: `tools/GENERATION_SCRIPTS_SPEC.md`
  - Unity package fallback policy: `tools/PACKAGE_FALLBACK_POLICY.md`
- `PackageLoader/`
  - Local Unity loader project used to fetch/cache packages when root `Packages/` is missing required packages.
  - See fallback policy: `tools/PACKAGE_FALLBACK_POLICY.md`
- `Packages/`
  - Unity package sources used as indexing input.
  - Expected packages:
    - `Packages/com.unity.render-pipelines.universal`
    - `Packages/com.unity.render-pipelines.core`
- `samples/`
  - Example shader/content materials.
- Build/cache/output (do not treat as source-of-truth):
  - `dist/`, `dist-viewer-check/`, `.astro/`, `.cache/`, `node_modules/`.
- Local temp roots:
  - `_tmp_*`, `_tmp_*` directories, and similar local artifacts.

## 3. Runtime Architecture (Astro Site)

Primary request flow:

1. Markdown files are discovered from `book/` by `src/lib/docs.ts`.
2. Routes are derived via `src/lib/doc-routes.ts`.
3. Pages are statically rendered in `src/pages/[...slug].astro`.
4. Markdown is rendered with plugins in `src/lib/markdown.ts`.
5. Global layout/UI shell is in `src/layouts/DocsLayout.astro`.
6. On generated code pages, Shader Viewer client runtime is lazy-loaded from:
   - `src/scripts/shader-viewer/bootstrap.ts`
   - `src/scripts/shader-viewer-v2/bootstrap.ts` (IDE route: `/ide`, `/en/ide`)
   - `src/scripts/shader-viewer/languages.ts`
   - `src/scripts/shader-viewer/monaco-cdn.ts`
   - `src/scripts/shader-viewer/types.ts`

UI-specific notes:

- Sidebar sectioning logic is in `groupDocsForSidebar` (`src/lib/docs.ts`).
- Generated code leaf docs are specially treated via `isGeneratedCodeLeafDoc` (`src/lib/doc-routes.ts`).
- TOC visibility for generated routes is controlled in `src/layouts/DocsLayout.astro`.

## 4. Generated Shader Reference Pipeline

Main entrypoint:

- `tools/generate-all.mjs`
- Script-level behavior spec for generation scripts: `tools/GENERATION_SCRIPTS_SPEC.md`

What it orchestrates:

- `tools/generate-urp-hlsl-code-pages.mjs`
  - Builds generated code markdown pages (`book/generated/<version>/code/**`).
- `tools/generate-urp-lit-map.mjs`
  - Builds lit include map docs.
- `tools/generate-urp-hlsl-symbol-index.mjs`
  - Builds markdown symbol indices:
    - `functions.md`, `structs.md`, `macros.md`, `includes.md`, `files.md`
- `tools/generate-urp-hlsl-xref.mjs`
  - Builds cross-reference docs.
- `tools/generate-shader-viewer-index.mjs`
  - Builds viewer semantic index JSON for runtime lookup.

Helper libs:

- `tools/_lib/package-resolve.mjs`
  - Resolves package paths (embedded or cache-style).
- `tools/_lib/generated-code-nav.mjs`
  - Alias/path/anchor conversion utilities.

## 5. Shader Viewer Data Contracts

Versioned viewer roots:

- `book/public/generated/<version>/viewer/` (v1)
- `book/public/generated/<version>/viewer-v2/` (v2)

Key files (v1):

- `viewer/manifest.json`
  - File list, include graph, symbol chunk index path, builtin docs.
- `viewer/files/<fileKey>.json`
  - Per-file source, outline, includes, embedded block mappings.
- `viewer/symbols/symbol-index.json` + `viewer/symbols/symbol-*.json`
  - Global symbol/reference chunks + `buildVersion` cache validation metadata.

Key files (v2):

- `viewer-v2/manifest.json`
  - File list, include graph, `languageCatalogPath`, `domainIndexPaths`, `typeTablePaths`, `bindingTablePaths` (schema 3.0).
- `viewer-v2/files/<fileKey>.json`
  - Per-file source + `blockMap/sourceMap/localScopes/tokenContexts`.
- `viewer-v2/language-catalog.json`
  - Keyword/extension/definition category catalog for tokenizer and providers.
- `viewer-v2/domains/*-index.json` + `viewer-v2/domains/*-*.json`
  - Domain-separated symbol/reference store (`macro/include/type/value`, `~1MB` target chunks).
- `viewer-v2/types/type-table-index.json` + `viewer-v2/types/type-table-*.json`
  - Global TypeRef table chunks.
- `viewer-v2/bindings/binding-table-index.json` + `viewer-v2/bindings/binding-table-*.json`
  - Global Binding table chunks.

Coordinate convention:

- 1-based line/column ranges (line/col start/end).
- Used for exact inline jump/selection/highlight in Monaco.

## 6. Source-of-Truth vs Generated

Treat as source-of-truth (edit directly):

- `src/**`
- `tools/**`
- `book/*.md` (main authored docs)
- `book/imported/**` (imported authored notes)
- `README.md`, this file (`PROJECT_STRUCTURE.md`)

Treat as generated (prefer regeneration over manual edits):

- `book/generated/**`
- `book/public/generated/**`

Treat as transient outputs (do not commit edits):

- `dist/**`, `dist-viewer-check/**`, `.astro/**`, `.cache/**`
- `_tmp_*`, `*.tmp`, local logs.

## 7. Common Commands

Install:

```bash
pnpm install
```

Dev server:

```bash
pnpm dev
```

Full static build:

```bash
pnpm build
```

Before deployment (manual generation required):

```bash
pnpm gen:all
```

Regenerate generated references + viewer index:

```bash
node tools/generate-all.mjs --unity-project-root .
```

Viewer index verification:

```bash
node tools/verify-shader-viewer-index.mjs
```

## 8. Fast Navigation Pointers

If you need to change X, start here:

- Page routing/content loading:
  - `src/lib/docs.ts`
  - `src/pages/[...slug].astro`
- Markdown parser behavior/link rewriting:
  - `src/lib/markdown.ts`
  - `src/lib/doc-routes.ts`
- Site layout/sidebar/TOC:
  - `src/layouts/DocsLayout.astro`
  - `src/components/SidebarNav.astro`
  - `src/components/TocPanel.astro`
- Shader viewer runtime features (goto/ref/hover/outline/history):
  - `src/scripts/shader-viewer/bootstrap.ts`
  - `src/scripts/shader-viewer/BOOTSTRAP_SPEC.md`
- Shader viewer V2 worker-intellisense runtime:
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer/INTELLISENSE_V2_SPEC.md`
- Viewer language/token styling:
  - `src/scripts/shader-viewer/languages.ts`
  - `src/styles/site.css`
- Generation and indexing behavior:
  - `tools/generate-all.mjs`
  - `tools/generate-urp-hlsl-code-pages.mjs`
  - `tools/generate-urp-hlsl-symbol-index.mjs`
  - `tools/generate-shader-viewer-index.mjs`


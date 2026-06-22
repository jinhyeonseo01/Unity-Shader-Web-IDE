---
title: Project Structure Spec
description: Canonical structural map and documentation layout for Learning-Modern-Unity-Shaders.
updated: 2026-03-14
spec_version: 25
---

# Project Structure Spec

This document keeps only the information needed to understand project architecture and where its canonical documentation lives.

## 1. Goal

- Astro-based static documentation site for Unity URP/Core shader study.
- Includes:
  - Authored docs under `book/**`
- Web Shader IDE / Viewer v2 (`/`, `/en/`, `/zh/`, `/ja/` as code roots; `/ide*` utility/compatibility routes) with worker-based IntelliSense
  - Generated shader-file IDE entry pages under `/ide/files/**` for search-indexable source-code entry
  - Generated schema 4 viewer data under `book/public/generated/<version>/viewer-v2/**`
  - Agent-maintained specs and runbooks for runtime, generation, and operations

## 2. Top-Level Map

- `src/`: site/runtime source (`pages`, `layouts`, `content.config.ts`, markdown plugins, IDE runtimes, i18n)
- `book/`: authored docs and imported notes
  - `book/*.md`
  - `book/imported/**`
  - `book/i18n/**`
  - `book/public/generated/**`: generated viewer-v2 JSON/static data only
- `docs/specs/`: canonical contract/spec documents
- `docs/runbooks/`: operational checklists and task-oriented runbooks
- `tools/`: generation/verification scripts (`*.mjs`), SQL, internal helper libs, compatibility-pointer docs
- `tools/manual/`: manual one-off maintenance helpers that are not part of the supported build/dev pipeline
- `Packages/`: Unity package sources used by generators
- `PackageLoader/`: fallback Unity package source when root `Packages/` is incomplete
- Root agent/entry documents:
  - `README.md`
  - `AGENTS.md`
  - `AGENT_RULES.md`
  - `CURRENT_PLAN.md`
  - `TODOS.md`
  - `CHANGELOG_AGENT.md`
  - `DECISIONS.md`

## 3. Runtime Surfaces

### 3.1 Docs Site Runtime

- Entry pages: `src/pages/**`
- Layout shells:
  - `src/layouts/DocsLayout.astro`
  - `src/layouts/IdeLayout.astro`
- Sidebar/TOC: `src/components/SidebarNav.astro`, `src/components/TocPanel.astro`
- Former home landing surface: `src/components/HomeEntryGateway.astro` (detached from public root routes)
- Astro content collections: `src/content.config.ts`
- Docs query/composition: `src/lib/docs.ts`, `src/lib/docs-localization.ts`, `src/lib/localized-doc-page.ts`, `src/lib/doc-routes.ts`
- Markdown presentation/custom transforms: `src/plugins/remark-docs-content.mjs`, `src/plugins/rehype-markdown-presentation.mjs`
- Heading/TOC adapter helpers: `src/lib/markdown.ts`
- String-HTML sanitizer boundary: `src/lib/rendered-html-sanitizer.ts`
- Shared SEO helpers and route policy: `src/lib/seo.ts`, `src/lib/seo-route-policy.mjs`
- Public authored docs stay physically under `book/**` and are loaded through the `authoredDocs` / `docOverrides` collections instead of synchronous filesystem scans.
- Public authored docs now accept `.md` and `.mdx`; internal canonical doc identity remains `*.md` so route/localization contracts stay stable.
- Public docs pages render collection entries through `astro:content` `render()` and use shared remark/rehype plugins for project-specific behavior such as leading-body-`h1` normalization, locale-aware internal doc-link rewriting, mermaid/code/table presentation, and TOC heading extraction.
- Shared markdown features for public docs and IDE help now include:
  - directives/admonitions via `remark-directive`, `remark-github-admonitions-to-directives`, and `remark-directive-rehype`
  - math via `remark-math` and `rehype-katex`
  - external-link normalization via `rehype-external-links`
- Fenced code blocks now render through `astro-expressive-code`; the historical repo-local `highlight.js` wrapper contract is retired.
- Locale-aware docs shell shaping for non-Korean routes is centralized in `src/lib/docs-localization.ts` and consumed through `src/lib/docs.ts#getDocsForLocale()`.
- Docs collection intentionally excludes retired `book/generated/**` at the loader boundary.
- Docs/IDE route SEO is driven by the shared route policy:
  - IDE code roots: `/`, `/en/`, `/zh/`, `/ja/`
  - indexable docs: Korean authored docs and localized docs with real localized content
  - non-indexable but still buildable: locale-fallback docs and `book/imported/**` routes
- `IdeLayout.astro` owns localized root-route IDE rendering; `HomeLayout.astro` is not a public route owner.
- `DocsLayout.astro` is docs-only again: it owns authored-doc route `h1` rendering, sidebar/TOC chrome, and doc-route structured data.
- `IdeLayout.astro` and `DocsLayout.astro` must both honor the shared route policy; IDE roots and `/ide*` app surfaces stay outside Pagefind.
- Build output now includes `dist/pagefind/**` for indexable public docs only; IDE roots, `/ide*`, including shader-file IDE entry pages, and current `noindex` support surfaces stay out of Pagefind scope.

### 3.2 Web Shader IDE / Viewer v2 Runtime

- Main bootstrap: `src/scripts/shader-viewer-v2/bootstrap.ts`
- Stable viewer shell facades:
  - `src/scripts/shader-viewer-v2/ui/layout.ts`
  - `src/scripts/shader-viewer-v2/i18n.ts`
- Bootstrap support modules:
  - foundation and startup:
    - `src/scripts/shader-viewer-v2/bootstrap/constants.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/routing.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/routing-locale.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/routing-help-docs.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/settings.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/settings-editor.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/settings-highlight.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/settings-analysis-bridge.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/settings-debug.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/analysis-bridge-settings.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/runtime-state.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/runtime-state-types.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/runtime-state-factories.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/runtime-state-include-literals.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/worker-clients.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/quick-start.ts`
  - highlight, preprocess, and bridge:
    - `src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui-analyzer.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui-macros.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/highlight-macro-state.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/semantic-environment.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-state.ts`
      - visible presentation state transitions, visible semantic-request lifecycle helpers, and prepared semantic-token consumption guards
    - `src/scripts/shader-viewer-v2/bootstrap/strict-navigation-readiness.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge-candidates.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge-derive.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/semantic-token-encoding.ts`
  - document, model, and Monaco integration:
    - `src/scripts/shader-viewer-v2/bootstrap/document-source-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/model-lifecycle-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/model-registry.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/editor-document-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/monaco-registration-controller.ts`
  - workbench and workspace:
    - `src/scripts/shader-viewer-v2/bootstrap/workbench-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workbench-pages-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workbench-pages-session.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workbench-pages-surface.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workbench-pages-actions.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workspace-dialog-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-selection-context.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-sync.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-transfer.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-mutations.ts`
    - `src/scripts/shader-viewer-v2/workspace/file-prompts.ts`
- `src/scripts/shader-viewer-v2/state/session-storage.ts`
- `src/scripts/shader-viewer-v2/state/workbench-session.ts`
- Index page modules:
  - `src/scripts/shader-viewer-v2/index/symbol-index-model.ts`
  - `src/scripts/shader-viewer-v2/ui/symbol-index-page.ts`
- Shared IDE UI/runtime helpers:
  - `src/scripts/shader-viewer-v2/ui/layout-types.ts`
  - `src/scripts/shader-viewer-v2/ui/layout-icons.ts`
  - `src/scripts/shader-viewer-v2/ui/layout-markup.ts`
  - `src/scripts/shader-viewer-v2/ui/layout-query.ts`
  - `src/scripts/shader-viewer-v2/ui/topbar-counter.ts`
  - `src/scripts/shader-viewer-v2/viewer/loading-status.ts`
    - preset-backed loading popup task pool plus file-status message helpers
    - VS-dark panel-style popup cards for stacked async runtime tasks
  - `src/scripts/shader-viewer-v2/i18n-types.ts`
  - `src/scripts/shader-viewer-v2/i18n-text-en.ts`
  - `src/scripts/shader-viewer-v2/i18n-text-ko.ts`
  - `src/scripts/shader-viewer-v2/i18n-text-zh.ts`
  - `src/scripts/shader-viewer-v2/i18n-text-ja.ts`
- Project symbol hydration loader:
  - `src/scripts/shader-viewer-v2/symbol-index-loader.ts`
  - `src/scripts/shader-viewer-v2/symbol-index-loader-shared.ts`
  - `src/scripts/shader-viewer-v2/symbol-index-loader-checkpoint.ts`
  - `src/scripts/shader-viewer-v2/symbol-index-loader-cache.ts`
  - `src/scripts/shader-viewer-v2/symbol-index-loader-transport.ts`
- Workbench page-id parser/helpers:
  - `src/scripts/shader-viewer-v2/state/workbench-state.ts`
- Shared runtime support:
  - `src/scripts/shared/http/fetch-json.ts`
  - `src/scripts/shared/monaco/monaco-cdn.ts`
  - `src/scripts/shader-viewer-v2/runtime-trace.ts`
  - visible semantic invalidation is now keyed by installed project snapshots plus semantic-environment signatures rather than by broad project configure epochs alone
  - worker configured project state and diagnostics cache freshness now also receive/use the installed project snapshot id instead of a separate coarse worker-local diagnostics revision
- Shared IDE shell styles:
  - `src/styles/shader-viewer-shared.css`
- Documents/help source and catalog:
  - `src/scripts/shader-viewer-v2/docs/content/**`
  - `src/scripts/shader-viewer-v2/docs/help-docs.ts`
  - `src/scripts/shader-viewer-v2/docs/help-doc-types.ts`
- Data root: `book/public/generated/<version>/viewer-v2/**`
- Worker entry: `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
- Worker support modules:
  - orchestration and document state:
    - `src/scripts/shader-viewer-v2/worker/ls-worker-router.ts`
    - `src/scripts/shader-viewer-v2/worker/document-store-controller.ts`
    - `src/scripts/shader-viewer-v2/worker/diagnostics-controller.ts`
    - `src/scripts/shader-viewer-v2/worker/highlight-analysis-progress.ts`
    - `src/scripts/shader-viewer-v2/worker/worker-document-shared.ts`
    - `src/scripts/shader-viewer-v2/worker/precise-analysis-worker.ts`
  - semantic core:
    - `src/scripts/shader-viewer-v2/worker/semantic/request-context.ts`
    - `src/scripts/shader-viewer-v2/worker/semantic/merged-semantic-context.ts`
    - `src/scripts/shader-viewer-v2/worker/semantic/intellisense-context.ts`
  - parser support:
    - `src/scripts/shader-viewer-v2/worker/hlsl-parser.ts`
    - `src/scripts/shader-viewer-v2/worker/hlsl-parser-shared.ts`
    - `src/scripts/shader-viewer-v2/worker/hlsl-parser-signatures.ts`
    - `src/scripts/shader-viewer-v2/worker/hlsl-parser-declarations.ts`
    - `src/scripts/shader-viewer-v2/worker/hlsl-parser-usage.ts`
  - preprocess support:
    - `src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts`
    - `src/scripts/shader-viewer-v2/worker/preprocess/directive-program-cache.ts`
    - `src/scripts/shader-viewer-v2/worker/preprocess/define-table.ts`
    - `src/scripts/shader-viewer-v2/worker/preprocess/directive-evaluator.ts`
    - `src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts`
    - `src/scripts/shader-viewer-v2/worker/preprocess/reachable-source-fingerprint.ts`
- Route surfaces: `/`, `/ide/workspaces`, `/ide/index`, `/ide/graph`, `/ide/docs` (+ `/en/`, `/zh/`, `/ja/` code roots and matching `/en/ide/...`, `/zh/ide/...`, `/ja/ide/...` utility variants), plus default-locale generated shader-file entries under `/ide/files/**`
- Canonical public IDE code routes are the locale roots; `/ide/` and locale `/ide/` code pages remain compatibility entry points that normalize to those roots.
- `/ide/files/**` pages are generated from `viewer-v2` manifest file entries, render the same IDE shell, auto-open the matching file tab through root dataset state, and carry the complete source code in server-rendered HTML for external search indexing.
- `/ide/docs` help content is sourced from the `ideHelpDocs` Astro content collection and preloaded as a server-built `ViewerHelpCatalog` JSON payload with compiled HTML.
- `/ide/docs` compiled help HTML is sanitized before it is serialized into `ViewerHelpCatalog` and before the client mounts it through `innerHTML`.
- Canonical spec: `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Dedicated runtime-flow companion spec: `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md`
- Dedicated preprocess-flow companion spec: `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Dedicated docs/content/render/search companion spec: `docs/specs/platform/DOCS_PIPELINE_SPEC.md`

### 3.3 Reference Graph Runtime

- Runtime: `src/scripts/reference-graph/**`
- Support modules:
  - `src/scripts/reference-graph/reference-graph.ts`
  - `src/scripts/reference-graph/reference-graph-runtime-types.ts`
  - `src/scripts/reference-graph/reference-graph-layout.ts`
  - `src/scripts/reference-graph/reference-graph-controls.ts`
  - `src/scripts/reference-graph/reference-graph-scene.ts`
  - `src/scripts/reference-graph/reference-graph-render.ts`
  - `src/scripts/reference-graph/reference-graph-interactions.ts`
  - `src/scripts/reference-graph/reference-graph-core.ts`
  - `src/scripts/reference-graph/reference-graph-force.ts`
  - `src/scripts/reference-graph/i18n.ts`
  - `src/scripts/reference-graph/url-state.ts`
- Code-near pointer: `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`
- Uses `viewer-v2/manifest.json` include graph data.
- Host contract is IDE-only.
- Canonical spec: `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`

## 4. Generation Pipeline (Source Of Truth)

- Orchestrator: `tools/generate-all.mjs`
- Canonical behavior: `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
- v2 viewer JSON: `tools/generate-shader-viewer-index-v2.mjs`
- v2 verify: `tools/verify-shader-viewer-index-v2.mjs`
- runtime/source verification:
  - `tools/checks/check-intellisense-v2.mjs`
  - `tools/check-intellisense-v2/**`
  - `tools/check-fixtures/**`
  - `tools/checks/check-ls-worker.mjs`
  - `tools/checks/check-hlsl-parser.mjs`
- Unity language catalog: `tools/collect-unity-language-catalog.mjs`
- Package fallback policy: `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`

## 5. Data Contracts (Minimal)

- v2: `book/public/generated/<version>/viewer-v2/manifest.json` + file payloads + domain/type/binding chunk indexes
- Schema authority:
  - v2 runtime/worker behavior: `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
  - preprocess truth / inactive-branch flow: `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
  - reference graph behavior: `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`

## 6. Documentation Layout

- Canonical spec entrypoint:
  - `docs/specs/SPEC_INDEX.md`
- Canonical specs by concern:
  - structure: `docs/specs/PROJECT_STRUCTURE.md`
  - runtime: `docs/specs/runtime/**`
  - generation: `docs/specs/generation/**`
  - platform/infrastructure: `docs/specs/platform/**`
- Runtime reader path:
  - `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md`: startup/open/update/interactive flow
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`: stable runtime ownership/protocol/highlighting/schema contract
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`: branch truth / precise preprocess / cache behavior
  - `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`: `/ide/graph` runtime only
- Operational runbooks:
  - `docs/runbooks/**`
- Compatibility pointers:
  - root `PROJECT_STRUCTURE.md`
  - historical spec paths under `tools/**`
  - historical spec paths under `src/scripts/**`
- Non-canonical docs:
  - generated viewer-v2 artifacts
  - imported notes
  - temporary reports such as `tools/reports/**/*.tmp.md`

## 7. Source vs Artifact Rule

- Edit directly: `src/**`, `tools/**`, authored docs (`book/*.md`, `book/imported/**`), canonical specs under `docs/specs/**`, runbooks under `docs/runbooks/**`, root agent state files.
- Do not hand-edit generated outputs unless debugging:
  - `book/public/generated/**`
  - `dist/**`
  - `.astro/**`

## 8. Required Agent Start Flow

1. Read `AGENTS.md`.
2. Read `AGENT_RULES.md`, `CURRENT_PLAN.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, and `DECISIONS.md`.
3. Read `docs/specs/SPEC_INDEX.md`.
4. Open only the relevant domain spec and runbook for the task.
5. Edit source/spec first, regenerate artifacts after.

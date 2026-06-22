---
title: Shader Viewer V2 IntelliSense Spec
description: Canonical architecture and contracts for Worker-based IDE runtime (schema 4.0).
updated: 2026-03-23
spec_version: 82
---

# Shader Viewer V2 IntelliSense Spec

Scope: `src/scripts/shader-viewer-v2/**` runtime + generated `viewer-v2/**` contracts.  
Non-scope: v1 viewer bootstrap.

## Reader Guide

- Read `docs/specs/PROJECT_STRUCTURE.md` first for the repository/runtime map.
- Read `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md` next when the goal is to understand startup, file-open, live-update, precise convergence, and interactive request flow.
- Use this document for stable ownership boundaries, public route surface, schema/RPC contracts, highlighting policy, and runtime invariants.
- Use `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md` for preprocess evaluator behavior, branch truth, active defines, and persisted preprocess-cache rules.

## 1. Runtime Surfaces

- Korean:
  - `/` (Shader Viewer, read-only code root)
  - `/ide/` (compatibility entry for Shader Viewer)
  - `/ide/workspaces/` (Workspaces, editable)
  - `/ide/index/` (Schema 4.0 symbol index search)
  - `/ide/graph/` (Schema 4.0 include reference graph)
  - `/ide/docs/` (Documents)
- English:
  - `/en/` (Shader Viewer, read-only code root)
  - `/en/ide/` (compatibility entry)
  - `/en/ide/workspaces/`
  - `/en/ide/index/`
  - `/en/ide/graph/`
  - `/en/ide/docs/`
- Simplified Chinese:
  - `/zh/` (Shader Viewer, read-only code root)
  - `/zh/ide/` (compatibility entry)
  - `/zh/ide/workspaces/`
  - `/zh/ide/index/`
  - `/zh/ide/graph/`
  - `/zh/ide/docs/`
- Japanese:
  - `/ja/` (Shader Viewer, read-only code root)
  - `/ja/ide/` (compatibility entry)
  - `/ja/ide/workspaces/`
  - `/ja/ide/index/`
  - `/ja/ide/graph/`
  - `/ja/ide/docs/`
- The localized root routes are the canonical public IDE code surfaces; `/ide*` remains the utility/compatibility IDE route family.
- No legacy viewer-route aliases remain in app route surfaces.
- `/`, `/en/`, `/zh/`, `/ja/` remain the primary IDE discovery routes and must remain required sitemap targets.
- `/ide/workspaces|index|graph|docs` (+ locale variants) remain public self-canonical utility pages, and they are also sitemap-eligible public discovery surfaces.
- `/ide/files/**` is the default-locale shader-file search entry surface:
  - each route is generated from one `viewer-v2` manifest file entry
  - the rendered page boots the normal IDE code workbench and auto-opens that file tab through `data-file-id` plus `data-initial-auto-open="true"`
  - browser startup may normalize the visible URL to `/?file=<manifest fileId>` so runtime sharing/history uses the existing deep-link contract after the crawlable entry page has loaded
  - the same HTML also includes the complete file source in a crawlable `<pre><code>` block so external search engines can index file contents without relying on client-side Monaco state
  - file pages remain outside Pagefind by using the IDE `data-pagefind-ignore="all"` shell; this does not affect external crawlers
- The code route stays the dominant app/discovery surface; utility routes should keep lighter search priority and lighter structured-data shape than the code route.
- Local runtime verification for `/ide*` must use `http://localhost[:port]/...` in the current Windows environment:
  - supported local Astro command flow remains `pnpm dev`, `pnpm build`, `pnpm check`, `pnpm preview`
  - those Astro-facing commands are supported on Node `22.12.0` or another Node `22.x` runtime that satisfies `>=22.12.0 <23`, and also on Node `24.12.0` or another Node `24.x` runtime that satisfies `>=24.12.0 <25`
  - `.nvmrc` and `.node-version` still pin Node `22.12.0` as the default local target
  - the repo fails fast on unsupported runtimes before Astro/Vite starts
  - `127.0.0.1` is not a reliable manual/browser access host for this project on that environment, even when the port matches

## 2. Architecture

```text
Monaco Main Thread
  -> Worker RPC
  -> Language Service Core
     -> ShaderLab Scope Router
     -> HLSL Parser + Semantic IR
     -> Query Engine (single source of resolution/ranking truth)
     -> Domain Index + Context Router
     -> Resolver API
```

## 3. Responsibility Split

### 3.1 Main Thread (`bootstrap.ts`, `bootstrap/*`, `ui/*`, `state/*`)

- Render IDE layout/tabs/panels.
- Keep document/workspace UI state.
- Bridge Monaco providers to worker RPC.
- Show diagnostics/markers and loading status.
- Manage share/export/import/session UX.
- Keep `bootstrap.ts` as the composition root while moving feature orchestration into focused `bootstrap/*` helpers:
  - post-controller startup sequencing now flows through `bootstrap/startup-flow.ts`, which owns worker init, deep-link/share/session restore, include-graph rebuild, worker-listener attach, runtime registration, initial open/quick-start fallback, and background symbol hydration handoff
  - project-symbol hydration orchestration now lives in `bootstrap/project-symbol-hydration-controller.ts`
  - highlight/preprocess UI orchestration now lives in `bootstrap/highlight-preprocess-controller.ts` and `bootstrap/highlight-preprocess-ui.ts`
    - shared macro-state normalization/persistence now lives in `bootstrap/highlight-macro-state.ts`
    - analyzer-tab rendering now lives in `bootstrap/highlight-preprocess-ui-analyzer.ts`
    - macro-tab rendering now lives in `bootstrap/highlight-preprocess-ui-macros.ts`
  - precise readiness, background preprocess task scheduling, inactive-range decoration sync, and precise-navigation gating now flow through `bootstrap/preprocess-analysis-controller.ts`, which is now a facade over:
    - `bootstrap/interactive-accuracy-router.ts`
    - `bootstrap/preprocess-overlay-state.ts`
    - `bootstrap/preprocess-presentation-controller.ts`
    - `bootstrap/preprocess-presentation-state.ts`
    - `bootstrap/preprocess-task-queue.ts`
    - `bootstrap/precise-snapshot-sync.ts`
  - strict definition/reference readiness policy now flows through `bootstrap/strict-navigation-readiness.ts`:
    - `bootstrap/preprocess-overlay-state.ts` stays focused on current-key precise state/overlay selectors plus reconciliation helpers
    - `bootstrap/strict-navigation-readiness.ts` owns strict root gate evaluation, veto tracing, and same-file local-definition bypass eligibility so `interactive-accuracy-router.ts` and `strict-navigation-controller.ts` share one policy source
  - host/pass bridge settings and derivation now split behind `bootstrap/analysis-context-bridge.ts`:
    - settings normalization/default resolution in `bootstrap/analysis-bridge-settings.ts`
    - host/manual candidate discovery plus include-chain collection in `bootstrap/analysis-context-bridge-candidates.ts`
    - ranking/common-chain collapse plus macro/overlay derivation helpers in `bootstrap/analysis-context-bridge-derive.ts`
  - workbench/page routing now flows through `bootstrap/workbench-controller.ts`, while the workbench page surface is split behind `bootstrap/workbench-pages-controller.ts` into:
    - `bootstrap/workbench-pages-session.ts`
    - `bootstrap/workbench-pages-surface.ts`
    - `bootstrap/workbench-pages-actions.ts`
  - virtual workspace runtime now flows through `bootstrap/workspace-runtime-controller.ts`, while internal ownership is split into:
    - `bootstrap/workspace-dialog-controller.ts`
    - `bootstrap/workspace-runtime-selection-context.ts`
    - `bootstrap/workspace-runtime-sync.ts`
    - `bootstrap/workspace-runtime-transfer.ts`
    - `bootstrap/workspace-runtime-mutations.ts`
  - static file payload loading and unopened-file snapshot fallback now flow through `bootstrap/document-source-controller.ts`
  - live Monaco model lifecycle now flows through `bootstrap/model-lifecycle-controller.ts`
  - `bootstrap/model-lifecycle-controller.ts` owns model creation, live snapshot capture, editor model/cursor/content listeners, and live-version bookkeeping only
  - `bootstrap/editor-document-controller.ts` now owns open/navigation, worker document-sync fan-out, diagnostics/token refresh, and outline/status orchestration only
  - `bootstrap/preprocess-presentation-controller.ts` is the sole visible current-file preprocess presentation owner:
    - starts visible-file presentation epochs
    - stages semantic tokens and inactive-range payloads for the visible file
    - commits current-file semantic recolor and inactive-range repaint together
    - drops stale prepared commits by `fileId + analysisKey + docVersion + epoch`
  - `bootstrap/preprocess-presentation-state.ts` owns visible-presentation state transitions and prepared semantic-token consumption guards so the presentation controller and Monaco provider reuse one epoch/project-config validation rule
  - `bootstrap/semantic-token-encoding.ts` owns shared semantic-token encoding used by both staged visible-file commits and Monaco provider fallback
  - Monaco provider registration, definition-navigation command bridging, editor commands, and editor metrics/zoom listener registration now flow through `bootstrap/monaco-registration-controller.ts`, which is now a facade over:
    - `bootstrap/interactive-request-executor.ts`
    - `bootstrap/strict-navigation-controller.ts`
    - `bootstrap/strict-navigation-readiness.ts`
    - `bootstrap/progressive-interaction-controller.ts`
    - `bootstrap/monaco-provider-registry.ts`
    - `bootstrap/monaco-editor-actions.ts`
  - Monaco model identity, URI-to-file reconciliation, tracked-model repair, and model disposal now flow through `bootstrap/model-registry.ts`
  - `RuntimeState.modelState = { byFileId, fileIdByUri, versionByFileId }` is the internal model-identity slice
  - only `runtime-state.ts`, `model-registry.ts`, and `model-lifecycle-controller.ts` may touch `state.modelState.*` directly; other controllers must go through helper/controller APIs
  - the authoritative live document identity is the Monaco model registered at `inmemory://shader-v2/<encoded fileId>`; `modelState` entries are repairable caches around that canonical URI-backed model
- Persist toolbar highlight-settings state for:
  - precise preprocess tracking
  - inactive-branch dimming preference
  - inactive-branch range dimming preference
  - external macro presets/custom toggles
- The highlight-settings popover is now tabbed:
  - the session-initial default active tab is `분석기`
  - reopening the popover must preserve the current in-memory tab choice from the same session instead of force-resetting to the default on every open
  - `일반` keeps preprocess precision, dimming, and cache controls
    - the bottom `Debug` subsection is internal-only and owns three persisted toggles:
      - `Runtime Trace`
      - `Disable Symbol Cache`
      - `Disable Highlight Cache`
    - those debug toggles persist independently from `설정 초기화`
  - `일반` ends with one bottom maintenance section made of standard setting rows (`설명 + 우측 액션 버튼`):
    - `심볼 캐시`
    - `하이라이트 캐시`
    - `최근 기록 보존`
    - `설정`
  - `심볼 캐시 삭제` must clear the browser symbol chunk cache plus hydration checkpoint, then immediately request project-symbol hydration again
  - `하이라이트 캐시 삭제` keeps clearing persisted precise preprocess snapshots plus in-memory highlight-analysis caches
  - `기록 삭제` must clear version-scoped workbench recent-history state plus editor page session snapshots, and suspend passive repersistence until the next explicit meaningful state change opts back in
  - `설정 초기화` restores the general highlight toggles, current-file analyzer bridge settings, and macro preset selection to defaults, and returns the active top-level tab to the default `분석기`
  - `분석기` owns per-file host/pass bridge controls plus analyzer-scoped macro controls for standalone `.hlsl` interpretation
  - the analyzer macro area is a nested `매크로` section with two subtabs:
    - `프리셋`: preset select plus JSON export/import
    - `개별 매크로`: per-macro toggle groups
      - a dedicated top `saved-custom` panel stays above the searchable grouped list and owns direct custom-macro entry/removal
      - a top search field filters macro rows by macro token name across the grouped sections below
      - an empty query must show the full grouped list
      - a non-empty query must hide non-matching rows/sections and show one empty-state message when nothing matches
      - the search query is transient UI state only and resets when the detailed-settings popover closes or `설정 초기화` runs
  - grouped macro sections remain in the existing order and responsibility split:
    - `current-context`
    - `urp-lighting`
    - `gi-probe`
    - `material-surface`
    - `engine-platform`
  - analyzer defaults are now biased toward URP Lit:
    - default host bridge target is `<URP>/Shaders/Lit.shader`
    - default macro preset is `lit-default`
    - the retired `default-engine` preset remains compatibility-only and is no longer surfaced in the preset picker UI
    - external-macro presets and built-in groups should prefer real externally injected root tokens (`INSTANCING_ON`, `PROCEDURAL_INSTANCING_ON`, `DOTS_INSTANCING_ON`, `STEREO_INSTANCING_ON`, `STEREO_MULTIVIEW_ON`, `UNITY_SINGLE_PASS_STEREO`) over internally derived `UNITY_*_ENABLED` aliases
    - legacy imported/saved derived aliases remain accepted, but they must normalize to the root token set before runtime use or export
    - the visible preset picker order is `None -> Custom -> Lit -> ...`, while the default selected preset remains `lit-default`
  - the `saved-custom` panel stays above the grouped macro list and now owns direct custom-macro entry/removal:
    - users can type a raw external macro token and add it immediately
    - built-in macro names must be rejected with status guidance instead of being duplicated as custom entries
    - directly added custom tokens remain persisted/exported through the same saved-custom contract as imported custom macros
  - analyzer control order is `Host .shader -> Pass / Program -> bridge summary -> 직접 HLSL 연결 -> 직접 매크로 연결(프리셋/개별 매크로) -> reset`
  - selecting a known URP host shader (`Lit.shader`, `ComplexLit.shader`, `TerrainLit.shader`) may auto-sync the macro preset to the matching analyzer preset when the current preset is still on a baseline or another host-family default; custom and specialized presets must not be overwritten implicitly
  - general-tab maintenance rows now include `심볼 캐시`, `하이라이트 캐시`, `최근 기록 보존`, `설정`, and `워크스페이스 데이터`
    - `기록 삭제` clears preserved workbench history only:
      - `code` / `edit` nested editor tab state and cursor history
      - `graph` last selected root file plus persisted overlay settings snapshot
      - `docs` last active help document
      - `index` last query and kind filter
    - manual recent-history clear must not be immediately undone by passive `pagehide` / `beforeunload` writes; persistence resumes only after the next explicit state-changing write path
    - `데이터 초기화` deletes only workspace-specific state: virtual files/folders, workspace selection/clipboard, virtual-file bridge settings, workspace tabs/navigation/session snapshots
    - it must not delete project symbol cache, general highlight settings, macro settings, or generated project data
    - if the post-reset fallback reopen of a normal viewer file fails, that reopen is best-effort only and must not flip the already-completed workspace reset into a false failure
- IDE scroll surfaces now use one root-scoped thin custom scrollbar theme under `.shader-code-viewer-root--v2`:
  - files / outline lists
  - settings-popover internal panels
  - quick-start, info, index, docs, and docs TOC surfaces
  - graph embedded search/settings scroll areas
  - Monaco editor scrollbars
- graph-specific scroll containers must consume the shared `--svv2-scrollbar-*` variables instead of keeping a separate width/color contract.
- Host/pass bridge settings are persisted per file under `versionDir + fileId` and remain a thin UI/input layer over `AnalysisContextOverlay`:
  - `hostShaderFileId`
  - `hostProgramBlockId`
  - `includeAllHostPrograms`
  - `manualExtraFileIds`
- `bootstrap/analysis-context-bridge.ts` is the thin main-thread host/pass bridge facade over the extracted bridge helper modules:
  - collects host `.shader` candidates from generated and virtual-workspace files
  - recursively traverses nested include edges from each embedded-HLSL block so deep include files can still be matched back to the selected host/pass
  - auto-infers the matching program block when unique, and may also auto-activate a shared common bridge context when the best-ranked matching blocks are include-chain-equivalent
  - exposes an explicit `모두 포함으로 취급` union mode, and marks host-program resolution ambiguous only when auto inference cannot isolate one best-ranked block or one best-ranked block group that still shares common shortest include ancestry to the owner file
  - the analyzer pass/program control keeps `자동 추론` as the default selection, but it does not lock away explicit block picks or `모두 포함으로 취급` once matching host blocks exist
  - preserves selected host-block include ancestry as `bridgeIncludeChains` instead of flattening the bridge to a pure reachable-file set
  - derives `analysisOverlay.hostContext`, `extraReachableFileIds`, and `extraMacros` from the chosen host/pass union plus manual supplement files
  - for standalone `.hlsl` host bridging, `extraMacros` may include only real block-local `#define` names and recognized `#include_with_pragmas` helper keywords; pass-level `#pragma multi_compile*` / `#pragma shader_feature*` keywords remain variant candidates and must not be treated as active bridge defines
  - worker request-context must derive ancestor-prefix visibility and bridge-distance ranking from those include-chain edges so deep include files can still see declarations/macros that appear before the child include line in ancestor files
- Bootstrap foundation facades must stay stable while delegating internal ownership:
  - `bootstrap/runtime-state.ts` remains the import surface for `RuntimeState`, `createRuntimeState(...)`, and `markPreciseAnalysisState(...)`, while:
    - `runtime-state-types.ts` owns the exported runtime-state type surface
    - `runtime-state-factories.ts` owns `createMonacoEventEmitter(...)` plus grouped runtime-state slice factories
    - `runtime-state-include-literals.ts` owns include-literal normalization and target-index construction
  - `bootstrap/settings.ts` remains the only public settings facade, while:
    - `settings-editor.ts` owns zoom normalization/font-size derivation/persistence
    - `settings-highlight.ts` owns precise/background/dimming toggles plus highlight macro restore/default resolution
    - `settings-analysis-bridge.ts` owns per-version analysis-bridge storage helpers
    - `settings-debug.ts` owns runtime-trace and cache-disable debug settings helpers
  - `bootstrap/routing.ts` remains the only public routing facade, while:
    - `routing-locale.ts` owns locale parsing and workbench-route normalization
    - `routing-help-docs.ts` owns preloaded help-catalog parsing, doc-map construction, and initial help-doc resolution
  - `ui/layout.ts` remains the public IDE shell layout facade, while:
    - `ui/layout-types.ts` owns the `ViewerV2Layout` type surface
    - `ui/layout-icons.ts` owns Lucide icon helpers and icon mounting
    - `ui/layout-markup.ts` owns the shell HTML template string
    - `ui/layout-query.ts` owns `root.querySelector(...)`-based DOM collection
  - `i18n.ts` remains the public viewer text facade, while:
    - `i18n-types.ts` owns `ViewerV2Locale`, `ViewerV2TextKey`, and `ViewerV2TextParams`
    - `i18n-text-en.ts` owns the canonical English text catalog
    - `i18n-text-ko.ts`, `i18n-text-zh.ts`, and `i18n-text-ja.ts` own locale catalogs only
- The IntelliSense v2 source checker is now layered instead of one monolithic file:
  - `tools/checks/check-intellisense-v2.mjs` remains the single entry command and output surface
  - `tools/check-intellisense-v2/assertions.mjs` owns shared source/assert helpers
  - `tools/check-intellisense-v2/load-sources.mjs` owns repo file loading
  - `tools/check-intellisense-v2/checks-bootstrap-foundation.mjs` guards facade/module-boundary ownership
  - `tools/check-intellisense-v2/checks-runtime-contracts.mjs` guards worker/runtime/parser/preprocess architecture
  - `tools/check-intellisense-v2/checks-generated-manifest.mjs` guards persisted manifest/domain payload invariants
  - source checks for `runtime-state.ts`, `settings.ts`, and `routing.ts` must stay contract-oriented (facade exports, extracted helper ownership, absence of re-inlined bodies) rather than relying on exact local snippet placement
- Reuse the standard loading popup for user-triggered highlight-analysis syncs:
  - precision-mode enable/disable, preset changes, per-macro toggles, and macro import should surface the shared popup immediately so toolbar actions provide visible feedback
  - highlight-settings controls stay disabled while that sync is in flight
  - the shared popup should expose animated loading feedback plus a throttled cumulative analysis-step counter while precise highlight analysis is recomputing
  - when a highlight-analysis task has a worker progress token, its card detail should also update in place with stage-aware copy such as reachable-source scan, persisted-cache read/verify/reuse, composite compute, and persisted writeback; the count and stage updates should be throttled to a few times per second instead of repainting on every internal visit
  - the shared popup surface is preset-backed and task-pooled:
    - async work contributes cards by task id plus preset id
    - project-symbol hydration, explicit highlight busy syncs, and visible current-file preprocess warm-up/follow-up may stack together
    - one task must not dismiss another task's card
    - the stack should render as VS-dark panel cards using the same neutral panel/header token family as workspace dialogs instead of translucent/glow-heavy cards
  - the `project-symbols` preset is the user-facing indicator for project symbol-cache / index hydration itself; its popup copy should stay distinct from current-file highlight-analysis wording so symbol hydration and preprocess convergence read as separate stacked tasks
  - the `preprocess-analysis` preset is the user-facing indicator for visible current-file include-aware highlight convergence, including background strict warm-up/follow-up after open-first file activation
  - the shared popup stack should be right-docked inside the IDE shell instead of top-centered so cards stay clear of the editor hover band and the right scrollbar gutter
  - the popup stack mount point must sit below the tab strip inside the main workbench content plane, so cards no longer overlap the top shell band while still staying right-docked
  - current-file semantic work should reuse the same task card when `fast-visible` upgrades to `commit-visible` under the same semantic environment; the stage label/detail may change, but the task id must stay stable
  - visible current-file convergence detail now layers onto the existing popup cards instead of creating a second popup shape:
    - the queued `preprocess-analysis` card may reuse visible current-file convergence detail when worker coarse stage text is not available
    - the visible semantic card may reuse the same detail during `commit-visible`
    - stable visible stage ids are:
      - `precise-root-ready`
      - `strict-root-ready`
      - `visible-presentation-commit`
      - `semantic-tokens`
      - `inactive-ranges`
      - `semantic-ready`
  - when a file switch detaches visible ownership, the old file's semantic/preprocess popup task may be demoted to a background card instead of being destroyed and recreated
- Highlight-settings popover stays interactive while the pointer is over it:
  - wheel/click inside the popover must not dismiss it
  - dismissal is explicit via the toolbar button, the popover close button, `Escape`, or page/tab/navigation actions that change the active workbench context
- Topbar includes an English site-counter text (`total: ... today: ...`), locale switch, and an external GitHub profile link action.
- Resolve v2 UI text via single key catalog: `src/scripts/shader-viewer-v2/i18n.ts`.
- Symbol index data shaping is isolated in `src/scripts/shader-viewer-v2/index/symbol-index-model.ts`.
- Symbol index list rendering is isolated in `src/scripts/shader-viewer-v2/ui/symbol-index-page.ts`.
- Quick Start file grouping and tab-id rules are isolated in `src/scripts/shader-viewer-v2/bootstrap/quick-start.ts`.
- Runtime flow tracing is centralized in `src/scripts/shader-viewer-v2/runtime-trace.ts`:
  - bootstrap/controllers/worker-client flow logs must use the shared wrapper instead of ad-hoc `console.log(...)`
  - the steady-state runtime default is `off`; browser/runtime investigations should opt in through the shared override surface instead of leaving routine sessions trace-noisy
  - tracing is centrally controllable through the runtime helper, with `svv2Trace` query-param override and `shader-viewer-v2.debug.runtimeTrace.v1` persisted override support
  - `상세설정 > 일반 > Debug > Runtime Trace` must live-toggle that same runtime helper and immediately sync the new trace state to the interactive worker and precise-analysis worker without reload
  - trace points should stay high-signal and flow-oriented; repetitive model/snapshot internals should be summarized only through anomaly events such as `model-registry-repair` or `snapshot-payload-fallback`
  - interactive Monaco-originated LS requests must use live Monaco snapshots only; static payload fallback is reserved for unopened/dependent-file sync paths
  - routine include-preload/static-payload reads should not emit per-file flow logs by default; `snapshot-payload-fallback` is reserved for active/tracked-file anomalies where the runtime expected a live Monaco model but had to fall back to payload source
  - active-file semantic-token refresh must retokenize the current Monaco model in place; forcing refresh through a temporary `setModel(null)` hop is invalid because it can cancel in-flight definition/navigation work
- Workbench session snapshot/storage helpers are isolated in:
  - `src/scripts/shader-viewer-v2/state/session-storage.ts`
  - `src/scripts/shader-viewer-v2/state/workbench-session.ts`
  - `src/scripts/shader-viewer-v2/state/recent-history-storage.ts`
- Shared runtime fetch/retry helpers are centralized in `src/scripts/shared/http/fetch-json.ts`.
- Documents/help view consumes a server-preloaded `ViewerHelpCatalog` payload from `IdeLayout.astro` and does not run a browser-side markdown renderer fallback path.
- File-open sequencing must stay open-first:
  - opening a file should mount the Monaco model and restore read/scroll interaction before precise highlight-analysis warm-up finishes
  - precise include-aware branch analysis for a newly opened file runs as a background warm-up task after the file is already visible

### 3.2 Main-Thread Runtime Flow

- The detailed lifecycle walkthrough now lives in `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md`.
- This main spec keeps only the stable flow-level contract summary:
  - `bootstrap.ts` remains the composition root; startup choreography lives in controller helpers rather than returning to a monolithic bootstrap body
  - file activation stays open-first and visible current-file preprocess presentation is owned only by `preprocess-presentation-controller.ts`
  - `model-lifecycle-controller.ts` listeners stay bookkeeping-only and do not own visible highlight/preprocess activation
  - interactive accuracy routing stages through `preprocess-analysis-controller.ts` plus `strict-navigation-readiness.ts`, while worker-owned safe bridge visibility remains a worker semantic concern
  - hidden-file precise applies remain silent until a later visible activation epoch
  - semantic tokens, diagnostics, and inactive-range visuals must consume the same worker truth, but semantic tokens must not trigger strict/retry orchestration on their own

### 3.3 Worker (`worker/**`)

- Interactive LS worker (`worker/ls-worker.ts`)
  - remains the single Monaco-facing source of truth for open-document parse state, semantic queries, semantic tokens, inactive-branch decorations, and diagnostics publishing
  - accepts snapshot-carrying interactive read payloads so hover/completion/definition/reference/signature requests do not have to synchronously flush the full `updateDocument` path first
  - `bootstrap/worker-clients.ts` must instantiate worker entrypoints through direct static `new Worker(new URL("../worker/...", import.meta.url), { type: "module" })` expressions so `pnpm build` / `pnpm preview` emits bundled worker chunks instead of requesting source `/worker/*.ts` paths
  - `worker/ls-worker.ts` is only the composition root for `IndexStore`, worker message wiring, and the extracted controller/router family
  - `worker/ls-worker-router.ts` owns request dispatch, response/error shaping, cancel bookkeeping, and the snapshot-first interactive request wrapper
  - `worker/document-store-controller.ts` owns parse/materialization, open-update shared upsert, reparse-all flows, refresh, and `applyPrecisePreprocessSnapshot`
  - `worker/diagnostics-controller.ts` owns diagnostics cache state, queued drain scheduling, publish notifications, and inactive-branch range queries
  - `worker/highlight-analysis-progress.ts` owns shared highlight-analysis progress reporter creation/publication/tracking/flush plus the precise-progress adapter used by both workers
  - `worker/worker-document-shared.ts` owns shared CRLF normalization, include-graph lookup, language fallback, and stale-version ignore rules used by both workers
- Precise analysis worker (`worker/precise-analysis-worker.ts`)
  - computes precise include-aware preprocess snapshots in background
  - does not answer Monaco providers directly
  - keeps a raw include-source cache separate from parsed open documents so unopened reachable includes can participate in precise preprocess without being parsed/indexed first
  - returns snapshot payloads that the interactive worker applies through `applyPrecisePreprocessSnapshot`
  - snapshot compute results now carry worker-private actual-demand completeness metadata (`requiredSource*`) plus compatibility/debug reachable-source completeness metadata, so main-thread warm-up orchestration can decide whether bounded iterative exact-missing fallback is required without widening back to the raw closure by default
  - stays a single worker entrypoint, but now consumes the same narrow control-plane helpers as the interactive worker instead of keeping duplicate local progress/document gating helpers
- Shared runtime helpers under `worker/preprocess/precise-preprocess-runtime.ts` keep the precise evaluator, cache policy, and persisted snapshot logic consistent across both workers.
- Interactive semantic request assembly is split behind a stable facade:
  - `worker/semantic/query-engine.ts` remains the public construction surface used by resolvers/providers
  - `worker/semantic/interactive-query-session.ts` owns request-context construction plus the shared include/member/call/identifier pipeline for hover, definition, references, signature help, completion callable ordering, and function-token classification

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
- Detailed preprocess flow, precision-mode behavior, active-define descriptor semantics, and inactive-branch visual integration live in `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`.
- Preprocessor truth is directive-aware, post-evaluation, and include-aware across worker-available/preloaded reachable include sources:
  - conditional directive lines (`#if/#ifdef/#ifndef/#elif/#else`) must record the branch truth that applies after that directive is evaluated, so a taken `#elif` line and its body cannot disagree on active/inactive state
  - preprocess state keeps compatibility `defines: Set<string>` plus an active-define descriptor table (`name`, `source`, `kind`, `originFileId`, `line`, `guardExpr`, `replacementText`, `parameters`)
  - include-aware evaluation must let active child-file `#define/#undef` mutations affect parent-file lines after the include site, so downstream `defined(NAME)` checks can observe include-derived defines such as `MAIN_LIGHT_CALCULATE_SHADOWS`
  - nested conditional `#define` chains and selected conditional macro variants must materialize through that same preprocess truth model
  - cycle safety is provided by stack-guarded recursive include evaluation plus bounded summary caching; full compiler-grade SCC/fixed-point modeling remains out of scope
  - full replacement-text numeric expansion in `#if` expressions remains out of scope; the evaluator stays `defined(NAME)` / membership-first
  - unsupported comparison/arithmetic/operator fragments in `#if` expressions currently fail open to truthy fragments, while surrounding supported boolean operators still evaluate normally so the IDE does not incorrectly hide branches when it cannot model the exact compiler expression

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

Providers must call resolver APIs only (no direct raw symbol scans).  
Resolvers must delegate symbol/call/member/include decisions to the shared query engine:

- `resolveCompletions(queryContext)`
- `resolveDefinition(queryContext)`
- `resolveReferences(queryContext)`
- `resolveHover(queryContext)`
- `resolveSignatureHelp(queryContext)`
- `resolveDocumentSymbols(docId)`
- `resolveDiagnostics(docId)`

Member completion (`a.b.c`) must be chain-resolved by type transitions through `StructRegistry`.
Member-access completion stays on a dedicated member-only branch:
  - `value.` must return resolved members even when the active prefix is still empty right after typing `.`
  - `value.a` must keep only member matches for that prefix
  - unresolved member chains must stay safely empty instead of falling back to generic global/type/function pools
  - member items should surface a lightweight member marker in the completion list while keeping `kind === "field"`
  - annotated struct fields must still participate in member completion even when their declaration uses suffixes such as `: SV_POSITION` or `: TEXCOORD4`
  - the same annotated-field completion contract must hold inside embedded ShaderLab HLSL blocks (`HLSLINCLUDE`, `HLSLPROGRAM`), not only standalone `.hlsl` files
Semantic-slot completion stays annotation-aware:
  - struct/function/return annotation positions should surface system semantics and should not mix in cbuffer/resource-only helpers
  - cbuffer field annotation positions should surface helpers such as `packoffset(...)` and should not mix in generic system semantics
  - eligible resource/cbuffer declaration annotation positions should surface register helpers such as `register(...)` and should not mix in generic system semantics
Function completion must preserve overload entries (same name, different signatures) and dedupe only exact signature duplicates.
Function completion labels should expose parameter signatures while keeping insertion text as the plain function name.
Callable signature arity must treat trailing defaulted parameters as an accepted argument-count range rather than one exact count:
  - only a contiguous trailing defaulted suffix may be omitted
  - middle-parameter skipping is not supported
  - variadic callables still use lower-bound acceptance only
Call argument type inference used by overload ranking must use semantic expression typing (`inferExpressionTypeAtLine`) with project/include-aware symbols, not local-regex-only fallback.
Interactive overload ranking must recover the enclosing call from the document source, not only the current line prefix:
  - completed call identifiers should rank from the full argument list when the matching `)` can be recovered
  - cursor-inside calls should keep `activeParameter` from the left-of-cursor comma count, but should still use the full argument list whenever the enclosing `)` is available
Function overload candidate collection must be include-reachable and deduped by exact signature (`name + signature`) via shared context utilities.
Interactive providers/resolvers may accept `AnalysisContextOverlay` input, but must treat it as request-local analysis context only.
`AnalysisContextOverlay.hostContext` is now actively used for the first host/pass bridge tranche on standalone `.hlsl` files; it remains runtime-local request/session context and must not turn into a second semantic source outside the overlay path.
When `analysisOverlay.hostContext.mode === "host-bridge"` and `bridgeIncludeChains` are present, request-context visibility must prefer bridge-aware ancestor prefix rules over plain reachable-file membership:
  - owner file declarations stay unrestricted
  - ancestor-file declarations/macros are visible only when their declaration line is earlier than the child include line recorded in the bridge chain
  - manual supplement files stay supplemental reachable files only and do not gain ancestor-prefix semantics
Interactive providers/resolvers must return raw semantic data plus route metadata only; user-visible route/status copy is owned by the main-thread attached overlay controller rather than worker payload formatting.
Completion/Definition/Diagnostics and semantic-token binding classification must share one worker-side request context that bundles the active document, include reachability, include lookup, known-file lookup, reachable open include documents, and identifier resolver state.
Builtin/intrinsic symbols (`__builtin__`) must be treated as globally visible regardless of include reachability filters.
Definition/Signature/Diagnostics call resolution must use the same overload candidate policy to avoid cross-feature mismatch.
Call-context detection must tolerate whitespace/comment/newline gaps between callee identifier and `(` so multiline call formatting does not drop function-class resolution.
Arity-invalid overloads must lose before supplied-argument semantic evidence is compared, but among arity-valid overloads the defaulted-parameter omission penalty is only a late tie-break:
  - `argCountPenalty`
  - `strongMismatchCount`
  - `unknownEvidenceCount`
  - `numericConversionCost`
  - `defaultConsumptionPenalty`
  - `scopeDistance`
  - `locality`
  - `lineDistance`
  - `symbolId`
Type-distance scoring is intentionally heuristic rather than compiler-complete: it should understand common numeric-family promotions (`min16*`, `half`, `float`, `double`, `int`, `uint`) and expression-result shaping well enough to stabilize overload choice without introducing new schema/protocol fields, but known user-defined/object mismatches, bool mismatches, and unsupported numeric-shape mismatches must outrank locality. Safe numeric scalar-to-vector broadcast should stay in the numeric-cost bucket instead of being treated as an automatic strong mismatch.
The settled callable winner contract is shared beyond the interactive worker:
  - `src/scripts/shader-viewer-v2/shared/callable-ranking-core.js` is the single source of truth for signature param parsing, default-parameter-aware arity ranges, numeric compatibility, late default-consumption tie-breaks, and same-line text-only call evidence helpers
  - interactive resolution still layers document-aware enclosing-call recovery and semantic expression typing on top of that shared ranking core
  - runtime parser and generator fallback scan use the same shared ranking core for recoverable same-line callsites so `resolvedOverloadKey` stays aligned with the interactive winner contract
Function binding resolution must allow forward references (callee declared later in file) while keeping value-like bindings line-gated by declaration order.

### 6.1 Query Engine Internal Flow

`worker/semantic/query-engine.ts` is the stable query facade, while `worker/semantic/interactive-query-session.ts` owns the shared semantic selection layer behind hover, definition, references, signature help, completion callable ordering, and function-token classification. The normative flow remains request-context first, routed domain second, overload/member/include specialization last.

```mermaid
flowchart LR
  A["createQueryEngine / createQueryEngineSync"] --> B["createInteractiveQuerySession / Sync"]
  B --> C["createIntelliSenseRequestContext"]
  C --> D["routeQueryContext"]
  D -->|"include literal"| E["resolveIncludeTarget"]
  D -->|"member access"| F["resolveMemberChain + collectStructFieldSymbols"]
  D -->|"identifier / call"| G["resolveIdentifierCandidates / resolveCall"]
  G --> H["inferCallArgumentsAtPosition"]
  H --> I["collect local + overlay + project callables"]
  I --> J["sortOverloads"]
  J --> K["definition / hover / refs / signature help seed"]
```

- Construction contract:
  - `createQueryEngineSync(...)` and `createQueryEngine(...)` are the only query-engine construction entrypoints.
  - Both must delegate to one `createInteractiveQuerySession*` path instead of rebuilding separate per-feature query engines inline.
  - `interactive-query-session.ts` must build exactly one `IntelliSenseRequestContext` through `createIntelliSenseRequestContext(...)` per request/session.
  - The async path must remain cancel-aware and may yield once at `query-engine:prepared` before the session object is assembled.
- `IntelliSenseRequestContext` is the request-local cache and reachability bundle shared by all semantic reads in that request. It must include:
  - active `doc`
  - transitive `includeTargets`, extended by `analysisOverlay.extraReachableFileIds`
  - reachable open include documents
  - request-local overlay documents plus overlay symbol maps by id and by name
  - include lookup, known file ids/files, and identifier-resolver state
  - reachable type buckets, reachable macro names, and the known type set used by expression typing
  - memoized per-line scope chains and per-request type/function/struct-field lookup caches
- Entry routing contract:
  - `resolveCall(...)`, `resolveCallAtIdentifier(...)`, and `resolveIdentifierCandidates(...)` must all start from `routeQueryContext(...)`.
  - `Comment` context is terminal for semantic resolution; the query engine should return no semantic result from comment positions.
  - `getRequestScopeChain(...)` is memoized per line and reused by call inference, expression typing, and overload ranking.
- Call-resolution flow:
  1. `resolveCall(...)` must recover the enclosing call through `inferCallArgumentsAtPosition(...)` from `doc.source`, not only from `lineText.slice(0, cursorCol)`.
  2. `argIndex` stays left-of-cursor and is derived from the active frame's comma count.
  3. If a matching `)` is recoverable, `argCount` and `argTypes` must be inferred from the full argument list; otherwise they fall back to the partial left-of-cursor slice.
  4. Expression typing should stay heuristic but semantic-first: identifier binding/type-ref lookup first, then function-call return inference, constructor/cast inference, and numeric literal fallback.
  5. Callable candidates are collected from local document symbols, request-local overlay symbols, and include-visible project symbols; intrinsics remain globally visible.
  6. Callable candidates are deduped by exact `name + signature`, then ranked once, and `best` is the first ranked symbol.
- Completed-call identifier flow:
  - `resolveCallAtIdentifier(...)` exists so a cursor on `Foo` in `Foo(...)` can still seed the same overload as a cursor inside the argument list.
  - Probe columns must be attempted in this order:
    - recovered matching `)` column
    - recovered `(` column plus one
    - identifier end column plus one
    - current cursor column
  - The first recovered call whose callee name matches the identifier becomes the shared call-resolution seed for definition, hover, references, and signature help.
- Identifier-resolution flow:
  1. If the cursor is inside a `#include` literal, `resolveIdentifierCandidates(...)` should emit the synthetic include-target symbol rather than value/type candidates.
  2. If the routed context is member access, the engine should resolve the member chain first and return struct fields only.
  3. Otherwise the engine merges active local symbols, reachable overlay symbols, and reachable project symbols for that name.
  4. If binding resolution identifies a concrete `symbolId`, that symbol is moved to the front before generic dedupe so bound values/types beat locality-only order.
  5. If the same identifier is also a callable callsite, only callable candidates are reranked with the shared overload policy.
  6. Non-callable identifier results then return in stable deduped order.
- Primary-target flow:
  - `resolvePrimaryTargetAtPosition(...)` is the shared worker-level entrypoint for hover, definition, and references.
  - It must decide one final target kind in this order: comment none, include target, member-access target, exact declaration-under-cursor, callable overload winner, then generic identifier best symbol.
  - Context-aware filtering (`TypePos`, `MemberAccess`, `Directive`, `ValuePos`) belongs to this shared primary-target flow rather than to hover-only fallback logic.
  - Direct declaration names under the cursor must keep their own symbol even when generic routed filtering would otherwise prefer a same-name value/function candidate.
  - This declaration-self preference must apply the same way for declarations originating from embedded ShaderLab HLSL blocks.
  - Hover, definition, and references must consume that shared primary target instead of each feature owning a separate last-step winner-selection path.
- Include-target resolution flow:
  - prefer include-graph lookup matches when the target file is known
  - otherwise score normalized literal matches, relative-parent candidates, basename matches, same-root matches, and `ShaderLibrary` suffix heuristics against known files
  - the highest-scoring candidate becomes the synthetic include-target symbol
- Location shaping flow:
  - `toLocations(...)` should rank current-file symbols first, reachable include targets second, and other files last
  - same-file line proximity is a secondary score only after file locality
- Overload ranking flow:
  - ranking input is the current file id, current line, per-line scope chain, include targets, inferred `argCount`, and inferred `argTypes`
  - same-arity evidence must be decided before scope/locality tie-breaks
  - `analyzeTypeCompatibility(...)` must keep `strongMismatch`, `unknownEvidence`, and `numericConversionCost` separate
  - strong mismatches include user-defined/object mismatches, object-vs-numeric mismatches, bool-vs-non-bool mismatches, and unsupported numeric shape mismatches
  - safe numeric scalar-to-vector broadcast is allowed to compete through `numericConversionCost`; it is not an automatic strong mismatch

### 6.2 Identifier Protocol

Shader Viewer v2 uses separate identifier domains. Identity fields are not interchangeable across domains, and canonical linkage should stay anchored to the domain-specific IDs below instead of inferred fallback keys.

- Canonical identity domains:
  - symbol identity: `symbolId`
  - reference identity: `refId`
  - binding identity: `bindingId`
  - type identity: `typeRefId`
  - scope identity: `scopeId`
- Persisted schema payloads under `viewer-v2/**` should emit canonical IDs for their own domain and keep cross-domain links explicit:
  - symbols/references link through `symbolId`
  - bindings may mirror symbol linkage through `symbolId`, but `bindingId` remains the canonical binding identifier
  - type/binding/scope relationships should use `typeRefId` / `scopeId` directly rather than re-deriving them from symbol names or lookup keys
- Runtime-normalized opened-document data may fill compatibility metadata such as `symbolKey`, `resolvedOverloadKey`, `callsiteId`, `branchState`, and `declContext`, but those fields do not replace the canonical domain IDs above.
- `symbolKey` is a derived stable lookup key, not a canonical relational identifier:
  - persisted and runtime-normalized symbol surfaces should keep it populated for stable lookup/search/index shaping
  - linkage, resolution, dedupe, and invariant checks should prefer `symbolId` and the other canonical domain IDs whenever those IDs exist
- Callable overload identity remains schema-4.0-compatible:
  - `signatureHash` is the canonical overload identity for callable symbols in schema 4.0
  - `resolvedOverloadKey` is the reference-side mirror of the resolved callable symbol's `signatureHash`
  - `overloadGroupId` groups related overload families only and must not be treated as the canonical overload identity
- Runtime-only synthetic namespaces must stay out of persisted `viewer-v2/**` payloads:
  - synthetic runtime-only IDs/keys include `sym:include-target:*`, `include-target:*`, `field:${symbolId}`, and `use:${refId}`
  - `bind:${symbolId}` remains the canonical binding identity pattern across both persisted binding tables and runtime semantic IR

## 7. Runtime Data Contract (Schema 4.0)

Root: `book/public/generated/<version>/viewer-v2/**`

### 7.1 `manifest.json`

Required fields:

- `schemaVersion: "4.0"`
- `files[]`
- `includeGraph[]`
- `languageCatalogPath`
- `domainIndexPaths` (`macro/include/type/value`)
- `typeTablePaths[]`
- `bindingTablePaths[]`

`files[]` entries and `files/*.json` payloads use `displayPath` as the logical IDE/search path.  
`displayPath` is not a public route contract.

### 7.2 Domain/Type/Binding Chunks

- `domains/*-index.json` + `domains/*-*.json`
- `types/type-table-index.json` + `types/type-table-*.json`
- `bindings/binding-table-index.json` + `bindings/binding-table-*.json`

Chunking target: ~1MB, stable ordering for low git churn.

## 8. RPC Contract

Requests:

- `configureProject`
- `setHighlightAnalysisMode`
- `setPreprocessSnapshotCacheDebugMode`
- `setExternalMacros`
- `openDocument`, `updateDocument`, `closeDocument`
- `refreshDocumentAnalysis`
- `getCompletions`, `getHover`, `getDefinitions`, `getReferences`
- `getSignatureHelp`, `getDocumentSymbols`, `getDiagnostics`
- `getInactiveBranchRanges`
- `getSemanticTokens`
- `getMacroControlCatalog`
- `mapHostToEmbedded`, `mapEmbeddedToHost`
- `applyPrecisePreprocessSnapshot`
- `computePrecisePreprocessSnapshot`

Notifications:

- `publishDiagnostics`
- `highlightAnalysisProgress`

Additional internal request payload contracts:

- `setHighlightAnalysisMode`
  - request: `{ preciseBranchTracking: boolean; progressToken?: string | null }`
  - response: `{ ok: true }`
- `setPreprocessSnapshotCacheDebugMode`
  - request: `{ verifyPersistedPreciseSnapshots: boolean }`
  - response: `{ ok: true }`
- `setExternalMacros`
  - request: `{ enabledMacros: string[]; progressToken?: string | null }`
  - response: `{ ok: true }`
- `refreshDocumentAnalysis`
  - request: `{ fileId: string; progressToken?: string | null }`
  - response: `{ ok: true }`
- `getMacroControlCatalog`
  - request: `{ fileId: string }`
  - response: `{ contextMacros: string[]; sourceFileIds: string[] }`
- `getInactiveBranchRanges`
  - request: `{ fileId: string }`
  - response: `{ fileId: string; docVersion: number; ranges: Array<{ startLine: number; endLine: number }> }`
- interactive read payloads
  - `getCompletions`, `getHover`, `getDefinitions`, `getReferences`, `getSignatureHelp`, and `getSemanticTokens` may carry `documentSnapshot?: { source: string; version: number }`
  - the interactive worker must materialize that snapshot before running the read so unsaved Monaco edits do not have to synchronously travel through the heavier dependent-refresh path
  - `getCompletions`, `getHover`, `getDefinitions`, `getReferences`, and `getSignatureHelp` may additionally carry `interactiveAccuracy?: InteractiveAccuracyHint`
  - Monaco now uses separate LS request lanes for progressive interactive reads:
    - `hover:fast:<fileId>` / `hover:precise:<fileId>`
    - `completion:fast:<fileId>` / `completion:precise:<fileId>`
    - `signature:fast:<fileId>` / `signature:precise:<fileId>`
  - shared internal interactive shapes:
    - `InteractiveMeta = { analysisRoute: "precise" | "fast"; isFallback: boolean; fallbackReason?: "cancelled" | "not-ready" | "error" }`
    - `InteractiveAccuracyHint = InteractiveMeta & { analysisOverlay?: AnalysisContextOverlay | null }`
    - `AnalysisContextOverlay = { hostContext?: Record<string, unknown> | null; extraReachableFileIds?: string[]; extraMacros?: string[] }`
- `analysisOverlay.hostContext` is now populated for the first host/pass bridge tranche with a runtime-local shape:
    - `{ mode: "host-bridge"; ownerFileId: string; hostShaderFileId: string | null; hostProgramBlockId: string | null; hostProgramBlockIds: string[]; hostProgramResolution: "auto" | "manual" | "all" | "ambiguous"; includeAllHostPrograms: boolean; manualExtraFileIds: string[]; bridgeIncludeChains: Array<{ programBlockId: string; edges: Array<{ ancestorFileId: string; childFileId: string; includeLine: number }> }> }`
    - when `hostProgramResolution === "auto"` and `hostProgramBlockIds.length > 1`, the bridge is using an auto-inferred shared context derived from one best-ranked block group that still shares common shortest include ancestry to the owner file rather than one unique block
    - host-bridge `extraMacros` are intentionally narrower than `.shader` current-context suggestions: they include only real local `#define` names plus recognized `#include_with_pragmas` helper keywords, and must not auto-activate pass variant keywords from `#pragma multi_compile*` / `#pragma shader_feature*`
- `applyPrecisePreprocessSnapshot`
  - request: `{ fileId: string; version: number; analysisKey: string; sourceHash: string; snapshot: SerializedPrecisePreprocessSnapshot; analysisOverlay?: { hostContext?: Record<string, unknown> | null; extraReachableFileIds?: string[]; extraMacros?: string[] } | null }`
  - response: `{ ok: true; applied: boolean }`
- `computePrecisePreprocessSnapshot`
  - request: `{ fileId: string; analysisKey: string; documentSnapshot?: { source: string; version: number }; progressToken?: string | null; analysisOverlay?: { hostContext?: Record<string, unknown> | null; extraReachableFileIds?: string[]; extraMacros?: string[] } | null }`
  - response: `{ fileId: string; version: number; analysisKey: string; sourceHash: string; snapshot: SerializedPrecisePreprocessSnapshot }`

Additional internal interactive response contracts:

- `getHover`
  - response: `{ hover: ViewerV2Hover | null; meta: InteractiveMeta }`
- `getCompletions`
  - response: `{ items: ViewerV2CompletionItem[]; meta: InteractiveMeta }`
- `getSignatureHelp`
  - response: `{ help: ViewerV2SignatureHelp | null; meta: InteractiveMeta }`
- `getDefinitions`
  - response: `{ locations: ViewerV2Location[]; meta: InteractiveMeta }`
- `getReferences`
  - response: `{ locations: ViewerV2Location[]; meta: InteractiveMeta }`
- `InteractiveMeta`
  - shape: `{ analysisRoute: "precise" | "fast"; isFallback: boolean; fallbackReason?: "cancelled" | "not-ready" | "error" }`
  - current main-thread display policy:
    - hover/completion/signature help may derive visible route/status UI from `meta`, but the shipped contract now uses the attached overlay rather than inline fallback strings
    - definition/references must not synthesize user-visible fallback copy from `meta` in the current contract

Additional internal notification payload contracts:

- `highlightAnalysisProgress`
  - payload: `{ progressToken: string; recursiveVisitCount: number }`

## 9. Viewer/Workspaces Contract

- Viewer (`/ide`) is read-only.
- Workspaces (`/ide/workspaces`) is editable virtual project mode.
- Virtual workspace files are first-class IntelliSense inputs:
  - virtual `.shader` files must participate in host-bridge candidate collection
  - virtual HLSL-family files must participate in manual HLSL bridge candidate collection
  - virtual include edges must merge into the runtime include graph used by both workers
  - virtual file edits and any workspace mutation that changes virtual file content, path, or file-set membership must rebuild include-graph state and resync both workers before auto-open, diagnostics, semantic highlighting, or other interactive reads depend on that context
  - unopened/static virtual payload reads must prefer source in this order:
    - live Monaco model
    - session snapshot
    - persisted workspace state
  - workspace bridge resolution, preprocess truth, semantic highlighting, hover/F12/references, and diagnostics must stay on the same worker-owned request-context / merged-semantic-context / `publishDiagnostics` path as generated project files
- Editor mode selection uses a toolbar list UI (`View` / `Edit`) instead of a toggle button.
- Workspaces route initializes in edit mode and re-applies editability after model switches (no initial view-mode flash).
- On Workspaces page, editor mode toggle is enabled only when the active tab is a virtual workspace file; otherwise the control is disabled and runtime stays in `View` mode.
- Workspaces route does not auto-open a default viewer file on first entry; it starts with no forced file tab unless URL/session provides a target file.
- Workspaces session/recent-history restore is virtual-only:
  - `edit` page tab/session snapshots may restore virtual workspace files only
  - non-virtual viewer files must not be persisted back into the Workspaces route `file` query or used as sticky Workspaces restore targets
- Workspaces now persist as a named collection of virtual-workspace snapshots under the version-scoped storage key:
  - the Files-panel workspace controls on `edit` can switch existing snapshots, create a fresh snapshot, rename the active snapshot, or delete the active snapshot through the compact workspace-menu control
  - the Files header keeps workspace controls visually separated from file-level create / ZIP actions so the header stays legible on narrow layouts
  - switching saves the current active snapshot before restoring the selected snapshot
  - renaming updates the target snapshot name in place without disturbing unrelated saved workspaces
  - deleting the active workspace removes only that snapshot and then falls back to another saved workspace so the collection never becomes empty
  - active-workspace reset clears only the current snapshot and preserves any other saved workspaces in the collection
- Workspace create/rename/delete/reset/import-extension actions must flow through the reusable modal-backed dialog system behind `workspace/file-prompts.ts`; browser-native `prompt`, `confirm`, and `alert` are not part of the supported workspace mutation path.
- Same-folder workspace create-file collisions for identical filename + extension must auto-resolve to `name_1.ext`, `name_2.ext`, ... instead of failing the mutation.
- `Localize To Workspace` from a read-only viewer file must create a mirrored `Assets/Localized/...` workspace file, switch to the Workspaces route on the same host, and keep that localized file active in `Edit` mode.
- Code-route export downloads the current file bytes, Workspaces export downloads a ZIP assembled from the current virtual workspace file set, and the Graph page keeps export disabled instead of reusing the last editor model's file bytes implicitly.
- Workbench page navigation, Copy Link restore, and route/share transitions must derive URLs from `window.location.origin` / the current host; local runtime validation on `localhost` must not jump to the canonical production origin.
<<<<<<< Updated upstream
=======
<<<<<<< HEAD
<<<<<<< Updated upstream
=======
=======
>>>>>>> main
>>>>>>> Stashed changes
- The main toolbar now renders `Copy Embed` immediately to the right of `Copy Link`.
- `Copy Embed` copies a ready-to-paste `<iframe>` snippet instead of a raw URL:
  - default snippet contract: `width:100%`, `border:0`, `title="Unity Web Shader IDE Embed"`, and `display:block`
  - iframe height is derived from the currently visible code line span at copy time:
    - non-empty Monaco selection: use that selected line span
    - otherwise: use the active file line count
    - add a small vertical breathing-room allowance around that visible code span, then clamp the copied iframe height to `120px - 720px`; once the visible code would exceed the cap, the iframe keeps the capped height and the embedded editor scrolls internally
  - the copied embed URL must always include `embed=code&embedMode=readonly`
  - when the Monaco editor has a non-empty selection, `Copy Embed` must also append `startLine` / `endLine` for the selected line span instead of copying only the whole-file/caret location
- Public embed query contract is:
  - `embed=code`
  - `embedMode=readonly|editable`
  - `startLine=<positive int>` (optional, meaningful with `embed=code`)
  - `endLine=<positive int>` (optional, meaningful with `embed=code`)
- `embed=code` is meaningful only on code/editor surfaces:
<<<<<<< Updated upstream
  - `/ide`, `/ide/workspaces`, and locale variants must normalize embed intent before bootstrap and expose it through root datasets (`data-svv2-embed-surface`, `data-svv2-embed-mode`) so iframe entry never flashes the full IDE chrome before the code-only shell applies
=======
<<<<<<< HEAD
  - `/`, `/ide`, `/ide/workspaces`, and locale variants must normalize embed intent before bootstrap and expose it through root datasets (`data-svv2-embed-surface`, `data-svv2-embed-mode`) so iframe entry never flashes the full IDE chrome before the code-only shell applies
=======
  - `/ide`, `/ide/workspaces`, and locale variants must normalize embed intent before bootstrap and expose it through root datasets (`data-svv2-embed-surface`, `data-svv2-embed-mode`) so iframe entry never flashes the full IDE chrome before the code-only shell applies
>>>>>>> main
>>>>>>> Stashed changes
  - explicit `embed=code` / `embedMode=...` requests must be replayed from `window.location.search` in a tiny pre-bootstrap inline step, because the public routes are statically rendered and cannot rely on request-time SSR query handling alone
  - code/edit routes opened inside an iframe without explicit embed params may auto-promote themselves to that same readonly code-only shell before bootstrap; this fallback must not override an already explicit `embed=code` request
  - `/ide/index`, `/ide/graph`, `/ide/docs` (+ locale variants) ignore `embed=code` and stay ordinary non-embed pages
  - if a code-route deep-link `page` override points at a non-code surface while embed mode is active, bootstrap must clamp back to the route-owned code/edit surface instead of leaving the iframe in a hidden non-code page state
  - if `startLine` and `endLine` are both present under `embed=code`, the Monaco surface must clamp them to the current model and render only that visible line span by hiding lines outside the requested range
  - without a non-empty editor selection, `Copy Embed` may omit `startLine` / `endLine` and keep the broader file-level embed behavior
- `embedMode=editable` is only honored on `/ide/workspaces`:
<<<<<<< Updated upstream
  - `/ide/` remains read-only even when `embedMode=editable` is requested manually
=======
<<<<<<< HEAD
  - `/` and `/ide/` remain read-only even when `embedMode=editable` is requested manually
=======
  - `/ide/` remains read-only even when `embedMode=editable` is requested manually
>>>>>>> main
>>>>>>> Stashed changes
  - iframe auto-promotion without explicit query still defaults to readonly on both code and workspaces routes
  - copied embed snippets still default to readonly on both routes; editable is a public override, not a separate toolbar toggle
- Workspaces embed shares reuse the existing compressed `svws` workspace payload and active-file restoration path; no server-side short-link or persisted share registry is part of the contract.
- `Copy Embed` enablement is intentionally narrower than `Copy Link`:
  - enabled on code surface only when a real file is open (not Quick Start / empty code surface)
  - enabled on Workspaces only when the active workspace contains at least one file
  - disabled on `index`, `graph`, and `docs`
- Very large Workspaces embeds may still be copied, but if the final iframe snippet exceeds `7000` characters the runtime must surface a soft warning that recommends `Export ZIP` as the safer transfer path.
- When `embed=code` is active, the shell must hide topbar, feature navigation, files/outline panels, toolbar, tab strip, footer, and non-code page chrome so only the Monaco-centered code area remains visible inside the iframe.
- That code-only embed shell contract must still hold under the generic mobile breakpoint:
  - narrower iframe widths (for example `800px`) must keep the shell/workbench as one filling row
  - hidden files/outline mobile rows must not collapse the code plane to a few pixels
<<<<<<< Updated upstream
=======
<<<<<<< HEAD
>>>>>>> Stashed changes
=======
>>>>>>> main
>>>>>>> Stashed changes
- Main thread should reapply the latest known diagnostics markers on hydration/mode transitions and rely on worker `publishDiagnostics` updates instead of sequentially refetching every open file.
- Workspace bridge settings must affect diagnostics through that same worker-owned path; if a workspace `.hlsl` file is interpreted under a workspace `.shader` host bridge, diagnostics must follow the same overlay/preprocess truth seen by semantic highlighting and interactive queries.
- Index (`/ide/index`, `/en/ide/index`, `/zh/ide/index`, `/ja/ide/index`) renders a searchable symbol index backed by hydrated schema 4.0 project symbols.
- Index search supports kind filtering and should navigate selected symbol locations into Shader Viewer (`code`) page with file/line/col sync.
- Graph (`/ide/graph`, `/en/ide/graph`, `/zh/ide/graph`, `/ja/ide/graph`) renders the reference graph runtime in IDE workbench and uses schema 4.0 manifest include graph data.
- Graph host/runtime event contract is centralized in `src/scripts/shader-viewer-v2/graph/events.ts` (`shader-refgraph:set-root`) to keep bootstrap and graph runtime in sync.
- Graph node file-link action in IDE host must navigate to the canonical IDE code route (`/`, `/en/`, `/zh/`, `/ja/`) with `file` query for the selected node file.
- Workbench page-id alias parsing (`viewer/workspaces/symbol-index/reference-graph/documents`) is centralized in `state/workbench-state.ts` and reused by bootstrap/share-link flows.
- Graph page applies focus layout mode so include-graph canvas can use full main width while side file/outline panels are hidden.
- Main workbench grid keeps fixed row ownership (`toolbar`, `tabs`, `workbench`, `footer`) even when page-specific rows are hidden.
- The row ownership invariant is enforced by explicit CSS grid areas on `.shader-viewer-v2-main` to avoid auto-placement drift when hidden rows exist.
- Workbench page surface mode is resolved centrally (`resolveViewerV2WorkbenchPageMode`) and mirrored to `data-svv2-page-mode` on `.shader-viewer-v2-main` and `.shader-viewer-v2-shell`.
- Non-code surfaces (`index/graph/docs`) must collapse the tabs grid row explicitly (`auto 0 minmax(0,1fr) auto`) instead of relying on `hidden` auto-placement behavior.
- Shader Viewer (`/`, with `/ide` compatibility) opens with a dedicated Quick Start tab selected by default.
- Quick Start is a tab surface (`# 시작하기`/`# Getting Started`) with representative `.shader`/`.hlsl`/`.compute` file actions.
- Quick Start may additionally expose domain-focused categories (for example Fullscreen/PostProcessing, UI/2D, Legacy CG/CGINC) when matching files exist in the loaded manifest.
- Quick Start HLSL picks should prioritize frequently reused pass-entry files (for example `ShadowCasterPass`, `DepthOnly/DepthNormals`, `SSAO`) before generic shader-library files.
- Quick-start surface layout uses vertical category sections with horizontally arranged file-action buttons.
- Files panel on Shader Viewer page includes a single Quick Start entry button that opens the Quick Start tab.
- Code/Edit workbench routes keep a temporary session snapshot (`sessionStorage`) of open tabs, active tab, and per-file cursor position, and restore it when returning via feature navigation (unless explicit deep-link/workspace-share location is provided).
- The workbench also keeps a version-scoped recent-history snapshot (`localStorage`) for the current page surfaces:
  - `code` / `edit`: nested editor tab state + active tab + cursor history
  - `graph`: last selected root file + persisted overlay settings snapshot
  - `docs`: last active help document
  - `index`: last query + kind filter
- Those page memories are independent:
  - opening a file on `code` / `edit` must not overwrite the remembered `graph` root
  - `graph` should restore its own last root selection and overlay settings or fall back to route/manifest defaults, not the current editor file
- Startup restore precedence is:
  - explicit deep link / workspace share / explicit help-doc query
  - otherwise recent history for the active workbench page
  - otherwise editor page session snapshot for `code` / `edit`
- Graph recent history is primed independently of the current page restore:
  - startup should always seed graph root + overlay settings into the graph host dataset when preserved history is valid
  - explicit deep links still win for the current page, but they must not erase the remembered graph page state
- Any schema failure, missing-file mismatch, or missing-doc mismatch in preserved workbench history must evaporate the affected persisted history automatically instead of leaving stale restore state behind.
- Manual `최근 기록 보존 > 기록 삭제` also evaporates that preserved history immediately and leaves passive persistence suspended until the next explicit state-changing save path resumes it.
- Editor zoom storage fallback must treat missing/empty persisted values as unset and initialize to `100%` (no implicit clamp to minimum).
- Editor zoom minimum remains user-adjustable down to `25%`.
- Project symbol hydration uses bounded network retries and supports stale same-build chunk cache fallback on chunk-fetch failure.
- Project symbol hydration stays externally anchored at `src/scripts/shader-viewer-v2/symbol-index-loader.ts`, but internal ownership is split into:
  - `symbol-index-loader-shared.ts`: loader-local types, cache-key builders, build-version resolution, and chunk/index identity validation
  - `symbol-index-loader-checkpoint.ts`: session-scoped hydration checkpoint lifecycle
  - `symbol-index-loader-cache.ts`: Cache API I/O, TTL handling, cached payload eviction, and stale cache purge
  - `symbol-index-loader-transport.ts`: retrying fetch, index-context loading, chunk loading, and bounded concurrency helpers
- internal debug setting `Disable Symbol Cache` must bypass Cache API reads/writes and hydration-checkpoint reads/writes without deleting existing cache contents:
  - toggling it should request project-symbol hydration again so the next load follows the selected cold-or-cached policy
  - the currently installed project-symbol snapshot must stay visible until the replacement hydration succeeds
- Cached project-symbol index/chunk payloads must be identity-validated before reuse:
  - incompatible cached entries (`schemaVersion`, `kind`, `versionDir`, `buildVersion`, `chunkKey`, or domain mismatch) are evicted immediately
  - after eviction, hydration falls back to network re-download for the affected index/chunk instead of trusting the stale cache entry
- Project symbol hydration must keep a session-scoped chunk checkpoint so unexpected aborts stay resumable:
  - hydration writes completed chunk cache keys after each successful chunk load
  - refresh/retry should reuse already cached completed chunks and continue with the remaining chunk set instead of re-downloading the whole project-symbol dataset from zero
  - successful full hydration clears the checkpoint
- Mixed build versions across hydrated domain/type/binding indexes must abort project-symbol hydration before project state is configured, so cross-build symbol datasets are never merged into one runtime state.
- Main-thread project-symbol hydration orchestration is phase-separated:
  - `project-symbol-hydration-controller.ts` stages `loadProjectSymbolsWithCache(...) -> configureProjectState(...) -> install hydrated state`
  - runtime tracing must distinguish `project-symbol-hydration-start`, `project-symbol-load-failed`, `project-symbol-configure-failed`, and `project-symbol-install-success`
  - load failure and configure failure must be traced/logged as separate phases instead of being collapsed into one generic chunk-load failure
  - successful refresh is installed only after both load and configure succeed
- Post-success refresh failure is non-destructive:
  - if hydration has never succeeded, failure still enters the existing failed + retry UI state
  - if hydration has succeeded before, refresh failure must keep the last successful symbol/index snapshot active and show a refresh-warning state instead of clearing cross-file IntelliSense immediately
  - configure failure after prior success should best-effort restore the previously installed project-symbol payload before leaving the runtime in refresh-warning state
- Runtime state must distinguish hydration failure classes:
  - first-load failure remains the terminal failed + retry state for the current session
  - post-success refresh failure is a warning state layered on top of the last successful installed symbol snapshot
  - internal failure bookkeeping may retain phase/message detail (`load` vs `configure`), but that detail is runtime-local and must not widen LS protocol or generated schema
  - loader-side load failures should also retain a runtime-local `failureKind` such as `indexFetch`, `chunkFetch`, `mixedBuild`, `missingChunkEntries`, `invalidPayload`, or `servedTreeMismatch`
- Toolbar/status/index UI must distinguish first-load failure from post-success refresh failure:
  - first-load failure may continue to use the existing `IntelliSense limited` / retry language
  - post-success refresh failure must communicate `previous symbols still active` rather than implying that cross-file IntelliSense backing state was lost
  - when the retained `failureKind` is `servedTreeMismatch`, detail/status copy should explain that the generated symbol tree is only partially available rather than presenting it as a generic chunk-load error
- Interactive LS read requests (`completion`/`hover`/`definition`/`references`/`signature help`/`semantic tokens`) should use request-keyed stale-response coalescing (`feature:fileId`) plus worker `cancelRequest` propagation so superseded cursor requests do not keep winning or consuming worker time.
- Toolbar symbol status must expose a manual retry action when hydration failed or refresh-warning state is present, and must ignore duplicate retry clicks while hydration is already in flight.
- IDE topbar right group should render site counter text as plain English labels (`total: ... today: ...`) using `/api/site-counter` payload values.
- In responsive mobile layout (`max-width: 980px`), the topbar counter text is hidden to preserve topbar space.
- In responsive mobile layout (`max-width: 980px`), the main toolbar must wrap instead of hiding the right-side controls:
  - the detailed-settings button stays visible and actionable
  - symbol status text may wrap onto its own row
  - code-page tab context menus must expose `Close Current Tab` and `Close All Tabs` in addition to existing file actions
- Files/outline collapse buttons use Lucide chevrons instead of raw text arrows, and switch to vertical up/down chevrons on mobile narrow layouts.
- On touch mobile code surfaces, a stationary tap may enter typing/focus mode, but a vertical drag gesture beyond the mobile threshold must suppress the synthetic tap-to-type transition for that gesture.
- In narrow mobile layout (`max-width: 640px`), topbar switches to two rows (feature tabs first, locale/github controls second) so feature navigation remains readable.
- IDE route HTML meta description (`description`) should include the literal keyword `intellisense`.
- IDE route HTML should publish social preview image metadata (`og:image`, `twitter:image`) using shared site OG asset (`/images/ogImage.jpg`) and `twitter:card=summary_large_image`; file asset URLs must not append a trailing slash.
- IDE route HTML shell should expose a `<noscript>` fallback summary for non-JS crawlers/basic browsers, including representative URP/Core shader file IDs and route links (`code/workspaces/index/graph/docs`).
- IDE code route (`/`, `/en/`, `/zh/`, `/ja/`) should publish `WebApplication` structured data and act as the canonical product surface for crawler discovery.
- IDE secondary routes (`workspaces/index/graph/docs`) should publish lighter `WebPage`-level structured data plus breadcrumb context, not compete with the code route as equivalent app surfaces.
- Workspaces extends project symbols with virtual files; built-in viewer symbols remain available.
- Root virtual folder name is `Assets`.
- Workspace `copy relative path` action must include the root folder name (for example `Assets/Shaders/MyFile.hlsl`).
- Workspace create-file flow should let the user choose a starter template, not only a raw extension; the chosen template controls both the extension and the initial source payload.
- Workspace new-file `.shader` templates should target the vendored Unity 6.3 / URP 17.3 baseline set:
  - `.shader (URP forward starter)` remains the default `.shader` template and should keep the forward-only baseline:
    - `UniversalForwardOnly`, `ShadowCaster`, `DepthOnly`, `DepthNormalsOnly`, `Meta`
    - `_CLUSTER_LIGHT_LOOP` instead of deprecated `_FORWARD_PLUS`
    - built-in helper includes for `ShadowCasterPass.hlsl`, `DepthOnlyPass.hlsl`, `DepthNormalsPass.hlsl`, and `UniversalMetaPass.hlsl`
    - `UniversalGBuffer`, `MotionVectors`, `XRMotionVectors`, and `Universal2D` stay opt-in follow-up passes instead of silently widening the default starter
  - `.shader (uGUI Image / Canvas UI)` should follow a UI-oriented ShaderLab contract rather than a Lit/UniversalForward contract:
    - stencil properties for `Mask`
    - `UNITY_UI_CLIP_RECT` handling for `RectMask2D`
    - `UNITY_UI_ALPHACLIP`
    - `ZTest [unity_GUIZTestMode]`
    - transparent UI queue / straight-alpha blend state appropriate for `CanvasRenderer`
    - `TransformObjectToHClip` plus sprite-UV pass-through as the conservative default path
  - `.shader (URP Fullscreen Blit / PostFX)` should follow the URP full-screen blit contract:
    - hidden `_BlitTexture`
    - `_BlitScaleBias`
    - full-screen triangle vertex path
    - compatibility with `Full Screen Pass Renderer Feature` or `AddBlitPass`-driven effects
  - `.shader (URP Particles Unlit)` should stay aligned with the vendored `ParticlesUnlit.shader` package structure:
    - particle blend/state properties
    - `ParticlesUnlitInput.hlsl`
    - `ParticlesUnlitForwardPass.hlsl`
    - depth / depth-normals helper passes
- Workspace new-file `.urtshader` templates should follow the vendored Unity 6.3 / URP 17.3 Unified RT wrapper shape:
  - `#pragma only_renderers ...`
  - `UNIFIED_RT_GROUP_SIZE_*`
  - `UNIFIED_RT_RAYGEN_FUNC`
  - sibling `.hlsl` include
  - workspace `.urtshader` files should use the HLSL language path, not the ShaderLab path
- Workspace should expose two distinct `.hlsl` starter templates in the create-file picker:
  - `.hlsl (URP helper include)` should start from current Unity 6.3 / URP 17.3 helper includes (`Core.hlsl`, `Lighting.hlsl`) and demonstrate main-light evaluation through `GetMainLight(TransformWorldToShadowCoord(...))`
  - `.hlsl (Shader Graph Custom Function)` should target Unity 6.3 Shader Graph file-mode usage and include:
    - `SHADERGRAPH_PREVIEW`
    - matching `{Name}_float` / `{Name}_half` entrypoints
    - guidance that the Shader Graph node `Name` must stay aligned with the function base name
- Workspace new-file include-oriented templates (`.hlsl`, `.hlsli`, `.cginc`) should emit include guards (`#ifndef/#define/#endif`) to reduce duplicate declaration conflicts on repeated include chains.
- Workspace new-file `.hlsli` and `.cginc` templates should stay as small reusable helper skeletons instead of pretending to be full pass files.
- Workspace new-file `.compute` templates should start from a practical minimal `CSMain` RWTexture sample instead of an empty file.
- Workspace new-file `.txt` templates should be intentionally empty.
- Workspace include resolution supports relative paths between virtual files.
- Workspace include literal definition should also resolve to viewer/project files via include-literal fallback matching.
- Include literal definition resolution should prefer valid known-file targets; when include-graph mapped target is unavailable, fallback matching (relative-path, suffix, base-name) should still return the best reachable file.
- ShaderLab `Properties` block declarations are indexed as document-local symbols so `_BaseMap`/`_BaseColor` style names resolve in embedded HLSL usage.
- Documents (`/ide/docs`) help content is sourced from the `ideHelpDocs` Astro content collection rooted at:
  - `src/scripts/shader-viewer-v2/docs/content/{ko,en,zh,ja}/*.md`
  - Each help markdown file must declare frontmatter: `title`, `summary`, `section`, `order`.
  - Locale sets should stay mirrored by doc id (`overview`, `shortcuts`, `workspace-files`, `intellisense-basics`, `troubleshooting`).
  - Collection/module loading must stay locale-scoped (`ko/*.md`, `en/*.md`, `zh/*.md`, `ja/*.md`) instead of a broad recursive `**/*.md` path.
  - Server-side catalog builder `src/scripts/shader-viewer-v2/docs/help-docs.ts` maps content entries to the `ViewerHelpCatalog` wire shape (`docId`, `title`, `summary`, `markdown`, `html`).
  - The help-doc catalog builder must treat duplicate `locale/docId` as a hard error instead of silently overwriting one localized document.
  - Compiled help HTML must be sanitized before it is serialized into `ViewerHelpCatalog`, so the client only mounts already-sanitized string HTML.
  - `IdeLayout.astro` preloads the localized help catalog into the HTML shell, and `bootstrap.ts` treats that preloaded payload as the source of truth.
  - Browser-side markdown rendering fallback is retired; if precompiled help HTML is unavailable, runtime may only fall back to plain-text `<pre>` display of stored markdown.
  - Documents page renders a heading-based TOC sidebar that auto-enables on sufficient docs-surface width and auto-hides on narrow widths.
  - TOC active marker follows scroll with offset-aware tolerance and applies bottom-range closest-heading snap so click-jump + top spacing stay consistent even near document end.
- Initial IDE HTML should keep an off-screen SEO/accessibility scaffold outside the JS root:
  - a single hidden `h1` using the route SEO title
  - short summary text and feature bullets for the active route
  - representative URP/Core shader file IDs rendered as static text in the server HTML shell, not only inside `<noscript>`
  - crawlable related links split between support links (`home`, `quick start`) and IDE subpage links
  - the scaffold should stay crawler-visible in raw HTML while remaining outside assistive-tech reading order via `aria-hidden="true"`
  - `application/ld+json` describing the IDE as a `WebApplication` plus localized breadcrumb data
- Shader-file SEO entry pages additionally include:
  - `SoftwareSourceCode` structured data
  - `data-ide-file-source-index` / `data-ide-file-source-code` markers around the server-rendered source block
  - a canonical URL matching the `/ide/files/**` path, not a query-string `/ide/?file=...` URL

## 9.1 Index Page Flow

1. Worker hydration loads schema 4.0 domains/types/bindings and configures project state.
2. Main thread converts hydrated domain symbols to index entries through `buildProjectIndexEntries` (pure shaping, deterministic sort, dedupe).
3. Index kind options are derived from current entries through `collectIndexKindOptions`.
4. Index page rendering uses `renderSymbolIndexPage` and applies query/kind filter with a bounded visible result cap.
5. `Go to location` from an index entry switches page to `code` and opens the target file/line/col via shared navigation flow (`navigateToEntry`).

## 10. Highlighting Policy

Lexical presentation is still the baseline, but semantic highlighting, diagnostics, preprocess truth, and visible current-file presentation must now stay aligned through one shared runtime model instead of feature-specific ad-hoc rules.

### 10.1 Highlight Settings and Preprocess Truth Selection

- Lexical-first baseline remains the default for keywords, intrinsics, directives, and other non-identifier classes.
- Semantic tokens should promote only reliable identifier classes on top of that baseline.
- `#define` macro declarations remain lexical-highlighted, while indexed macro use-sites (for example `CBUFFER_START`) may be emitted as semantic `macro`.
- Conditional directives (`#if/#elif/#ifdef/#ifndef`) may apply semantic `macro` to known macro identifiers and unresolved `UPPER_SNAKE_CASE` macro-like identifiers as a highlight-only fallback.
- Semantic `inactive` remains the worker-owned branch-analysis modifier.
- Highlight settings split preprocess truth selection from visual dimming:
  - `preciseBranchTracking=false` selects fast local preprocess truth with no include-aware progress path
  - `preciseBranchTracking=true` selects include-aware composite preprocess truth
  - semantic dimming and branch-range dimming remain separate visual consumers of the currently selected truth
  - `preciseBranchTracking` persistence is session-scoped through `sessionStorage`
  - dimming toggles persist through `localStorage` and keep their stored state even when precision is temporarily disabled
- The right-docked `상세 설정` popover remains the single settings surface for general preprocess controls and analyzer bridge controls:
  - top-level tabs stay `분석기` and `일반`, with session-initial default `분석기`
  - analyzer host/pass bridge controls remain above analyzer macro controls so host selection and macro context stay one flow
  - the panel body scrolls internally; the popover must not exceed the viewport height
  - the preprocess group exposes `정확도 향상 모드`, `백그라운드 정밀 준비`, the two dimming toggles, and the highlight-cache clear action
  - user-triggered precision/macro syncs keep the popover mounted but disable controls while reusing the shared preset-backed loading popup task stack
  - if the popup becomes visible, the cumulative analysis-step counter should render immediately from `0`
- Analyzer macro controls remain exact flat external macro sets:
  - default preset is `lit-default`
  - `baseline-none` remains the explicit zero-macro opt-out
  - built-in presets do not perform implicit dependency expansion
  - JSON export/import persists the enabled set plus saved custom macros through `localStorage`
  - `getMacroControlCatalog(fileId)` stays hybrid current-context input only:
    - active `.shader`: `#pragma multi_compile*`, `#pragma shader_feature*`, and `.shader` `#define NAME`
    - active `.hlsl` / `.compute`: only currently open dependent `.shader` hosts
    - known `#include_with_pragmas` helper keyword sources may also contribute context macros
    - pure local `.hlsl` `#define` declarations are not macro-control candidates
- Worker preprocess state must treat enabled external macros as initial define state before file-local or include-driven mutations.

### 10.2 Shared Semantic Core

- Semantic tokens, diagnostics, and interactive queries must share the same worker semantic substrate:
  - request context
  - symbol visibility / bridge visibility
  - preprocess truth
  - applied analysis overlay
  - primary-target resolution
- Type/macro truth must come from one merged semantic context layered from:
  - current/open reachable documents
  - project-domain symbols
  - applied analysis-overlay reachable files and overlay documents/symbols
  - current preprocess active defines
  - external macro settings
  - bridge overlay `extraMacros`
- `worker/semantic/merged-semantic-context.ts` is the canonical owner of that merge policy.
- External macro state must stay shared across branch evaluation, conditional-directive macro highlighting, inactive-branch dimming, diagnostics, and undefined-symbol suppression.
- Include-aware branch analysis stays worker-owned:
  - conditional directive-line state, active define membership, and selected conditional macro variants must remain aligned
  - include-derived define cases must still converge through preprocess truth, not through semantic-token-only heuristics
- Use [PREPROCESS_TRUTH_SPEC.md](d:/Files/_Projects/_Github%20IOs/Learning-Modern-Unity-Shaders/docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md) as the canonical companion for the deeper preprocessor truth model instead of duplicating evaluator flow here.

### 10.3 Semantic Token Policy

- Semantic tokens share the worker semantic core with hover/F12, but they keep a separate execution policy:
  - no strict readiness gate
  - no bridge safe-query fallback
  - no retry/replay escalation
  - no extra worker round-trip beyond the current committed state
- Comment/string masking rules remain strict:
  - no semantic-token override in comments
  - semantic-token overlays must skip masked comment/string spans
  - hover/completion/definition/reference/signature remain suppressed in comment context
- Semantic-token classification stays hybrid-aggressive by intent:
  - `type` / `struct` positions may use stronger fallback from merged semantic type truth
  - conditional directive identifiers may use merged macro truth and then `UPPER_SNAKE_CASE` fallback
  - `function` / `variable` / `property` remain semantic-backed or binding-backed only
- Semantic-token resolution now runs through a request-local classification session instead of repeatedly re-querying the shared semantic core for every later pass:
  - cache ownership is request-scoped only and must not persist across semantic-token requests
  - the session may memoize:
    - routed query context by token position
    - lexical word info by token position
    - reusable identifier query facts by token position
    - visible symbol candidates by reusable `line + resolvedName + context-family` facts keys
    - visible binding resolution by reusable `line + resolvedName` facts keys
    - primary-target lookup by reusable identifier-query facts keys
    - binding / call / callable-definition resolution by reusable facts keys
  - this cache layer exists only to remove duplicate work; it must not introduce new winner-selection rules that differ from hover/F12/diagnostics
  - the classification session may consume one shared internal `resolveIdentifierQueryFacts(...)` helper from the worker semantic core so semantic tokens do not independently recompute routed context, resolved word, include-target state, member-chain state, identifier candidates, call resolution, and primary target as separate hot-path queries
  - ordinary non-member identifiers may also reuse narrower shared-core helpers keyed by `line + name`:
    - visible identifier candidates
    - binding resolution
    when that reuse preserves the same winners as the heavier identifier-query-facts path
- Resolver/classification rules:
  - use include-reachable symbol visibility, not document-local-only lookup
  - prefer binding-backed use-site classes where available
  - reuse shared primary-target resolution for type-position promotion
  - unresolved call-sites stay promotion-only and must not be downgraded to unrelated semantic classes
  - if overload resolution fails but definition resolution still yields callable symbols, the token may still promote to `function`
  - `struct` remains preferred over generic `type` when both fallback classes apply
  - declaration-stage tokens remain the single source for declaration highlighting and must not be re-emitted as usage overlays
- Resolver implementation constraints:
  - flow remains deterministic and cheap-first: `scan -> declaration/use -> degraded(optional) -> macro -> cheap type fallback -> expensive resolved type-position -> expensive binding/call overlays -> weighted merge`
  - conflict merge keys by `line + startCol`, then resolves by precedence and longer-token tie-break
  - conditional directive fallback identifier scanning stays enabled so parser token omissions do not drop semantic macro highlighting
  - scanner output may carry minimal context hints (`preprocessor`, `typePositionCandidate`, `memberAccessCandidate`, parser hints) so later passes can skip expensive routing on obviously non-eligible tokens
  - hot path should preprocess identifier tokens once per request and reuse that list for later classification passes
  - binding-backed classification must keep using request-context-backed resolver state so semantic tokens, diagnostics, completion, and definition do not drift
  - expensive semantic-token passes must be unresolved-only:
    - declaration/macro/type-position tokens that are already finalized in an earlier cheap pass must not run through later interactive-grade binding/call resolution
    - unresolved ordinary identifiers are the only tokens allowed onto the most expensive query-engine-backed passes
  - expensive semantic-token work may be split internally into:
    - reusable identifier-query facts collection
    - resolved type-position winner selection
    - binding/call fallback overlays
    while preserving the same final winner rules
  - if later measurements show only non-material gains from a narrower consumer-local cache tranche, that tranche should be treated as a profiling checkpoint rather than evidence that semantic-token semantics need to be weakened
- Main-thread semantic-token consumption rules:
  - current visible-file provider responses must be rejected on stale `semanticEnvironmentSignature + modelVersion`
  - prepared visible-current-file semantic-token packages must also be rejected if the current semantic environment changed before consumption
  - current visible-file semantic-token requests have one owner:
    - `preprocess-presentation-controller.ts` owns the current visible-file semantic request lifecycle for both open-first fast coloring and later precise/strict visible commits
    - `monaco-provider-registry.ts` must consume prepared visible packages first, then await the shared visible semantic request state, and only fall back to direct provider-owned requests for non-current files
    - `preprocess-presentation-state.ts` owns the explicit request-lifecycle helpers for identity match, request creation, commit-visible upgrade, settle, background demotion, and background reuse
  - current visible-file semantic-token requests must use the canonical `semantic-tokens:${fileId}` request key; a separate `visible-semantic-tokens:${fileId}` lane is invalid because it defeats stale-drop / supersede dedupe and creates duplicated provider-vs-presentation work
  - `fast-visible -> commit-visible` under the same visible identity is an in-place upgrade, not a restart:
    - if `fileId`, `epoch`, `docVersion`, `analysisKey`, and `semanticEnvironmentSignature` are unchanged, the existing in-flight semantic request must be reused
    - request-kind upgrade alone is not a valid stale reason
    - a new semantic request is allowed only when the visible identity or semantic environment materially changed
  - current visible-file semantic requests are keyed by a semantic environment signature, not raw project configure epochs:
    - the signature is built from the current document identity, highlight-analysis/preprocess inputs, bridge-aware overlay inputs, and the installed project-symbol snapshot id
    - project hydration start alone must not invalidate current visible semantic work
    - current visible fast semantic requests should stay suppressed while semantic worker config is in flight and before the first installed project snapshot exists, so the runtime does not start an obviously doomed final-grade semantic lane
    - broad `projectConfigEpoch` revisions may still exist for bootstrap/config tracing, but semantic consumers must not use them as the primary visible-file invalidation contract
  - file switches must split visible ownership from reusable background continuation:
    - switching files detaches the previous file's visible semantic owner immediately
    - the previous file's reusable semantic/preprocess work may continue as background continuation if its semantic environment remains valid
    - only still-pending semantic requests may demote into that background continuation path; a settled request must be cleared instead of being reclassified as background work
    - once a visible precise/strict commit has been installed for the current file, the settled visible semantic request should clear back to idle instead of lingering as popup-owning state
    - background continuation must never block the new file from opening or repaint the new current surface
    - later completion of a background continuation may update only non-visible reusable state for its own file
  - visible convergence stage detail is main-thread lifecycle state, not a worker protocol field:
    - worker `highlightAnalysisProgress.stageId` remains the coarse preprocess-analysis stage channel
    - `preprocess-presentation-controller.ts` / `precise-snapshot-sync.ts` own the visible convergence stage transitions on the main thread
    - file switch or visible-epoch change must clear stale visible convergence stage state before the next file's popup detail is shown
  - worker project configuration must carry the installed project snapshot id into the worker:
    - internal `configureProject` payloads include `projectSnapshotId`
    - worker-owned semantic/diagnostic consumers may use that installed snapshot id for freshness and stale-drop decisions
    - that snapshot id should follow the installed symbol-build identity (`versionDir + buildVersion`) rather than a count-only fingerprint, so semantically different installs cannot collide on freshness state
    - hydration/configure start by itself is not a semantic-invalidating event; only installation of a materially different project snapshot may change the semantic environment

### 10.4 Diagnostics and Inactive-Range Consumers

- Document open/update paths remain synchronous and non-cancelable so the active file can parse, recompute diagnostics, and publish immediately.
- Diagnostics refresh stays worker-owned and cache-backed:
  - `openDocument` / `updateDocument` recompute the active file immediately and enqueue open dependents for background refresh
  - `configureProject` / `setIncludeGraph` mark open files dirty and return without synchronous full-open-doc fan-out
  - diagnostics cache freshness for configured project state must key off the installed project snapshot id, not a separate worker-local diagnostics revision counter
  - background diagnostics refresh drains one queued file per macrotask turn
  - `getDiagnostics` reads the latest cached snapshot and only falls back to synchronous recompute when absent or invalidated
- Active-file inactive-branch ranges remain a separate main-thread decoration layer:
  - main thread requests worker-computed inactive ranges
  - Monaco range decorations dim lexical/unresolved text without replacing semantic `inactive`
  - range caches invalidate on document update, diagnostics republish for that file, and project/macro/highlight-analysis-mode changes
- Diagnostics and inactive ranges must still obey the same preprocess truth and merged semantic context as semantic tokens.
- In Workspaces `Edit` mode, diagnostics markers remain visible even when the active file is read-only.
- For `.shader` / ShaderLab documents, semantic diagnostics remain limited to embedded HLSL block ranges.
- Macro invocation arguments remain excluded from undefined-symbol diagnostics when the callee resolves to a known macro definition.
- Undefined-symbol diagnostics must stay declaration-aware and annotation-aware:
  - direct declaration names (for example `struct` names, function names, and variable/field declarators) must not receive `SEMANTIC_UNDEFINED_SYMBOL`
  - semantic-style colon annotations such as `: TEXCOORD4` and `: SV_Target` must not receive undefined-symbol diagnostics
- Main-thread interactive providers should continue threading Monaco cancellation tokens into the LS client and treat canceled/stale responses as empty/null fallbacks instead of warning paths.
- Worker interactive providers/resolvers should continue supporting cooperative partial preemption through request checkpoints.

### 10.5 Performance Data Structures

- `IndexStore` should maintain domain/global `symbolsByFileId` maps in addition to `symbolsByName` maps.
- Include-reachable symbol-set builders (type/macro/function) should iterate by reachable file ids using file-index maps, not full-domain scans.
- Caches for reachable name sets must be keyed by document identity (`doc.version`, `doc.ast.sourceHash`), current project/include revision, and open include document identities so speedups never bypass accuracy after edits or project reconfiguration.
- Per-request IntelliSense context should own lazy memo tables for scope-chain lookup, type-ref lookup, function lookup, and struct field/member lookup so shared helpers do not rebuild the same include-aware state independently.
- Semantic-token requests should additionally own one request-local classification session that:
  - caches token-position routing and lexical context
  - caches repeated name-based candidate/binding lookups
  - caches repeated primary-target / call-resolution lookups for token identities
  - is discarded after the single semantic-token request completes
- Diagnostics hot-path helpers should reuse doc-version-scoped inputs (`maskedLines`, semantic-line sets) and per-run identifier-resolution results for repeated undefined-symbol checks.
- Include graph resolution in query/preprocess hot paths should use prebuilt lookup maps (`byLiteral`, `byLine`, `range`) scoped by source file, not repeated full includeGraph scans.
- Transitive include-target closure should use memoized BFS per source file and invalidate on include graph updates.
- Preprocess hot paths should keep:
  - a file-scoped local directive-program cache keyed by source/include fingerprint
  - a composite preprocess summary cache keyed by source file, external macro fingerprint, and reachable-source fingerprint
  - a persisted precise preprocess snapshot cache in `IndexedDB` for generated/read-only files only:
    - exact fingerprint invalidation
    - schema-versioned store separation
    - corruption-safe eviction and fresh recompute fallback
    - debug-only sampled recompute verification
  - bounded cache growth plus stack-guarded include recursion so include-aware branch analysis cannot recurse indefinitely
  - precise-mode progress accounting based on uncached composite include-visit/evaluation entries, throttled before notifying the main thread
- Index tab symbol search should use kind-bucketed candidate sets plus prefix-narrowing query cache to avoid full-entry rescans on every keystroke.
- Index tab kind-select options should be cached and re-rendered only when the option set (or locale) changes, not on every search input event.
- When `svv2Trace=1` is enabled, semantic-token preparation should expose phase-level internal timing at minimum for:
  - scan
  - cheap classification
  - expensive classification
  - finalize
- Internal profiling may additionally subdivide expensive classification into:
  - identifier-query facts ready
  - expensive type ready
  - expensive binding ready
  These phases are internal diagnostics only and must not change public worker/protocol contracts.

### 10.6 Editor Context Menu Positioning

- On Monaco editor right-click over code, cursor position must sync to clicked token position before context-menu actions run.
- Cursor sync should be applied at right-button mouse-down timing (pre-contextmenu) and revalidated on context-menu open to avoid stale-position command contexts.
- This guarantees `Go to Definition` / `Find References` from context menu resolve the clicked symbol, not stale caret position.
- Definition/reference providers must treat unresolved targets as partial failures and keep returning remaining valid locations.
- Definition location ranges should be non-empty (`end.col > start.col` when on same line) so Monaco context-menu navigation commands can consume them reliably.
- IDE runtime should bridge Monaco context-menu definition/declaration command execution (`revealDefinition*` / `revealDeclaration*` / `goToDeclaration`) to the same navigation path used by F12 (`runGoToDefinition`) to avoid command-id drift across Monaco bundles.
- Definition provider and editor-triggered navigation (F12/Ctrl+Click/context-menu) must share one resolver helper (`resolveDefinitionLocationsAtPosition`) so preload/flush/worker query behavior cannot diverge by entry path.
- Monaco provider handlers should guard unmapped transient models and return empty/null results without throwing, to avoid noisy console errors that obscure navigation-path regressions.
- Optional debug tracing for definition navigation may be enabled via localStorage key `shader-viewer-v2.debug.definitionNavigation.v1` (`\"true\"`/`\"1\"`) and should log trigger source, position, and resolved candidate count.

## 11. Minimal Invariants

1. v1 runtime is retired and must not be reintroduced into active runtime/tooling paths.
2. Worker state is document-version aware; stale updates must not overwrite newer versions.
3. Include graph and preprocessor active-branch must participate in definition/completion filtering.
4. Schema 4.0 paths are canonical for v2 runtime.
5. Deep-link query `file` + `line` + `col` must position Monaco cursor to the requested location on initial load.
6. On tab switch and file-id remap (move/rename), runtime must keep URL `?file=` synced with current editor file.
7. Interactive read responses must be dropped when request generation, project config epoch, model version, or model-uri-to-file mapping no longer match the in-flight request snapshot.
8. File metadata must not imply navigable public generated-code pages; use `displayPath` for IDE display/search only.
9. Diagnostics refresh may republish dependent/config-triggered files asynchronously, but the currently opened/edited file must publish a fresh snapshot immediately after synchronous parse/update completes.
10. Generated `/ide/files/**` pages are the only public file-level route surface; they must open the IDE with the matching tab selected and keep the source code indexable in SSR HTML.

## 12. Generation/Validation Entry Points

- `tools/generate-shader-viewer-index-v2.mjs`
- `tools/verify-shader-viewer-index-v2.mjs`
- `tools/collect-unity-language-catalog.mjs`
- `tools/checks/check-ide-workbench-layout.mjs`
- `tools/checks/check-symbol-index-loader.mjs`
- `tools/checks/check-intellisense-preprocess.mjs`
- `tools/checks/check-no-v1-viewer-runtime.mjs`

See `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md` for pipeline-level contracts.

## 13. UI i18n Contract (v2)

- v2 runtime UI strings are key-based and centralized in one source file:
  - `src/scripts/shader-viewer-v2/i18n.ts`
- Locale-aware text must be read through `getViewerV2Text(locale, key, params?)`.
- Context menu labels and toolbar/workspace action button labels must follow selected locale route (`/ide/*`, `/en/ide/*`, `/zh/ide/*`, `/ja/ide/*`).
- Language switch navigation must use relative route transitions (same host), not canonical absolute origin jumps.
- Non-editor UI font uses locale-aware UI font policy (`data-svv2-locale`), while Monaco code editor text remains code font.

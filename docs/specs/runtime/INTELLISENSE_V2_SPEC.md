---
title: Shader Viewer V2 IntelliSense Spec
description: Canonical architecture and contracts for Worker-based IDE runtime (schema 4.0).
updated: 2026-03-13
spec_version: 67
---

# Shader Viewer V2 IntelliSense Spec

Scope: `src/scripts/shader-viewer-v2/**` runtime + generated `viewer-v2/**` contracts.  
Non-scope: v1 viewer bootstrap.

## 1. Runtime Surfaces

- Korean:
  - `/ide/` (Shader Viewer, read-only)
  - `/ide/workspaces/` (Workspaces, editable)
  - `/ide/index/` (Schema 4.0 symbol index search)
  - `/ide/graph/` (Schema 4.0 include reference graph)
  - `/ide/docs/` (Documents)
- English:
  - `/en/ide/`
  - `/en/ide/workspaces/`
  - `/en/ide/index/`
  - `/en/ide/graph/`
  - `/en/ide/docs/`
- Simplified Chinese:
  - `/zh/ide/`
  - `/zh/ide/workspaces/`
  - `/zh/ide/index/`
  - `/zh/ide/graph/`
  - `/zh/ide/docs/`
- Japanese:
  - `/ja/ide/`
  - `/ja/ide/workspaces/`
  - `/ja/ide/index/`
  - `/ja/ide/graph/`
  - `/ja/ide/docs/`
- `/ide*` is the only public IDE route family.
- No legacy viewer-route aliases remain in app route surfaces.
- `/ide/`, `/en/ide/`, `/zh/ide/`, `/ja/ide/` are the primary IDE discovery routes and must remain required sitemap targets.
- `/ide/workspaces|index|graph|docs` (+ locale variants) remain public self-canonical utility pages, but they are secondary to the code route in search/discovery priority.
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
  - `일반` ends with one bottom maintenance section made of three standard setting rows (`설명 + 우측 액션 버튼`):
    - `심볼 캐시`
    - `하이라이트 캐시`
    - `설정`
  - `심볼 캐시 삭제` must clear the browser symbol chunk cache plus hydration checkpoint, then immediately request project-symbol hydration again
  - `하이라이트 캐시 삭제` keeps clearing persisted precise preprocess snapshots plus in-memory highlight-analysis caches
  - `설정 초기화` restores the general highlight toggles, current-file analyzer bridge settings, and macro preset selection to defaults, and returns the active top-level tab to the default `분석기`
  - `분석기` owns per-file host/pass bridge controls plus analyzer-scoped macro controls for standalone `.hlsl` interpretation
  - the analyzer macro area is a nested `매크로` section with two subtabs:
    - `프리셋`: preset select plus JSON export/import
    - `개별 매크로`: per-macro toggle groups
      - a top search field filters macro rows by macro token name across all sections
      - an empty query must show the full grouped list
      - a non-empty query must hide non-matching rows/sections and show one empty-state message when nothing matches
      - the search query is transient UI state only and resets when the detailed-settings popover closes or `설정 초기화` runs
  - grouped macro sections remain in the existing order and responsibility split:
    - `current-context`
    - `urp-lighting`
    - `gi-probe`
    - `material-surface`
    - `engine-platform`
    - `saved-custom`
  - analyzer defaults are now biased toward URP Lit:
    - default host bridge target is `<URP>/Shaders/Lit.shader`
    - default macro preset is `lit-default`
    - the retired `default-engine` preset remains compatibility-only and is no longer surfaced in the preset picker UI
    - external-macro presets and built-in groups should prefer real externally injected root tokens (`INSTANCING_ON`, `PROCEDURAL_INSTANCING_ON`, `DOTS_INSTANCING_ON`, `STEREO_INSTANCING_ON`, `STEREO_MULTIVIEW_ON`, `UNITY_SINGLE_PASS_STEREO`) over internally derived `UNITY_*_ENABLED` aliases
    - legacy imported/saved derived aliases remain accepted, but they must normalize to the root token set before runtime use or export
    - the visible preset picker order is `None -> Custom -> Lit -> ...`, while the default selected preset remains `lit-default`
  - the `saved-custom` section stays at the bottom of the grouped macro list and now owns direct custom-macro entry/removal:
    - users can type a raw external macro token and add it immediately
    - built-in macro names must be rejected with status guidance instead of being duplicated as custom entries
    - directly added custom tokens remain persisted/exported through the same saved-custom contract as imported custom macros
  - analyzer control order is `Host .shader -> Pass / Program -> bridge summary -> 직접 HLSL 연결 -> 직접 매크로 연결(프리셋/개별 매크로) -> reset`
  - selecting a known URP host shader (`Lit.shader`, `ComplexLit.shader`, `TerrainLit.shader`) may auto-sync the macro preset to the matching analyzer preset when the current preset is still on a baseline or another host-family default; custom and specialized presets must not be overwritten implicitly
  - general-tab maintenance rows now include `심볼 캐시`, `하이라이트 캐시`, `설정`, and `워크스페이스 데이터`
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
  - `bootstrap/routing.ts` remains the only public routing facade, while:
    - `routing-locale.ts` owns locale parsing and workbench-route normalization
    - `routing-help-docs.ts` owns preloaded help-catalog parsing, doc-map construction, and initial help-doc resolution
- The IntelliSense v2 source checker is now layered instead of one monolithic file:
  - `tools/check-intellisense-v2.mjs` remains the single entry command and output surface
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
  - the shared popup surface is owner-scoped and stack-based: project-symbol hydration and highlight-analysis each own at most one card, cards may coexist, and one owner cannot dismiss another owner's card
  - the shared popup stack should be right-docked inside the IDE shell instead of top-centered so cards stay clear of the editor hover band and the right scrollbar gutter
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
  - trace points should stay high-signal and flow-oriented; repetitive model/snapshot internals should be summarized only through anomaly events such as `model-registry-repair` or `snapshot-payload-fallback`
  - interactive Monaco-originated LS requests must use live Monaco snapshots only; static payload fallback is reserved for unopened/dependent-file sync paths
  - routine include-preload/static-payload reads should not emit per-file flow logs by default; `snapshot-payload-fallback` is reserved for active/tracked-file anomalies where the runtime expected a live Monaco model but had to fall back to payload source
  - active-file semantic-token refresh must retokenize the current Monaco model in place; forcing refresh through a temporary `setModel(null)` hop is invalid because it can cancel in-flight definition/navigation work
- Workbench session snapshot/storage helpers are isolated in:
  - `src/scripts/shader-viewer-v2/state/session-storage.ts`
  - `src/scripts/shader-viewer-v2/state/workbench-session.ts`
- Shared runtime fetch/retry helpers are centralized in `src/scripts/shared/http/fetch-json.ts`.
- Documents/help view consumes a server-preloaded `ViewerHelpCatalog` payload from `IdeLayout.astro` and does not run a browser-side markdown renderer fallback path.
- File-open sequencing must stay open-first:
  - opening a file should mount the Monaco model and restore read/scroll interaction before precise highlight-analysis warm-up finishes
  - precise include-aware branch analysis for a newly opened file runs as a background warm-up task after the file is already visible

### 3.2 Main-Thread Runtime Flow

- The post-split `bootstrap/**` runtime is defined by ordered controller handoffs, not by one monolithic `bootstrap.ts` body.
- `bootstrap.ts` stays the composition root only; `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md` remains the deeper companion document for preprocess truth and evaluator-specific behavior.

```mermaid
flowchart LR
  A["bootstrap.ts\nrouting/settings/runtime-state composition"] --> B["startup-flow.ts\nworker init + route/share/session restore"]
  B --> C["workbench-controller\npage/session/workspace registration"]
  B --> D["editor-document-controller\ninitial file open or Quick Start fallback"]
  D --> E["model-lifecycle-controller\nensure live Monaco model"]
  E --> F["editor-document-controller\noutline/status/worker sync"]
  F --> G["preprocess-analysis-controller\ninactive ranges + include preload + precise warm-up"]
  C --> H["workspace-runtime-controller\nlocalize/share/import/export sync"]
```

#### 3.2.1 Bootstrap Startup Sequence

1. `bootstrap.ts` resolves routing, persisted settings, preloaded help payload, and runtime state, then instantiates the controller graph. It must not inline later startup choreography again.
2. `startup-flow.ts` initializes workers, refreshes the topbar counter, restores deep-link workspace payload or target page, syncs the active page route, registers virtual workspace files, and restores editor session only when no explicit deep-link location overrides it.
3. After route/session resolution, `startup-flow.ts` rebuilds the include graph, registers highlight/preprocess worker listeners, configures empty-project state, and registers runtime/provider surfaces before any initial file open.
4. The startup helper resolves the initial target from deep link or restored tabs. If a file is selected it dispatches `editorDocumentController.openFile(...)`; otherwise the `code` page falls back to Quick Start and non-code pages stay page-only.
5. Background project symbol hydration is scheduled last so boot sequencing finishes before the longer symbol-loading flow begins.

#### 3.2.2 Active File Open-First Sequence

1. `editor-document-controller.openFile(...)` first captures current cursor state, closes transient popovers, and refreshes inactive-range decorations for the old active file before switching models.
2. `model-lifecycle-controller.ensureModel(...)` must create or recover the canonical live Monaco model before the active file id changes, and the editor should switch to that model immediately.
3. Cursor/view restoration, outline fetch, tab/workbench activation, file-status text, and diagnostics apply run against the already-visible model.
4. `model-lifecycle-controller` editor model-change listeners are bookkeeping only:
   - track the canonical model
   - update `currentFileId`
   - refresh status/nav metadata
   - they must not activate visible current-file highlight/preprocess presentation directly
5. `preprocess-analysis-controller.handleActiveFileChanged(...)` then cancels stale pending best-effort warm-up work for other files, refreshes bridge state, and delegates visible-file activation to `preprocess-presentation-controller.activateVisibleFile(...)`.
   - explicit user-visible file switches (tabs/files/F12 destination open) should invalidate the switched file's semantic-token cache entry and schedule a fresh precise warm-up at `USER_VISIBLE` priority instead of relying on a main-thread replay cache for old precise snapshots
   - that recompute stays open-first:
     - the file becomes visible immediately
     - precise semantic tokens / inactive-branch truth converge again when the recompute finishes
   - on the first real active-file open in a session (the open-first path that waits for initial decoration restore, not the earlier model-lifecycle prepass), the background warm-up may be promoted once to `strict-complete`
   - that one-shot promotion must stay background/non-blocking for open-first UX:
     - file render, cursor restore, and normal reading/scrolling remain immediate
     - the initial strict warm-up must stay popup-free by default
   - after that first promoted open, ordinary active-file changes go back to normal background `best-effort` preparation unless a later strict interaction explicitly escalates demand
   - queue dependencies for staged precise warm-up must capture the specific enqueued promise handle at schedule time; they must not rebind through mutable task-key lookups, because same-key destination-file re-enqueue after definition navigation can otherwise deadlock the single runner
6. Open-first is normative: reading and scrolling on the new file cannot wait on precise composite preprocessing.
7. Root precise warm-up is staged:
   - root file sync/open happens first
   - cold-open branch truth may therefore start in a neutral fast-mode state for include-sensitive conditionals:
     - ordinary include-derived define cases such as `_FOG_FRAGMENT`-style truth are not analyzer-bridge macros
     - before the precise snapshot arrives, fast local preprocess may mark those branch regions as `unknown` instead of falsely resolving them as inactive/active
     - after precise apply, the same region must converge from `unknown` to the final include-aware `active/inactive` truth
   - the warm-up planner now stages `direct include targets + sticky actual-demand augment targets` instead of the raw transitive closure by default
   - unopened reachable include files are still primed into the precise worker as raw source-cache entries rather than parse-opened documents
   - precise snapshot compute now returns worker-private actual-demand metadata (`requiredSourceComplete`, `requiredSourceMissingCount`, `requiredSourceFileIds`, `missingRequiredSourceFileIds`) alongside compatibility/debug reachable-source metadata
   - best-effort root warm-up may still mark the file `precise-ready` after bounded exact-missing continuation even when `requiredSourceComplete !== true`; `precise-ready` now means “snapshot applied”, not “strict root-complete”
   - best-effort warm-up is active-file-oriented latency work:
     - once a file stops being current, pending best-effort warm-up units for that file may be dropped from the queue
     - already running best-effort warm-up for a non-current file may stop cooperatively at the next safe checkpoint instead of continuing to block strict navigation for the new file
     - strict-complete navigation work is exempt from that cooperative abort rule
   - exact-missing fallback is now two-tier:
     - best-effort warm-up may perform up to `3` exact-missing recompute rounds for one `fileId + analysisKey`
     - strict root-complete continuation may extend that exact-missing loop up to `12` rounds
     - both paths must stay exact-missing only and must not widen back to blanket raw-closure fallback
     - if the current active file still ends its proactive warm-up with `requiredSourceComplete === false`, the runtime should automatically schedule one no-popup background `strict-complete` follow-up for the same `fileId + analysisKey`, so cold-open `unknown` truth can converge without waiting for an explicit `F12` / `Shift+F12`
     - if that follow-up is already queued for the visible current file, `preprocess-presentation-controller` may defer the incomplete snapshot's current-file semantic-token/inactive-range repaint and keep the previous visible presentation until the follow-up strict snapshot is ready
     - visible current-file repaint is commit-on-ready:
       - stage semantic tokens and inactive ranges against the current `fileId + analysisKey + docVersion + presentationEpoch`
       - apply inactive ranges
       - fire one semantic-token invalidate
       - drop stale stage packages instead of partially repainting the wrong epoch
     - while that defer is active, diagnostics publish for the same current file must not force an intermediate inactive-range refresh that clears the previous visible presentation before the follow-up commit arrives
   - once an `analysisKey` discovers those exact-missing required targets, later same-key warm-ups stage through `direct + augment` rather than falling back to a file-wide sticky `full-closure` mode
   - only the current visible file receives a staged presentation commit on apply; hidden files update semantic state silently and wait for a later visible activation epoch

#### 3.2.3 Live Document Update Sequence

1. Live Monaco edits call `handleLiveModelContentChanged(...)`, which marks the file `stale`, clears inactive-range and semantic-token caches, and debounces the actual worker update.
2. `sendDocumentUpdate(...)` captures the live Monaco snapshot, persists the current source, mirrors virtual-workspace edits back into workspace state when applicable, rebuilds virtual include edges, and resyncs the include graph before worker fan-out.
3. The same snapshot is sent to the interactive `lsClient` and the background `preciseAnalysisClient`; the precise worker keeps its own per-file synced-version table, but both flows derive from the same live Monaco source.
4. After worker sync completes, `highlight.handleDocumentUpdated(...)` invalidates precise readiness/overlay readiness and may queue a new background precise warm-up for the active file.
5. Semantic-token invalidation is explicit: background precise apply and highlight-mode/macro sync paths must clear the relevant semantic-token cache entries and fire the Monaco semantic-token provider `onDidChange` event instead of relying on lexical retokenize alone.
   - the same rule applies to non-current files: if a background precise apply lands for a hidden file, its per-file semantic-token cache entry must still be invalidated so a later tab/file switch cannot fall back to stale fast tokens before its recompute finishes
6. Diagnostics publication is not a current-file preprocess presentation owner:
   - diagnostics listeners publish markers only
   - current-file inactive-range repaint must flow only through `preprocess-presentation-controller`
   - diagnostics must not trigger an intermediate inactive-range refresh during a deferred visible follow-up window
7. Monaco-originated reads are snapshot-first: live interactive requests must use current Monaco source, while static payload fallback remains only for unopened or dependent-file sync paths.

#### 3.2.4 Interactive Accuracy Readiness Sequence

1. `preprocess-analysis-controller.beginProgressiveInteractiveAccuracy(...)` is the progressive routing gate for hover, completion, and signature help.
2. `preprocess-analysis-controller.ensureInteractiveAccuracyReady(...)` remains the blocking/one-shot routing gate for generic definition/reference callers, and is still the fallback one-shot path for completion outside editable context.
3. Strict Monaco definition/reference providers now stage through:
   - `ensureRootPreciseReady(...)`
   - internal precise no-overlay definition seed
   - `ensureStrictInteractiveAccuracyReady(...)` with the query-shaped active-include subset inferred from that seed
   - `strict-navigation-readiness.ts` is the single owner of strict root gate evaluation plus bridge-ambiguity safe-query eligibility; selector helpers in `preprocess-overlay-state.ts` must not re-inline that policy
4. If enhanced accuracy mode is off, hover/completion/signature help return immediate fast-path results with `analysisRoute: "fast"` and `isFallback: false`, and no background precise upgrade is scheduled.
5. If enhanced accuracy mode is on and the file is already `precise-ready` for the current analysis key, hover/completion/signature help return immediate precise-path results even when overlay priming is still pending.
   - strict include-subset overlay extras may stay absent until overlay readiness is reached
   - already-derived host/pass bridge overlay must still remain attached, so best-effort precise hover/completion/signature help do not lose the same bridge context that fast reads and strict navigation use
6. Otherwise hover/completion/signature help return immediate fast-path results with fallback metadata while root precise warm-up continues in background.
   - when a standalone `.hlsl` file has a selected host/pass bridge context, those fast/precise interactive reads should still carry the same bridge-derived `analysisOverlay` so hover/F12/references/completion/signature help share one context source of truth
7. Definition and references keep the blocking precise contract when enhanced accuracy mode is on, but only block on the requested query-shaped active-include subset rather than the entire cached active include superset.
   - strict definition/references now require `requiredSourceComplete === true` on the root precise snapshot before they may proceed into overlay/subset preparation
   - strict root readiness must reconcile lagging per-file `precise-ready` markers when the current `analysisKey` already has finalized companion state (`requiredSourceComplete`, active include targets, overlay coverage); the runtime must not keep returning `not-ready` just because the ready marker key drifted behind those current-key artifacts
   - if the first strict-complete root warm-up finishes `not-ready`, the same strict interaction may immediately retry root warm-up once more against the newly discovered sticky augment targets before the runtime gives up and returns no navigation
   - if root readiness still returns `not-ready` after that immediate retry, strict navigation may keep the same Monaco action alive for one short bounded delayed replay before returning no navigation, so an immediate first `F12` / `Shift+F12` can still complete once the initial site-entry background strict warm-up catches up
   - strict root readiness must also honor bridge ambiguity:
     - a bridge-marked `hostProgramResolution: "ambiguous"` is not allowed to silently count as strict-ready
     - auto-inferred shared multi-block context may still feed best-effort interactive reads, but it must not count as strict-ready unless the user later resolves the block scope explicitly (`manual` or explicit `all`)
   - once root precise is already strict-complete but bridge readiness is still blocked, strict definition/references may run one worker-owned safe bridge query under the current precise overlay instead of falling back to main-thread file filtering
   - that safe bridge query may return only worker-visible safe provenance classes:
     - current file
     - base include-visible (`current file + transitive include targets`)
     - bridge ancestor prefix-visible declarations derived from `hostContext.bridgeIncludeChains`
   - overlay-only or unresolved host-program-specific results must stay blocked under bridge ambiguity
   - `UNITY_PREV_MATRIX_M`-style bridge ancestor prefix-visible macros and earlier same-file/base-include closure cases must all be explained by that one worker-owned visibility policy rather than separate controller-side bypass branches
   - if strict root continuation reaches no-progress or the strict round cap while `requiredSourceComplete !== true`, the runtime must block navigation instead of continuing with inaccurate strict results
8. Hidden overlay target materialization is silent by default:
   - non-current, non-visible overlay files still update interactive-worker semantic state and overlay coverage
   - diagnostics publish plus semantic-token/inactive-range refresh remain reserved for the current or otherwise visible file

#### 3.2.5 Interactive Request/Response Flow

1. Hover/completion/signature help first ask `beginProgressiveInteractiveAccuracy(...)` for:
   - `immediateDecision`
   - optional `preciseUpgradePromise`
2. Definition/references remain one-shot to Monaco, but their internal main-thread staging is now `root precise -> strict definition seed -> strict subset overlay`, with one extra worker-owned safe bridge query only when root precise is strict-complete and bridge readiness alone is blocking.
3. If a progressive immediate decision is `precise`, Monaco requests the precise LS result immediately and shows the attached status overlay as `정밀 모드`.
4. If a progressive immediate decision is `fast`, Monaco requests the fast LS result immediately, shows the attached status overlay as `더 정확한 ... 추적중`, and stores a short-lived session record keyed by kind/file/version/position.
5. `requestInteractiveLs(...)` always attaches the live `documentSnapshot` plus the request-side `interactiveAccuracy` hint to the LS request.
6. `worker/ls-worker-router.ts` materializes `documentSnapshot` first, then forwards `analysisOverlay` into the provider/resolver path and stamps the final response envelope with the supplied route metadata.
7. Strict definition/reference seed collection uses the existing `getDefinitions` worker method with `analysisRoute: "precise"` and the current bridge-aware root overlay (without strict include-subset overlay extras yet); no extra LS method or schema field is introduced.
8. When the background precise upgrade completes for hover/completion/signature help:
   - if the session is stale, Monaco ignores the late result
   - if the precise payload is identical to the already shown fast payload, Monaco keeps the existing popup/list/help and only flips the attached status overlay to `정밀 모드`
   - if the precise payload differs, Monaco stores that precise payload as the prepared replay result and retriggers the corresponding Monaco interaction so the visible UI is replaced with the precise result
   - if the precise route cannot be used, Monaco keeps the current fast payload and flips the attached status overlay to `빠른 모드`
9. Worker payloads remain formatting-neutral; the route/status UI now lives in the repo-owned attached overlay instead of inline fallback note/badge/doc injection.
   - hover-mode attached status placement should prefer below-first positioning, while completion/signature may keep above-first placement
10. Final definition navigation must preserve the worker-provided location order for callable callsites; the main thread must not re-rank returned definition locations by generic score/proximity after overload winner selection has already happened in the worker.

```mermaid
sequenceDiagram
  participant Monaco as Monaco Provider
  participant Highlight as preprocess-analysis-controller
  participant LS as ls-client
  participant Router as ls-worker-router
  participant Resolver as provider/resolver

  Monaco->>Highlight: beginProgressiveInteractiveAccuracy(fileId, kind, cancelToken)
  Highlight-->>Monaco: { immediateDecision, preciseUpgradePromise? }
  Monaco->>LS: request(fast|precise lane, { documentSnapshot, interactiveAccuracy })
  LS->>Router: dispatch interactive request
  Router->>Router: materialize documentSnapshot
  Router->>Resolver: run with analysisOverlay
  Resolver-->>Router: raw data
  Router-->>LS: { data, meta }
  LS-->>Monaco: envelope result
  alt immediate route = fast and precise upgrade pending
    Monaco-->>Monaco: show attached status overlay (pending)
    Highlight-->>Monaco: preciseUpgradePromise resolves
    Monaco->>LS: request(precise lane, { documentSnapshot, interactiveAccuracy })
    LS-->>Monaco: precise envelope result
    alt precise payload changed
      Monaco-->>Monaco: retrigger hover/suggest/signature help and replace visible UI
    else precise payload unchanged
      Monaco-->>Monaco: keep current UI and flip status to precise
    end
  else immediate route = precise
    Monaco-->>Monaco: show attached status overlay (precise)
  end
```

### 3.3 Worker (`worker/**`)

- Interactive LS worker (`worker/ls-worker.ts`)
  - remains the single Monaco-facing source of truth for open-document parse state, semantic queries, semantic tokens, inactive-branch decorations, and diagnostics publishing
  - accepts snapshot-carrying interactive read payloads so hover/completion/definition/reference/signature requests do not have to synchronously flush the full `updateDocument` path first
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
Function completion must preserve overload entries (same name, different signatures) and dedupe only exact signature duplicates.
Function completion labels should expose parameter signatures while keeping insertion text as the plain function name.
SignatureHelp overload ranking must prioritize exact argument-count matches before same-arity evidence scoring.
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
Same-arity overload comparison must use a tiered tuple before scope/locality tie-breaks:
  - `argCountPenalty`
  - `strongMismatchCount`
  - `unknownEvidenceCount`
  - `numericConversionCost`
  - `scopeDistance`
  - `locality`
  - `lineDistance`
  - `symbolId`
Type-distance scoring is intentionally heuristic rather than compiler-complete: it should understand common numeric-family promotions (`min16*`, `half`, `float`, `double`, `int`, `uint`) and expression-result shaping well enough to stabilize overload choice without introducing new schema/protocol fields, but known user-defined/object mismatches, bool mismatches, and unsupported numeric-shape mismatches must outrank locality. Safe numeric scalar-to-vector broadcast should stay in the numeric-cost bucket instead of being treated as an automatic strong mismatch.
The settled callable winner contract is shared beyond the interactive worker:
  - `src/scripts/shader-viewer-v2/shared/callable-ranking-core.js` is the single source of truth for signature param parsing, numeric compatibility, same-arity rank tuples, and same-line text-only call evidence helpers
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
  - It must decide one final target kind in this order: comment none, include target, member-access target, callable overload winner, then generic identifier best symbol.
  - Context-aware filtering (`TypePos`, `MemberAccess`, `Directive`, `ValuePos`) belongs to this shared primary-target flow rather than to hover-only fallback logic.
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
  - virtual file edits must rebuild include-graph state and resync both workers before interactive reads depend on that context
- Editor mode selection uses a toolbar list UI (`View` / `Edit`) instead of a toggle button.
- Workspaces route initializes in edit mode and re-applies editability after model switches (no initial view-mode flash).
- On Workspaces page, editor mode toggle is enabled only when the active tab is a virtual workspace file; otherwise the control is disabled and runtime stays in `View` mode.
- Workspaces route does not auto-open a default viewer file on first entry; it starts with no forced file tab unless URL/session provides a target file.
- `Localize To Workspace` from a read-only viewer file must create a mirrored `Assets/Localized/...` workspace file, switch to the Workspaces route on the same host, and keep that localized file active in `Edit` mode.
- Code-route export downloads the current file bytes, while Workspaces export downloads a ZIP assembled from the current virtual workspace file set.
- Workbench page navigation, Copy Link restore, and route/share transitions must derive URLs from `window.location.origin` / the current host; local runtime validation on `localhost` must not jump to the canonical production origin.
- Main thread should reapply the latest known diagnostics markers on hydration/mode transitions and rely on worker `publishDiagnostics` updates instead of sequentially refetching every open file.
- Index (`/ide/index`, `/en/ide/index`, `/zh/ide/index`, `/ja/ide/index`) renders a searchable symbol index backed by hydrated schema 4.0 project symbols.
- Index search supports kind filtering and should navigate selected symbol locations into Shader Viewer (`code`) page with file/line/col sync.
- Graph (`/ide/graph`, `/en/ide/graph`, `/zh/ide/graph`, `/ja/ide/graph`) renders the reference graph runtime in IDE workbench and uses schema 4.0 manifest include graph data.
- Graph host/runtime event contract is centralized in `src/scripts/shader-viewer-v2/graph/events.ts` (`shader-refgraph:set-root`) to keep bootstrap and graph runtime in sync.
- Graph node file-link action in IDE host must navigate to the canonical IDE code route (`/ide`, `/en/ide`, `/zh/ide`, `/ja/ide`) with `file` query for the selected node file.
- Workbench page-id alias parsing (`viewer/workspaces/symbol-index/reference-graph/documents`) is centralized in `state/workbench-state.ts` and reused by bootstrap/share-link flows.
- Graph page applies focus layout mode so include-graph canvas can use full main width while side file/outline panels are hidden.
- Main workbench grid keeps fixed row ownership (`toolbar`, `tabs`, `workbench`, `footer`) even when page-specific rows are hidden.
- The row ownership invariant is enforced by explicit CSS grid areas on `.shader-viewer-v2-main` to avoid auto-placement drift when hidden rows exist.
- Workbench page surface mode is resolved centrally (`resolveViewerV2WorkbenchPageMode`) and mirrored to `data-svv2-page-mode` on `.shader-viewer-v2-main` and `.shader-viewer-v2-shell`.
- Non-code surfaces (`index/graph/docs`) must collapse the tabs grid row explicitly (`auto 0 minmax(0,1fr) auto`) instead of relying on `hidden` auto-placement behavior.
- Shader Viewer (`/ide`) opens with a dedicated Quick Start tab selected by default.
- Quick Start is a tab surface (`# 시작하기`/`# Getting Started`) with representative `.shader`/`.hlsl`/`.compute` file actions.
- Quick Start may additionally expose domain-focused categories (for example Fullscreen/PostProcessing, UI/2D, Legacy CG/CGINC) when matching files exist in the loaded manifest.
- Quick Start HLSL picks should prioritize frequently reused pass-entry files (for example `ShadowCasterPass`, `DepthOnly/DepthNormals`, `SSAO`) before generic shader-library files.
- Quick-start surface layout uses vertical category sections with horizontally arranged file-action buttons.
- Files panel on Shader Viewer page includes a single Quick Start entry button that opens the Quick Start tab.
- Code/Edit workbench routes keep a temporary session snapshot (`sessionStorage`) of open tabs, active tab, and per-file cursor position, and restore it when returning via feature navigation (unless explicit deep-link/workspace-share location is provided).
- Editor zoom storage fallback must treat missing/empty persisted values as unset and initialize to `100%` (no implicit clamp to minimum).
- Project symbol hydration uses bounded network retries and supports stale same-build chunk cache fallback on chunk-fetch failure.
- Project symbol hydration stays externally anchored at `src/scripts/shader-viewer-v2/symbol-index-loader.ts`, but internal ownership is split into:
  - `symbol-index-loader-shared.ts`: loader-local types, cache-key builders, build-version resolution, and chunk/index identity validation
  - `symbol-index-loader-checkpoint.ts`: session-scoped hydration checkpoint lifecycle
  - `symbol-index-loader-cache.ts`: Cache API I/O, TTL handling, cached payload eviction, and stale cache purge
  - `symbol-index-loader-transport.ts`: retrying fetch, index-context loading, chunk loading, and bounded concurrency helpers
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
- In narrow mobile layout (`max-width: 640px`), topbar switches to two rows (feature tabs first, locale/github controls second) so feature navigation remains readable.
- IDE route HTML meta description (`description`) should include the literal keyword `intellisense`.
- IDE route HTML should publish social preview image metadata (`og:image`, `twitter:image`) using shared site OG asset (`/images/ogImage.jpg`) and `twitter:card=summary_large_image`; file asset URLs must not append a trailing slash.
- IDE route HTML shell should expose a `<noscript>` fallback summary for non-JS crawlers/basic browsers, including representative URP/Core shader file IDs and route links (`code/workspaces/index/graph/docs`).
- IDE code route (`/ide/` + locale variants) should publish `WebApplication` structured data and act as the canonical product surface for crawler discovery.
- IDE secondary routes (`workspaces/index/graph/docs`) should publish lighter `WebPage`-level structured data plus breadcrumb context, not compete with the code route as equivalent app surfaces.
- Workspaces extends project symbols with virtual files; built-in viewer symbols remain available.
- Root virtual folder name is `Assets`.
- Workspace `copy relative path` action must include the root folder name (for example `Assets/Shaders/MyFile.hlsl`).
- Workspace new-file `.shader` templates should include Unity 6 URP baseline LightMode passes: `UniversalForward`, `ShadowCaster`, `DepthOnly`, `DepthNormals`, `Meta`.
- Workspace new-file include-oriented templates (`.hlsl`, `.hlsli`, `.cginc`) should emit include guards (`#ifndef/#define/#endif`) to reduce duplicate declaration conflicts on repeated include chains.
- Workspace include resolution supports relative paths between virtual files.
- Workspace include literal definition should also resolve to viewer/project files via include-literal fallback matching.
- Include literal definition resolution should prefer valid known-file targets; when include-graph mapped target is unavailable, fallback matching (relative-path, suffix, base-name) should still return the best reachable file.
- ShaderLab `Properties` block declarations are indexed as document-local symbols so `_BaseMap`/`_BaseColor` style names resolve in embedded HLSL usage.
- Documents (`/ide/docs`) help content is sourced from the `ideHelpDocs` Astro content collection rooted at:
  - `src/scripts/shader-viewer-v2/docs/content/{ko,en,zh,ja}/*.md`
  - Each help markdown file must declare frontmatter: `title`, `summary`, `section`, `order`.
  - Locale sets should stay mirrored by doc id (`overview`, `shortcuts`, `workspace-files`, `intellisense-basics`, `troubleshooting`).
  - Server-side catalog builder `src/scripts/shader-viewer-v2/docs/help-docs.ts` maps content entries to the `ViewerHelpCatalog` wire shape (`docId`, `title`, `summary`, `markdown`, `html`).
  - Compiled help HTML must be sanitized before it is serialized into `ViewerHelpCatalog`, so the client only mounts already-sanitized string HTML.
  - `IdeLayout.astro` preloads the localized help catalog into the HTML shell, and `bootstrap.ts` treats that preloaded payload as the source of truth.
  - Browser-side markdown rendering fallback is retired; if precompiled help HTML is unavailable, runtime may only fall back to plain-text `<pre>` display of stored markdown.
  - Documents page renders a heading-based TOC sidebar that auto-enables on sufficient docs-surface width and auto-hides on narrow widths.
  - TOC active marker follows scroll with offset-aware tolerance and applies bottom-range closest-heading snap so click-jump + top spacing stay consistent even near document end.
- Initial IDE HTML should keep an off-screen SEO/accessibility scaffold outside the JS root:
  - a single hidden `h1` using the route SEO title
  - short summary text and feature bullets for the active route
  - crawlable related links (`home`, `quick start`, `roadmap`, IDE subpages)
  - `application/ld+json` describing the IDE as a `WebApplication` plus localized breadcrumb data

## 9.1 Index Page Flow

1. Worker hydration loads schema 4.0 domains/types/bindings and configures project state.
2. Main thread converts hydrated domain symbols to index entries through `buildProjectIndexEntries` (pure shaping, deterministic sort, dedupe).
3. Index kind options are derived from current entries through `collectIndexKindOptions`.
4. Index page rendering uses `renderSymbolIndexPage` and applies query/kind filter with a bounded visible result cap.
5. `Go to location` from an index entry switches page to `code` and opens the target file/line/col via shared navigation flow (`navigateToEntry`).

## 10. Highlighting Policy

- Lexical-first baseline for keywords/types/intrinsics/directives.
- Semantic tokens only for reliable identifier categories (decl/use/member/call).
- `#define` macro declarations remain lexical-highlighted, and indexed macro use-sites (for example `CBUFFER_START`) are semantic-highlighted as `macro`.
- Preprocessor declaration directives stay lexical-only; conditional directives (`#if/#elif/#ifdef/#ifndef`) may apply semantic `macro` to known macro identifiers and to unresolved UPPER_SNAKE_CASE macro-like identifiers (highlight-only fallback).
- Semantic `inactive` modifier remains emitted from preprocessor branch analysis.
- Highlight settings split preprocess precision from visual dimming:
  - `preciseBranchTracking` defaults to `false` and selects the fast local preprocess path
  - when `preciseBranchTracking=false`, branch-sensitive highlight/diagnostics use document-local preprocess truth (`preprocessHlslSource`) and no highlight-analysis popup/progress path is used
  - when `preciseBranchTracking=true`, branch-sensitive highlight/diagnostics use include-aware composite preprocess truth (`preprocessHlslSourceComposite`)
  - visual dimming controls remain independent of precision mode and consume whichever branch-truth source is currently selected
  - semantic dimming toggle (`비활성 전처리 및 동작 흐리게 표시`) controls semantic `inactive` token coloration only
  - branch-range dimming toggle (`비활성 브랜치 구간 흐리게 표시`) controls Monaco range decorations for inactive lines/regions
- IDE highlight settings also expose session-scoped external macro controls:
  - the toolbar entry is now a right-docked `상세 설정` button instead of a left-group highlight-only control, so general options and analyzer bridge controls share one settings surface without competing with the file/tab navigation area
  - the popover keeps the `분석기` / `일반` tab split, with `일반` rendered on the right, and analyzer-specific bridge controls plus macro preset/manual controls must remain confined to the `분석기` tab
  - inside `분석기`, `Host .shader` stays first and analyzer-scoped macro controls live beneath the manual supplement file panel so host bridge selection and macro context remain one continuous flow
  - the popover itself must stay inside the browser viewport height; the panel body scrolls internally instead of letting the overall dialog exceed the visible editor area
  - preprocess-related controls are grouped under a dedicated `정확도 향상 모드` panel, with a master `정확도 향상 모드` toggle in the panel header
  - the same group also exposes `백그라운드 정밀 준비`, enabled by default and persisted through `localStorage`; it controls whether active-file precise warm-up should start automatically after file open/edit
  - the two dimming toggles remain indented child options beneath the preprocess group
  - the same panel exposes a cache-clear action for highlight analysis; it must clear persisted precise preprocess snapshots plus in-memory highlight-analysis caches, and the next precise analysis may take several seconds
  - precise branch tracking enable/disable is session-scoped and should persist through `sessionStorage` only, so a full tab close resets it to the default-on baseline
  - inactive semantic dimming and inactive branch-range dimming persist through `localStorage`, default to `on`, and should keep their stored `on/off` state even when precise tracking is off
  - when precise tracking is off, those two dimming toggles become visually suspended: the stored setting remains visible, but effective runtime behavior is forced off until precise tracking is re-enabled
  - default preset is `lit-default`
  - `baseline-none` remains available as an explicit opt-out preset that injects no external macros
  - `lit-default` is a richer opaque URP Lit learning preset built on the engine baseline plus `INSTANCING_ON`, `_MAIN_LIGHT_SHADOWS_CASCADE`, `_SHADOWS_SOFT`, `_ADDITIONAL_LIGHTS`, `_ADDITIONAL_LIGHT_SHADOWS`, `_NORMALMAP`, `_EMISSION`, `_METALLICSPECGLOSSMAP`, `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A`, `_OCCLUSIONMAP`, and `_DETAIL_MULX2`
  - built-in presets are exact flat macro sets with no implicit dependency resolution
  - built-in macro groups should cover the main Unity/URP external keyword families used in learning workflows, including:
    - forward/cluster lighting and decal/DBuffer variants
    - GI, lightmap, probe-volume, and reflection-probe variants
    - root instancing/XR tokens, render-pass, motion-vector, and debug/editor variant flags
    - current Unity 6 / URP learning workflows such as `_REFLECTION_PROBE_ATLAS`, `_CASTING_PUNCTUAL_LIGHT_SHADOW`, `_SPECGLOSSMAP`, `SHADER_API_MOBILE`, and `SHADER_API_GLES30`
  - JSON export/import persists the enabled set plus saved custom macros through `localStorage`
- Worker preprocessor state must treat enabled external macros as initial define state for open documents, before file-local `#define/#undef` mutations and include-driven mutations are applied.
- Worker highlight-analysis mode must switch preprocess truth source explicitly:
  - fast mode: local/document-only preprocess with no include-derived define propagation and no progress reporting
  - precise mode: include-aware composite preprocess with progress reporting and include-derived define propagation
  - precise mode may restore a persisted composite preprocess snapshot from `IndexedDB`, but only for generated non-virtual files, only on exact fingerprint match, and only after the worker confirms full reachable include source coverage for that request
- Worker preprocess truth must keep conditional directive-line state, derived active define membership, and selected conditional macro variants aligned:
  - a taken `#elif defined(...)` line must not stay visually `inactive` while its body is active
  - nested derived defines such as `MAIN_LIGHT_CALCULATE_SHADOWS`, `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR`, `ADDITIONAL_LIGHT_CALCULATE_SHADOWS`, `SAMPLE_SHADOWMASK`, and `CALCULATE_BAKED_SHADOWS` should be visible through the active define table once their guarded branch is taken
- Include-aware branch analysis must evaluate the active file against worker-available/preloaded reachable include sources only when precise tracking is enabled, so include-derived defines can affect downstream conditional lines in the consumer file.
- When precise tracking is already enabled from persisted settings, the first active-file open after mount and later active-file switches should proactively warm the current file through the precise include-aware path instead of waiting for the next interactive precise attempt.
- File-level readiness must be explicit on the main thread:
  - `fast-ready`
  - `precise-pending`
  - `precise-ready`
  - `stale`
- In precise mode, F12 / Find References should prefer short user-visible waiting over wrong targets:
  - if the active file is not `precise-ready`, the request is promoted to a user-blocking precise-preprocess task
  - the shared loading popup should switch to an accurate-navigation copy while waiting
  - before the precise snapshot is applied, the main thread should synchronize the latest active-document snapshot into the interactive worker so version/source-hash checks cannot silently reject the precise apply step
  - the interactive worker must validate precise snapshot apply against the live document source hash, not parser-specific AST/router hashes, so ShaderLab host files and plain HLSL files follow the same readiness rule
  - navigation continues only after the interactive worker has applied the root precise snapshot, any required query-shaped overlay targets have been primed, or the request is canceled
  - hover, completion, and signature help should use the same precise attempt silently first, then fall back to fast results with `analysisRoute`, `isFallback`, and `fallbackReason` metadata when readiness fails
  - current precision guarantees stop at the active live document plus any reachable files rematerialized through the requested interactive overlay subset; project index symbols outside that live overlay still rely on persisted index `branchState`
- Newly opened files should not wait for precise include-aware branch analysis before becoming visible:
  - initial `openDocument` indexing for file-open and include-preload paths may use a fast/local preprocess path even when precise tracking is enabled
  - the active file then restores precise include-aware truth through a follow-up background precise snapshot compute/apply cycle running behind the already-mounted model
  - this preserves immediate file-open/scroll responsiveness while keeping the eventual branch-truth contract unchanged once warm-up completes
- `getMacroControlCatalog(fileId)` should return a hybrid current-context macro list:
  - active `.shader` file: extract `#pragma multi_compile*`, `#pragma shader_feature*`, and `.shader` `#define NAME`
  - active `.hlsl` / `.compute` file: extract the same macro candidates from currently open dependent `.shader` hosts only
  - known `#include_with_pragmas` helper keyword sources (for example `ProbeVolumeVariants.hlsl`, `RenderingLayers.hlsl`, `DOTS.hlsl`, `FoveatedRenderingKeywords.hlsl`, and forward-plus compatibility helpers) should also contribute context macros
  - pure local `.hlsl` `#define` declarations are not listed as macro-control candidates
- External macro state must be shared across branch evaluation, conditional-directive macro highlighting, inactive-branch dimming, and undefined-symbol suppression so those surfaces cannot drift inside the currently selected highlight-analysis mode.
- Branch-range dimming must consume the same currently selected preprocess truth as semantic inactive dimming, but remain a separate main-thread range-decoration layer so lexical tokens and unresolved call-like identifiers inside inactive regions can also appear muted.
- Use `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md` as the companion canonical document for the deeper preprocessor truth model instead of duplicating a second independent flow explanation here.
- User-triggered highlight-analysis syncs triggered by precision-mode enable/disable, preset apply, per-macro toggle, or macro import should:
  - keep the popover mounted but disable its interactive controls while busy
  - reuse the standard loading popup immediately so settings actions always provide visible progress feedback
  - show animated loading feedback, and add a throttled recursive include-visit count while precise-mode recompute is visible
  - when the highlight-analysis popup is visible, the cumulative analysis-step counter should render immediately from `0` instead of hiding the progress line until the first worker progress event arrives
  - the displayed count is cumulative across main-thread include preload work and worker-side recursive include visits during the same busy session, so it should continue increasing instead of resetting per file
  - use the owner-scoped shared popup stack so preprocess-analysis cards can coexist with project-symbol hydration cards instead of racing for a singleton popup
  - restore the normal toolbar status once the sync completes
- Known macro candidate sets for semantic/diagnostics should merge include-reachable macro symbols with active preprocessor define states from current/open include documents.
- Semantic token and diagnostics type/macro truth must use one merged semantic context layered from:
  - current/open reachable documents
  - project-domain symbols
  - applied analysis-overlay reachable files and overlay documents/symbols
  - current preprocess active defines
  - external macro settings
  - bridge overlay `extraMacros`
- `worker/semantic/merged-semantic-context.ts` owns that merged type/macro truth assembly so request-context, diagnostics, and semantic-token policy reuse one merge path instead of re-inlining overlay/direct-macro combination rules.
- Semantic tokens should share the worker semantic core with hover/F12 (request context, primary-target resolution, symbol visibility, preprocess truth, applied overlay) but must stay on a separate execution policy:
  - no strict readiness gate
  - no bridge safe-query fallback
  - no retry/replay escalation
  - no extra worker round-trip beyond the current committed state
- No semantic token override in comments.
- Comment context suppresses hover/completion/definition/reference/signature.
- Semantic token resolver must use the same include-reachable symbol visibility model as definition/completion (type/macro/function sets filtered by include graph reachability).
- Semantic token overlays must skip comment/string positions via lexical-context guard (no identifier semantic coloring in masked comment/string spans).
- Identifier usage token classes (`function`/`parameter`/`variable`/`property`/`type`/`macro`) should prefer binding-resolution results so highlight categories track symbol resolution behavior.
- Type-position semantic tokens should reuse the worker's shared primary-target resolution path when possible, so hover/F12-visible struct/type winners can also promote the same identifier to `struct` / `type` coloring instead of falling back to name-only heuristics.
- Call-like identifiers must follow promotion-only classification: unresolved call-sites should not be downgraded to non-function semantic classes (keep lexical baseline).
- If call-overload resolution fails but definition-resolution still yields callable symbols at that token position, semantic highlighting should still promote the token as `function`.
- Type-name fallback overlays should be low-priority and preserve struct-class tokens (`struct` preferred over generic `type` when both apply).
- Semantic token hybrid-aggressive policy is intentional:
  - `type` / `struct` positions may use stronger fallback from merged semantic type truth
  - conditional directive identifiers may use merged macro truth and then `UPPER_SNAKE_CASE` heuristic fallback
  - `function` / `variable` / `property` remain semantic-backed or binding-backed only
- Semantic token resolver flow should be stage-based and deterministic: `scan -> declaration/use -> degraded(optional) -> macro -> resolved type-position -> type fallback -> binding overlays -> weighted merge`.
- Semantic token conflict merge must key by token start position (`line + startCol`) and resolve conflicts by precedence first, then longer token length as tie-break.
- Semantic token `definition` use entries must not be re-emitted as usage overlays (declaration-stage token is the single source for declaration highlight).
- Conditional preprocessor directives must keep fallback identifier scanning (`#if/#elif/#ifdef/#ifndef`) so semantic macro highlighting survives parser token omissions.
- Semantic token hot path should preprocess valid identifier tokens once per document request (single scan) and reuse that prefiltered token list for degraded/macro/type/binding classification passes.
- Binding-resolution in semantic token classification should use the same request-context-backed resolver state as completion/definition/diagnostics so include reachability and per-name binding caches stay structurally aligned.
- Main-thread semantic token provider should reject stale responses with `projectConfigEpoch + modelVersion` guards, and any staged prepared visible-current-file token package must also be rejected once `projectConfigEpoch` changes before it is consumed.
- Main-thread interactive providers should thread Monaco cancellation tokens into the LS client, stop after preload/flush when the token is already canceled, and treat canceled/stale responses as empty/null fallbacks rather than warning paths.
- Worker interactive providers/resolvers should support cooperative partial preemption through request checkpoints (`createQueryEngine`, context routing, candidate ranking, final payload mapping).
- Document open/update paths remain synchronous and non-cancelable so the active file can parse, recompute diagnostics, and publish its latest snapshot immediately.
- Diagnostics refresh is worker-owned and cache-backed:
  - `openDocument` / `updateDocument` must recompute the active file immediately, then enqueue open dependents for background refresh.
  - `configureProject` / `setIncludeGraph` must bump diagnostics project revision, mark open files dirty, and return without synchronous full-open-doc fan-out.
  - Background diagnostics refresh should drain one queued file per macrotask turn to preserve interactive responsiveness.
- `getDiagnostics` should read the latest cached diagnostics snapshot and only fall back to synchronous recompute when the snapshot is absent or invalidated.
- Active-file inactive-branch range visuals are a separate main-thread decoration layer:
  - main thread requests worker-computed inactive line ranges for the active file
  - Monaco range decorations dim lexical/unresolved text in inactive preprocessor regions without replacing semantic `inactive` token behavior
  - range-visual caches must invalidate on document updates, diagnostics republish for that file, and project/macro/highlight-analysis-mode changes
- In Workspaces `Edit` mode, diagnostics markers remain visible even when the active file is read-only.
- For `.shader`/ShaderLab documents, semantic diagnostics run only on embedded HLSL block content ranges (host ShaderLab lines are excluded from HLSL undefined-symbol checks).
- Macro invocation arguments are excluded from undefined-symbol diagnostics when the callee resolves to a known macro definition.

## 10.2 Performance Data Structures

- `IndexStore` should maintain domain/global `symbolsByFileId` maps in addition to `symbolsByName` maps.
- Include-reachable symbol-set builders (type/macro/function) should iterate by reachable file ids using file-index maps, not full-domain scans.
- Caches for reachable name sets must be keyed by document identity (`doc.version`, `doc.ast.sourceHash`), current project/include revision, and open include document identities so speedups never bypass accuracy after edits or project reconfiguration.
- Per-request IntelliSense context should own lazy memo tables for scope-chain lookup, type-ref lookup, function lookup, and struct field/member lookup so shared helpers do not rebuild the same include-aware state independently.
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

## 10.1 Editor Context Menu Positioning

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

## 12. Generation/Validation Entry Points

- `tools/generate-shader-viewer-index-v2.mjs`
- `tools/verify-shader-viewer-index-v2.mjs`
- `tools/collect-unity-language-catalog.mjs`
- `tools/check-ide-workbench-layout.mjs`
- `tools/check-symbol-index-loader.mjs`
- `tools/check-intellisense-preprocess.mjs`
- `tools/check-no-v1-viewer-runtime.mjs`

See `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md` for pipeline-level contracts.

## 13. UI i18n Contract (v2)

- v2 runtime UI strings are key-based and centralized in one source file:
  - `src/scripts/shader-viewer-v2/i18n.ts`
- Locale-aware text must be read through `getViewerV2Text(locale, key, params?)`.
- Context menu labels and toolbar/workspace action button labels must follow selected locale route (`/ide/*`, `/en/ide/*`, `/zh/ide/*`, `/ja/ide/*`).
- Language switch navigation must use relative route transitions (same host), not canonical absolute origin jumps.
- Non-editor UI font uses locale-aware UI font policy (`data-svv2-locale`), while Monaco code editor text remains code font.

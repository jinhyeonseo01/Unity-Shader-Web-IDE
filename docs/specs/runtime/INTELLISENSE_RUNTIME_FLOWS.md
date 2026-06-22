---
title: Shader Viewer V2 Runtime Flows
description: Reader-oriented lifecycle and interaction flow companion for the Shader Viewer v2 runtime.
updated: 2026-03-23
spec_version: 10
---

# Shader Viewer V2 Runtime Flows

Scope: reader-oriented runtime sequencing for `src/scripts/shader-viewer-v2/**`.  
Non-scope: schema field definitions, low-level preprocess evaluator internals, and generation pipeline details.

## 1. Purpose

- This document is the first-stop runtime walkthrough for Shader Viewer v2.
- It exists because `INTELLISENSE_V2_SPEC.md` is the stable contract document, while this file explains how the main runtime moves through startup, file open, live update, precise convergence, and interactive requests.
- Use this document to understand runtime behavior before diving into protocol or data-contract details.

## 2. Companion Map

- Use `docs/specs/PROJECT_STRUCTURE.md` for the repository/runtime map.
- Use this document for lifecycle and feature flow.
- Use `docs/specs/runtime/INTELLISENSE_V2_SPEC.md` for stable ownership, schema, RPC, highlighting, and invariants.
- Use `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md` for branch truth, precision modes, active define semantics, persisted preprocess cache behavior, and downstream preprocess consumers.

## 3. Runtime Flow Map

```mermaid
flowchart LR
  A["bootstrap.ts\nrouting/settings/runtime-state composition"] --> B["startup-flow.ts\nworker init + route/share/session restore"]
  B --> C["workbench-controller\npage/session/workspace registration"]
  B --> D["editor-document-controller\ninitial file open or Quick Start fallback"]
  D --> E["model-lifecycle-controller\nensure live Monaco model"]
  E --> F["editor-document-controller\noutline/status/worker sync"]
  F --> G["preprocess-analysis-controller\nbridge state + precise warm-up + presentation handoff"]
  G --> H["preprocess-presentation-controller\nvisible-file commit owner"]
  F --> I["monaco-registration-controller\nproviders + commands"]
```

## 4. Bootstrap Startup Sequence

1. `bootstrap.ts` resolves routing, persisted settings, preloaded help payload, and runtime state, then instantiates the controller graph.
2. `startup-flow.ts` initializes workers, refreshes the topbar counter, primes independent graph recent-history state, restores deep-link/workspace/session state, and syncs the active workbench page before any initial file open.
3. Server HTML already normalizes iframe-embed intent before bootstrap through root datasets:
   - `data-svv2-embed-surface`
   - `data-svv2-embed-mode`
   - `data-initial-editable`
   - explicit `embed=code` / `embedMode=...` entry must also be replayed from `window.location.search` in a tiny pre-bootstrap inline normalization step, because static output cannot rely on request-time SSR query handling alone
   - code/edit routes loaded inside an iframe without explicit embed query must also promote themselves to the same readonly code-only shell through that same pre-bootstrap inline fallback, so iframe entry does not flash the full IDE chrome first
   - code-only embed must also survive the generic mobile shell breakpoint rules; narrower iframe widths (for example `800px`) still need one filling workbench row instead of the stacked mobile files/outline/main layout
   - this keeps readonly/editable iframe entry from flashing the full IDE chrome or the wrong initial editor mode before runtime page-state logic runs
4. After route/session resolution, startup rebuilds the include graph, registers worker listeners, configures empty-project state, and registers Monaco/provider/runtime surfaces.
5. The startup helper resolves the initial target from deep link or restored tabs:
   - if a file is selected, it calls `editorDocumentController.openFile(...)`
   - otherwise the `code` page falls back to Quick Start and non-code pages stay page-only
6. If embed mode is active, startup clamps any non-code `page` deep-link override back to the route-owned `code` / `edit` surface so the code-only iframe shell never lands on a hidden `index` / `graph` / `docs` page.
7. Background project-symbol hydration is scheduled last so boot finishes before the longer symbol-loading flow begins.
8. That hydration path is still the background project-symbol upgrade for the active file:
   - it should surface through the preset-backed loading popup task stack as a `project-symbols` card
   - the card copy should describe symbol-cache / index hydration itself, while current-file highlight convergence stays on separate `preprocess-analysis` cards
9. When hydration/configure installs a new semantic project snapshot:
   - the main thread records a new installed `projectSemanticSnapshotId`
   - internal `configureProject` calls carry that installed snapshot id into the worker
   - worker-owned diagnostics/semantic freshness now keys off the installed snapshot instead of treating hydration start as an immediate semantic invalidation event

Startup restore rules:

- Explicit location always wins:
  - `file`
  - `line`
  - `col`
  - `startLine` / `endLine`
  - workspace share payload
  - explicit help-doc query
<<<<<<< Updated upstream
=======
<<<<<<< HEAD
<<<<<<< Updated upstream
=======
- Generated shader-file entry routes (`/ide/files/**`) act like an explicit location when their root dataset carries:
  - `data-file-id="<manifest fileId>"`
  - `data-initial-auto-open="true"`
  - this preserves normal `/` Quick Start fallback while letting search-result entry boot the IDE with the matching file tab already open
  - during client startup, the route may normalize to the canonical runtime URL shape `/?file=<manifest fileId>`; the file-route dataset target must win over restored tabs, while an explicit valid `?file=` query wins over the dataset target
=======
>>>>>>> main
>>>>>>> Stashed changes
- Embed restore rules are still page-owned, not query-owned:
  - code/edit routes opened inside an iframe without explicit embed params still auto-enter readonly code-only embed
  - `embed=code` is ignored on route-owned `index` / `graph` / `docs`
  - `embedMode=editable` only survives on route-owned `edit`
  - copied embeds default back to readonly even on Workspaces
  - when both `startLine` and `endLine` exist under `embed=code`, startup preserves that range as part of the active embed state instead of letting recent-history/session restore replace it
<<<<<<< Updated upstream
=======
<<<<<<< HEAD
>>>>>>> Stashed changes
=======
>>>>>>> main
>>>>>>> Stashed changes
- Graph recent history is seeded independently of that current-page decision:
  - graph root
  - graph overlay settings snapshot
  - this seed primes the graph host dataset even when the current page has an explicit deep link
- Without an explicit location, startup first restores recent history for the active workbench page:
  - editor nested tabs/cursor state
  - graph root + overlay settings
  - docs active help document
  - index query/filter
- Editor-page restore is page-sensitive:
  - `code` may restore generated files plus the Quick Start tab
  - `edit` restores virtual workspace files only
  - if `edit` has no restorable virtual workspace tabs, startup leaves the page file-less instead of forcing a generated viewer file open
- Those saved page states are independent:
  - opening a file in the editor updates editor history only
  - graph root changes only from graph-owned selection/restore paths, not from ordinary viewer file-open flow
- For `code` / `edit`, the older per-page `sessionStorage` snapshot still applies after that as the stronger same-session fallback.
- If recent history or session snapshots fail schema validation or point at missing files/docs, startup clears the stale persisted history instead of retrying it forever.

## 5. Active File Lifecycle

### 5.1 Open-First File Activation

1. `editor-document-controller.openFile(...)` captures current cursor state, closes transient popovers, and detaches the previous file's visible preprocess/semantic owner before switching models.
2. `model-lifecycle-controller.ensureModel(...)` creates or recovers the canonical live Monaco model before the active file id changes.
3. The editor switches to the model immediately; cursor/view restoration, outline fetch, tab/workbench activation, status text, and diagnostics then run against the already-visible model.
4. If code-only embed range mode is active (`embed=code&startLine=...&endLine=...`), the document controller clamps the requested line span to the current model and hides lines outside that range before the final reveal/position pass.
5. Range-only embed mode is selection-driven on copy:
   - `Copy Embed` uses the current non-empty Monaco selection to derive `startLine` / `endLine`
   - without a non-empty selection it falls back to the broader file-level embed and keeps ordinary caret-based `line` / `col`
   - the copied iframe height is estimated from that visible line span plus a small breathing-room allowance, clamped to the public `120px - 720px` window, and larger spans keep scrolling inside the iframe instead of making the copied frame grow unbounded
6. `model-lifecycle-controller` listeners are bookkeeping-only:
   - track the canonical model
   - update `currentFileId`
   - refresh status/nav metadata
   - they do not own visible highlight/preprocess activation
7. `preprocess-analysis-controller.handleActiveFileChanged(...)` refreshes bridge state and activates the new visible-file presentation path.
8. If the old file still had reusable semantic/preprocess work in flight, that work may continue as background continuation:
   - the new file must not wait for it
   - the old file's later completion must not repaint the new current surface
   - only still-pending semantic requests may be demoted to background continuation; already settled requests must be cleared instead of being revived as popup-only background work
9. Open-first is normative: file visibility and reading/scrolling must not wait for precise preprocess warm-up.

### 5.2 Live Document Update

1. Live Monaco edits call `handleLiveModelContentChanged(...)`.
2. The runtime marks the file stale, clears semantic/inactive caches, and debounces the actual worker update.
3. `sendDocumentUpdate(...)` captures the live Monaco snapshot, persists current source, mirrors workspace edits when applicable, and resyncs the include graph before worker fan-out.
4. The same snapshot is sent to the interactive LS worker and the precise-analysis worker.
5. After sync completes, highlight/preprocess orchestration invalidates readiness and may queue a new background precise warm-up for the active file.
6. Semantic-token invalidation is explicit for both current and hidden files; a later tab/file switch must not silently reuse stale fast tokens after a background precise apply.

### 5.3 Workspace Mutation and Virtual Payload Flow

1. Workspace create-file, create-folder, rename, delete, reset, and import-extension choice all flow through the reusable modal-backed dialog system behind `workspace/file-prompts.ts`.
2. The dialog runtime is promise-based and reusable across `input`, `select`, `confirm-danger`, and `alert` presets.
3. Supported UX rules are:
   - `Enter` submits the primary action
   - `Escape` cancels
   - initial focus goes to the first interactive control
   - close restores focus to the originating trigger when possible
4. Same-folder create-file collisions for the same file stem plus extension must auto-resolve to `_1`, `_2`, ... instead of failing the mutation.
5. Any workspace mutation that changes virtual file content, path, or file-set membership must rebuild all virtual include edges and sync the worker include graph before auto-open, diagnostics, semantic highlighting, or other worker-dependent reads continue.
6. When bridge candidate resolution, static snapshot reads, or unopened-file worker sync needs a virtual file payload, source precedence is:
   - live Monaco model
   - session snapshot
   - persisted workspace state
7. The Workspaces Files panel also exposes a named workspace switcher:
   - selecting an existing workspace saves the current active snapshot, clears edit restore state, and restores the chosen snapshot
   - the compact workspace menu exposes create, rename, and delete actions for the active snapshot
   - choosing create opens the create-workspace prompt and starts a fresh snapshot in the same collection
   - choosing rename opens the rename prompt for the active snapshot and updates only that snapshot name
   - choosing delete removes the active snapshot, falls back to another saved workspace if one exists, and never leaves the collection empty
   - reset clears only the active snapshot and preserves other saved workspaces
8. Starter workspace templates are intentionally versioned against the vendored Unity 6.3 / URP 17.3 package source:
   - create-file first chooses a starter template, then derives the extension and initial source from that template
   - `.shader (URP forward starter)`: keeps the default forward-only baseline with `UniversalForwardOnly`, `ShadowCaster`, `DepthOnly`, `DepthNormalsOnly`, and `Meta`
   - `.shader (URP forward starter)`: uses `_CLUSTER_LIGHT_LOOP` instead of deprecated `_FORWARD_PLUS`, and keeps `UniversalGBuffer`, `MotionVectors`, `XRMotionVectors`, and `Universal2D` as opt-in follow-up passes
   - `.shader (uGUI Image / Canvas UI)`: uses the UI-specific ShaderLab structure for `Image` / `CanvasRenderer`, including stencil properties, `UNITY_UI_CLIP_RECT`, `UNITY_UI_ALPHACLIP`, `ZTest [unity_GUIZTestMode]`, straight-alpha UI blending, and a simple `TransformObjectToHClip` + sprite-UV vertex path
   - `.shader (URP Fullscreen Blit / PostFX)`: uses `_BlitTexture`, `_BlitScaleBias`, and a full-screen triangle path for `Full Screen Pass Renderer Feature` or `AddBlitPass`-driven effects
   - `.shader (URP Particles Unlit)`: stays aligned with the package `ParticlesUnlit.shader` layout, including particle blend/state properties plus forward/depth/depth-normals helper passes
   - `.hlsl (URP helper include)`: starts from `Core.hlsl` + `Lighting.hlsl` and a main-light helper using `GetMainLight(TransformWorldToShadowCoord(...))`
   - `.hlsl (Shader Graph Custom Function)`: targets Unity 6.3 Shader Graph file mode and includes `SHADERGRAPH_PREVIEW`, paired `_float` / `_half` entrypoints, and guidance to keep the Shader Graph node `Name` aligned with the function base name
   - `.urtshader`: uses the Unified RT wrapper shape (`#pragma only_renderers`, `UNIFIED_RT_GROUP_SIZE_*`, `UNIFIED_RT_RAYGEN_FUNC`, sibling `.hlsl` include)
   - `.urtshader`: follows the HLSL language path in Workspaces rather than the ShaderLab path
   - `.hlsli` / `.cginc`: stay include-guarded shared-helper skeletons
   - `.compute`: starts from a practical minimal `CSMain` RWTexture sample
   - `.txt`: starts empty on purpose
9. That precedence is required so workspace `.shader` host bridge resolution, preprocess truth, and diagnostics do not drift behind the current editor state.

## 6. Visible Current-File Presentation Flow

1. `preprocess-presentation-controller.ts` is the sole owner of visible current-file preprocess presentation commits.
2. Visible activation must flow through:
   - `editor-document-controller.openFile(...)`
   - `preprocess-analysis-controller.handleActiveFileChanged(...)`
   - `preprocess-presentation-controller.activateVisibleFile(...)`
3. Visible staged commits are accepted only on the current presentation identity:
   - `fileId`
   - `analysisKey`
   - `docVersion`
   - `presentationEpoch`
   - `semanticEnvironmentSignature` for semantic-token packages
4. Commit-on-ready is the visible-file rule:
   - if a strict follow-up is guaranteed, incomplete precise repaint may stay deferred
   - semantic tokens and inactive ranges are staged together and committed as one visible transition
   - stale staged packages are dropped instead of partially repainting the wrong epoch
   - `fast-visible` semantic work may later upgrade to `commit-visible`, but if the semantic environment did not change that upgrade must reuse the same in-flight request instead of starting a second semantic lane
5. Diagnostics are not a visible preprocess presentation owner:
   - diagnostics listeners publish markers only
   - current-file inactive-range repaint still flows through the presentation controller
   - hidden/non-current file precise applies remain silent until a later visible activation epoch
6. Popup ownership follows the same split:
   - current-file work renders as the visible task card
   - when a file switch detaches that owner, the prior task may be demoted to a background card in the same stack
   - popup cards now mount below the tab strip inside the workbench content plane rather than overlapping the top shell band

### 6.1 Visible Semantic Request Lifecycle

- `preprocess-presentation-state.ts` owns the explicit visible semantic-request lifecycle helpers:
  - request identity comparison
  - request creation
  - `fast-visible -> commit-visible` upgrade
  - settle
  - detach-to-background
  - background reuse
- `preprocess-presentation-controller.ts` decides when each transition is allowed, but the low-level request-state mutation should stay behind those helpers.

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> VisiblePending: activateVisibleFile + semantic env ready
  VisiblePending --> VisiblePending: same identity reuse
  VisiblePending --> VisiblePending: upgrade to commit-visible
  VisiblePending --> VisibleSettled: semantic request resolves
  VisiblePending --> BackgroundPending: file switch detaches pending work
  BackgroundPending --> VisiblePending: file visible again + identity still matches
  BackgroundPending --> Idle: stale/cancel/resolve
  VisibleSettled --> VisibleSettled: same-file reuse under same identity
  VisibleSettled --> Idle: file switch clears settled request
  VisibleSettled --> VisiblePending: material identity change restarts request
```

1. The canonical reuse key is the visible semantic request identity:
   - `epoch`
   - `fileId`
   - `analysisKey`
   - `docVersion`
   - `semanticEnvironmentSignature`
2. The request may stay attached briefly after settling while the same file still needs the final visible commit, but it should clear back to idle once that commit is installed.
3. Detach-on-file-switch is asymmetric by design:
   - pending request -> may demote to background continuation
   - settled request -> must clear instead of becoming synthetic background work
4. Background continuation is reusable only while still pending and still identity-compatible with the new visible epoch.

### 6.2 Visible Convergence Stage Detail

1. Visible current-file convergence detail is a main-thread state layered onto the existing popup task cards.
2. Stable stage ids are:
   - `precise-root-ready`
   - `strict-root-ready`
   - `visible-presentation-commit`
   - `semantic-tokens`
   - `inactive-ranges`
   - `semantic-ready`
3. The queued `preprocess-analysis` card may show those stage details only when the task belongs to the current visible file and no worker coarse stage detail is currently available.
4. The visible semantic card may reuse the same stage detail during `commit-visible`.
5. File switch / visible-epoch replacement must clear the prior file's stage state immediately so background continuation cannot leak stale detail into the next current-file card.

## 7. Precise Convergence and Highlighting Flow

1. A newly opened file starts with immediate fast/local truth.
2. Background precise warm-up then computes include-aware truth for the same `fileId + analysisKey`.
3. Cold-open include-sensitive conditionals may therefore begin in neutral `unknown` and later converge to final `active/inactive`.
4. If the proactive warm-up still ends with `requiredSourceComplete === false`, the runtime schedules one delayed-popup `strict-complete` follow-up for the same `fileId + analysisKey`.
5. Visible current-file strict warm-up and current-file strict follow-up should both register delayed `preprocess-analysis` popup tasks, so background highlight convergence is visible without blocking the editor.
6. When that follow-up is already guaranteed for the visible current file, the runtime may keep the previous visible presentation mounted until the stricter snapshot is ready.
7. Current visible popup detail should evolve through the coarse/fine boundaries in order:
   - worker coarse preprocess stage when available
   - `precise-root-ready` or `strict-root-ready`
   - `visible-presentation-commit`
   - `semantic-tokens`
   - `inactive-ranges`
   - `semantic-ready`
8. Semantic tokens, diagnostics, and inactive-range visuals all consume the same worker-owned preprocess truth and the same merged semantic type/macro context; semantic tokens do not trigger new strict waits on their own.
9. Visible semantic work and worker diagnostics now also share installed project-snapshot awareness:
   - hydration start/configure-in-flight alone must not invalidate current visible semantic work
   - only installation of a materially different project snapshot may change the semantic environment
   - worker diagnostics freshness follows that same installed snapshot boundary instead of a separate local diagnostics revision
10. Workspace virtual files follow that same rule:
   - bridge-aware diagnostics and semantic highlighting must converge through the same worker-owned overlay/preprocess truth
   - workspace UI must not create a legacy diagnostics or highlighting lane outside the shared semantic core

## 8. Interactive Accuracy and Navigation Flow

1. `preprocess-analysis-controller.beginProgressiveInteractiveAccuracy(...)` is the progressive routing gate for hover, completion, and signature help.
2. `ensureInteractiveAccuracyReady(...)` remains the one-shot readiness path for generic definition/reference callers.
3. Strict definition/references stage through:
   - root precise readiness
   - no-overlay definition seed
   - strict include-subset overlay preparation
   - one worker-owned safe bridge query only when root precise is already strict-complete and bridge readiness alone is blocking
4. If enhanced accuracy is off, hover/completion/signature stay fast-path and do not schedule a precise upgrade.
5. If enhanced accuracy is on and the file is already precise-ready for the current analysis key, those same features return immediate precise-path results.
6. Otherwise they return immediate fast results with fallback metadata while root precise warm-up continues in background.
7. Definition and references keep the blocking precise contract when enhanced accuracy is on:
   - strict root readiness requires `requiredSourceComplete === true`
   - bridge ambiguity is handled by one worker-owned safe query policy
   - unresolved overlay-only results stay blocked under bridge ambiguity
8. Hidden overlay target materialization stays silent by default; visible repaint remains reserved for the current file.

## 9. Interactive Request/Response Flow

1. Hover/completion/signature ask `beginProgressiveInteractiveAccuracy(...)` for:
   - `immediateDecision`
   - optional `preciseUpgradePromise`
2. Definition/references remain one-shot to Monaco, but their internal main-thread staging is `root precise -> strict definition seed -> strict subset overlay`.
3. `requestInteractiveLs(...)` always attaches the live `documentSnapshot` plus the request-side `interactiveAccuracy` hint.
4. `worker/ls-worker-router.ts` materializes `documentSnapshot` first, then forwards `analysisOverlay` into the provider/resolver path and stamps the final response envelope with route metadata.
5. If a progressive immediate decision is `fast`, Monaco may later replay the interaction with the upgraded precise payload once the background precise path finishes.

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

## 10. Validation Entry Points

- `pnpm build`
- `pnpm check:intellisense-v2`
- `tools/checks/check-intellisense-preprocess.mjs`
- `tools/checks/check-ls-worker.mjs`
- `tools/checks/check-hlsl-parser.mjs`

Use `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md` for the local operational flow and validation sequencing.

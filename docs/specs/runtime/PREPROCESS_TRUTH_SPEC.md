---
title: Preprocess Truth and Branch Analysis Spec
description: Canonical contract for Shader Viewer v2 preprocessor truth, precision modes, include-aware branch evaluation, and downstream inactive-branch consumers.
updated: 2026-03-20
spec_version: 27
---

# Preprocess Truth and Branch Analysis Spec

## 1. Purpose

- This document is the dedicated canonical spec for Shader Viewer v2 preprocessor truth.
- It exists because preprocessor behavior now spans:
  - fast local document preprocessing
  - precise include-aware branch analysis
  - external macro injection
  - semantic inactive-token dimming
  - inactive-branch range dimming
  - diagnostics and branch-sensitive filtering
- `docs/specs/runtime/INTELLISENSE_V2_SPEC.md` remains the top-level runtime contract.
- `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md` is the reader-oriented lifecycle companion for startup/open/update/interactive sequencing.
- This spec is the detailed companion document for preprocess flow, invariants, data shape, and feature integration.

## 2. Scope

This spec covers:

- HLSL/embedded-HLSL preprocessor truth as consumed by the worker and IDE.
- Conditional branch truth for:
  - `#if`
  - `#ifdef`
  - `#ifndef`
  - `#elif`
  - `#else`
- External macro injection from the IDE highlight-settings macro controls.
- Include-aware derived-define propagation across worker-available/preloaded reachable include files.
- Main-thread inactive-branch visuals that consume worker preprocess truth.
- Persisted precise preprocess snapshot caching for generated/read-only files.
- The highlight settings preprocess panel may clear persisted precise preprocess snapshots and related in-memory highlight-analysis caches on demand; the next precise analysis after a clear is expected to take the cold path again.
- The hidden `Debug` subsection in `상세설정 > 일반` may also disable persisted precise preprocess snapshot reuse without deleting existing IndexedDB contents; when enabled, both restore and writeback are bypassed until the toggle is turned off again.

This spec does not cover:

- full C-preprocessor compatibility
- numeric replacement-text expansion in `#if` expressions
- macro body semantic expansion for hover/definition/navigation
- full compiler-grade SCC/fixed-point modeling beyond the bounded include-evaluation strategy currently used

## 3. Canonical Implementation Surface

- Main worker preprocess facades:
  - `src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts`
- Main worker preprocess helpers:
  - `src/scripts/shader-viewer-v2/worker/preprocess/directive-program-cache.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/define-table.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/directive-evaluator.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/reachable-source-fingerprint.ts`
- Persisted cache modules:
  - `src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-policy.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-serialization.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-store.ts`
- Worker orchestration:
  - `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/document-store-controller.ts`
  - `src/scripts/shader-viewer-v2/worker/precise-analysis-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/parse-document.ts`
- Protocol surface:
  - `src/scripts/shader-viewer-v2/ls/protocol.ts`
  - `src/scripts/shader-viewer-v2/ls/client.ts`
- Main-thread consumers:
  - `src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-controller.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-controller.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/interactive-accuracy-router.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-overlay-state.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/semantic-token-encoding.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/editor-document-controller.ts`
- Visual presentation:
  - `src/styles/shader-viewer-v2.css`
- Regression harness:
  - `tools/checks/check-intellisense-preprocess.mjs`
  - `tools/check-fixtures/check-intellisense-preprocess.fixture.ts`
  - `tools/checks/check-hlsl-parser.mjs`
  - `tools/check-fixtures/check-hlsl-parser.fixture.ts`

## 4. Core Concepts

### 4.1 Precision Modes

The runtime supports two preprocess truth modes.

- Fast local mode:
  - source: `preprocessHlslSource(...)`
  - scope: current document only
  - no include-derived define propagation
  - no recursive progress reporting
  - selected when `preciseBranchTracking = false`
- Precise composite mode:
  - source: `preprocessHlslSourceComposite(...)`
  - scope: current file plus worker-available reachable include sources
  - include-derived `#define/#undef` mutations can affect downstream lines in the consumer file
  - recursive include-visit progress can be reported back to the main thread
  - selected when `preciseBranchTracking = true`

### 4.2 Preprocess State

The preprocess result is the worker truth object consumed by parsing, diagnostics, highlighting, and inactive-range visuals.

Minimum supported state includes:

- `defines: Set<string>`
- `lineStates`
- `activeLines`
- `inactiveLines`
- `includeDirectives`
- `hasUnbalancedConditionals`
- active define descriptor table

### 4.3 Active Define Descriptor

The active define descriptor table is the canonical structured view of currently active defines.

Each active define descriptor must retain:

- `name`
- `source`
  - `external`
  - `directive`
- `kind`
  - `external`
  - `object`
  - `function`
- `originFileId`
- `line`
- `guardExpr`
- `replacementText`
- `parameters`

Compatibility rule:

- `defines: Set<string>` remains supported as a membership view derived from the active define descriptor table.

### 4.4 Branch Truth

Branch truth is line-oriented and post-evaluation.

Meaning:

- a conditional directive line records the truth that applies after the directive is evaluated
- normal code lines record the truth of the currently active branch region

Examples:

- taken `#if` line: active
- untaken `#elif` line: inactive
- taken `#else` line: active
- line inside inactive branch body: inactive
- include-sensitive cold-open branch line/body in fast mode: unknown

This prevents stale cases where a taken `#elif` body is active but the `#elif defined(...)` line remains marked inactive.

## 5. Execution Flow

This section records preprocess-specific flow only.  
The broader startup/open/update ordering for the modularized `bootstrap/**` runtime lives in `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md`, while `docs/specs/runtime/INTELLISENSE_V2_SPEC.md` remains the contract-level runtime spec.

```mermaid
flowchart TD
  A["Main thread action\n(open/update/toggle macro/toggle precision)"] --> B["Worker parse request"]
  B --> C{"preciseBranchTracking?"}
  C -->|No| D["preprocessHlslSource\nfast local truth"]
  C -->|Yes| E["preprocessHlslSourceComposite\ninclude-aware truth"]
  E --> F["Reachable include evaluation\nexternal macros + current env"]
  D --> G["PreprocessState"]
  F --> G["PreprocessState"]
  G --> H["parseDocument / semantic IR annotation"]
  G --> I["diagnostics"]
  G --> J["semantic inactive modifier"]
  G --> K["inactive branch ranges"]
  J --> L["Monaco semantic tokens"]
  K --> M["Monaco range decorations"]
```

### 5.1 Main-Thread Consumer Ownership

- `highlight-preprocess-controller.ts` and `highlight-preprocess-ui.ts` own the user-facing settings surface, busy popup state, and macro-selection interactions, but they do not compute preprocess truth themselves.
- `analysis-context-bridge.ts` owns host/pass bridge candidate collection, recursive nested-include block matching, auto/manual/all program resolution, bridge include-chain derivation, and the derived `AnalysisContextOverlay` extras used by both fast interactive reads and precise preprocess warm-up.
  - auto resolution may collapse one best-ranked block group into a shared common bridge context when those blocks still share common shortest include ancestry to the owner file, instead of requiring a single unique block id
- `preprocess-analysis-controller.ts` is the composition facade for preprocess orchestration.
- The preprocess facade is split into dedicated ownership modules:
  - `interactive-accuracy-router.ts` owns `beginProgressiveInteractiveAccuracy(...)`, `ensureRootPreciseReady(...)`, `ensureStrictInteractiveAccuracyReady(...)`, and `ensureInteractiveAccuracyReady(...)`
  - `preprocess-overlay-state.ts` owns analysis-key derivation, active-include target extraction, overlay macro/coverage state, and overlay payload building
  - `preprocess-presentation-controller.ts` owns visible current-file preprocess presentation epochs, staged semantic-token/inactive-range commits, and stale-epoch drop rules
  - `preprocess-task-queue.ts` owns task priority ordering, popup policy, dependency chaining, and per-target overlay queueing
  - `precise-snapshot-sync.ts` owns root warm-up execution, strict overlay target materialization, and snapshot-apply side effects, but it delegates visible current-file repaint to `preprocess-presentation-controller.ts`
- `editor-document-controller.ts` is the integration boundary that opens files, captures live Monaco snapshots, and fans those snapshots out to worker document sync before preprocess consumers react to the update.
- `model-lifecycle-controller.ts` editor model-change listeners are bookkeeping-only and must not own visible current-file preprocess activation.
- `bootstrap.ts` remains a composition root only; preprocess runtime behavior should be documented against the controller surfaces above instead of treating the root bootstrap file as the consumer contract.

### 5.2 Visible Presentation and Shared Semantic Consumers

- Visible current-file preprocess presentation has one owner:
  - `preprocess-presentation-controller.ts` starts visible-file epochs, stages semantic-token/inactive-range payloads, and commits them together
  - `preprocess-presentation-state.ts` owns the shared acceptance/consume rules for staged visible packages and the explicit visible semantic-request lifecycle helpers
  - the same presentation controller also owns the current visible-file semantic-token request lane:
    - fast open-first semantic coloring and final precise/strict visible commits must reuse one shared in-flight semantic request state for the current file
    - `fast-visible -> commit-visible` for the same `fileId + epoch + docVersion + analysisKey + semanticEnvironmentSignature` must upgrade that in-flight request in place rather than restarting a second lane
    - `monaco-provider-registry.ts` is a consumer of that current-file lane, not a second owner
    - non-current files may still use the direct provider request path
    - once the visible precise/strict commit is fully installed, that settled visible semantic request should clear back to idle instead of lingering as popup-owning state
- Visible ownership and background continuation are separate states:
  - file switch must detach visible ownership immediately instead of waiting for the old file's semantic or inactive-range completion
  - if the old file still has reusable semantic/preprocess work in flight, that work may continue as background continuation
  - already settled semantic requests must be cleared on detach instead of being revived as background continuation or popup state
  - background continuation may refresh reusable non-visible state for that file, but it must never repaint the new current file
- Visible staged commits are valid only on the current presentation identity:
  - `fileId`
  - `analysisKey`
  - `docVersion`
  - `presentationEpoch`
  - `semanticEnvironmentSignature` for staged semantic tokens
- Diagnostics are not a current-file presentation owner:
  - diagnostics listeners publish markers only
  - current-file inactive-range repaint must still flow through the presentation controller
  - deferred visible follow-up windows must not be broken by diagnostics-driven intermediate refresh
- Semantic tokens, diagnostics, and inactive-range visuals must consume the same worker-owned preprocess truth.
- Semantic tokens and diagnostics must also share the same merged semantic type/macro context layered on top of that preprocess truth.
- That merged semantic context is semantic-core state only:
  - it may enrich semantic tokens and diagnostics
  - it must not trigger strict navigation gates, bridge safe-query fallback, or replay/retry orchestration
- Semantic-token performance optimizations must stay consumer-local:
  - request-local classification-session caches are allowed
  - cross-request stale replay is not
  - semantic-token optimization must not bypass preprocess truth, merged semantic context, or bridge/direct-macro parity

## 6. Fast Local Mode

Fast local mode exists to preserve immediate responsiveness when precise tracking is not needed.

Behavior:

- precise tracking mode selection is session-scoped; closing the tab resets it to default-on
- interactive hover/completion/signature reads may carry a direct Monaco document snapshot and should not synchronously flush the heavier dependent-refresh path first
- inactive semantic dimming defaults to off and persists independently through `localStorage`
- inactive branch-range dimming defaults to on and persists independently through `localStorage`
- if precise tracking is off, those dimming preferences remain stored but are treated as runtime-inactive until precise tracking is re-enabled
- evaluates only the current document source
- applies external macros as initial define membership
- respects file-local `#define/#undef`
- does not walk include sources
- does not expose recursive progress notifications
- fast mode may emit `unknown` when a conditional is include-sensitive unresolved:
  - the parent branch is otherwise active
  - at least one earlier include site in the same file is already active
  - the guard references one or more macro names that are not currently defined in the fast local define table
- when a conditional chain becomes include-sensitive unresolved in fast mode:
  - the directive line and affected branch-selection region must be written to `lineStates` as `unknown`
  - those lines must not be inserted into `activeLines` or `inactiveLines`
  - `#define/#undef` inside that `unknown` region must not mutate the fast-mode define table

Compatibility tradeoff:

- include-derived defines are intentionally not visible in this mode
- downstream branch-sensitive highlighting/diagnostics remain internally consistent, but their truth is limited to the current document
- cold-open convergence should therefore be `unknown -> active/inactive` after precise truth arrives, not a contradictory resolved-state flip caused by revisiting the same file later

## 7. Precise Composite Mode

Precise composite mode exists to make include-derived branch truth visible to the consumer file.

Consumer interpretation contract:

- `inactive` is the only branch state that may:
  - add the semantic-token `inactive` modifier
  - contribute to inactive-branch range dimming
  - participate in inactive-branch diagnostic suppression
- `unknown` is neutral:
  - it stays visible with normal semantic color
  - it does not contribute inactive-range decorations
  - it must not be treated as hidden/inactive by downstream ranking or visibility consumers

Activation:

- if precise tracking is already enabled when the viewer mounts, the first active file should be proactively warmed through precise composite evaluation after `editor-document-controller.openFile(...)` makes the file visible instead of waiting for the first interactive hover/completion request
- later active-file switches should follow the same proactive warm-up rule
  - explicit user-visible switches should invalidate the switched file's semantic-token cache entry and queue a fresh precise recompute at user-visible priority instead of replaying old precise snapshots from the main thread
- proactive precise warm-up is controlled by a `background precise preparation` toggle in the highlight settings panel; it defaults to `on` and persists through `localStorage`
  - proactive warm-up must remain open-first:
  - file-open/indexing paths may use fast/local preprocess to make the file visible immediately through the active Monaco model
  - precise composite evaluation is then restored by a follow-up warm-up pass behind the already-mounted model so reading/scrolling is not blocked by precise analysis startup
  - root precise warm-up should plan direct include targets first, then merge any sticky actual-demand augment targets discovered on earlier same-key cycles
  - unopened reachable includes should be primed into the precise worker as raw source-cache entries instead of parse-opened documents before the root precise snapshot is computed
  - precise snapshot compute now returns two completeness views:
    - compatibility/debug reachable-source metadata derived from the raw transitive closure
    - actual-demand required-source metadata derived from include targets the composite evaluator actually needed under the current macro environment
  - if the first root precise compute reports `requiredSourceComplete === false`, the same warm-up cycle must prime only `missingRequiredSourceFileIds` and recompute
  - exact-missing continuation is now two-tier:
    - best-effort warm-up may perform up to `3` exact-missing recompute rounds and may still leave the file in `precise-ready` best-effort state if a snapshot was applied
    - strict-complete continuation may extend the same exact-missing loop up to `12` rounds and is the only path allowed to satisfy strict definition/reference readiness
    - if the visible current file still finishes its proactive warm-up with `requiredSourceComplete === false`, the main thread should automatically queue one delayed-popup background `strict-complete` follow-up for that same `fileId + analysisKey`
    - when that follow-up is already guaranteed for the visible current file, the runtime may defer the current-file semantic-token/inactive-range repaint for the incomplete snapshot and keep the previous visible presentation until the follow-up strict snapshot is ready
    - while that defer is active, diagnostics-driven current-file inactive-range refresh must also stay deferred so a publish from the incomplete snapshot cannot temporarily clear the previous inactive presentation before the follow-up commit lands
    - visible current-file commits are staged and atomic at the presentation layer:
      - prepare semantic tokens and inactive ranges against the current `fileId + analysisKey + docVersion + presentationEpoch + semanticEnvironmentSignature`
      - current visible-file semantic-token requests should reuse the canonical `semantic-tokens:${fileId}` request key so the fast visible request and the final commit-visible request stay on one superseding lane instead of duplicating Monaco-provider work through a second visible-only key
      - current visible-file semantic-token requests must restart only when the current semantic environment changes before they complete:
        - document identity changes
        - effective preprocess/bridge inputs change
        - the installed project-symbol snapshot id changes
      - worker-side configured project state must receive that same installed project snapshot id through internal `configureProject` payloads so worker-owned semantic and diagnostics freshness decisions use the same installed semantic snapshot as the main thread
      - installed project snapshot identity should follow the concrete symbol-build install (`versionDir + buildVersion`) instead of a derived count fingerprint, so visible semantic and diagnostics freshness cannot alias two different installed builds that happen to share the same aggregate counts
      - project hydration start by itself must not invalidate current visible semantic work; only installation of a materially different project snapshot may change the semantic environment
      - current visible fast semantic requests should stay suppressed while semantic worker config is in flight and before the first installed project snapshot exists, so the runtime does not pay for a visible semantic lane that is structurally about to be invalidated
      - write the staged semantic tokens into the cache
      - apply inactive ranges
      - fire one semantic-token invalidate for the visible model
      - drop stale staged packages instead of partially repainting the wrong visible epoch or reusing a semantic-token package from an older semantic environment
  - both best-effort and strict-complete continuation must remain exact-missing only and must not widen back to blanket raw-closure fallback
  - if strict-complete continuation stops because no newly primeable `missingRequiredSourceFileIds` remain or the strict round cap is hit, the best-effort snapshot may remain installed but the file must not be treated as strict-ready
  - best-effort proactive warm-up is scoped to the currently active file:
    - when the active file changes, pending best-effort warm-up units for non-current files may be canceled before they start
    - already running best-effort warm-up for a file that is no longer current may stop cooperatively at the next safe checkpoint
    - strict-complete navigation work must not be canceled by that active-file shortcut
  - once a given `fileId + analysisKey` discovers those exact-missing required targets, later same-key warm-ups should stage through `direct targets + sticky augment targets`; file-wide sticky `full-closure` mode is no longer the mainline contract
  - visible current-file strict warm-up and current-file strict follow-up should use delayed `auto` popup policy instead of staying permanently silent
  - when the visible active file is still waiting on that follow-up precise pass, the preprocess loading popup may remain attached on a delayed background basis until the current file snapshot is applied; unopened or non-current file warm-up must not claim that popup
  - the right-docked loading surface is task-pooled, not single-owner:
    - current-file preprocess warm-up/follow-up contributes `preprocess-analysis` preset cards by task id
    - project symbol hydration contributes `project-symbols` preset cards by task id
    - cards may stack, and one task must not dismiss another task's card
  - when that follow-up precise snapshot is applied to the current file, the main thread must invalidate semantic tokens through the Monaco semantic-token provider change event; lexical retokenize alone is not sufficient to guarantee semantic recoloring on the already-open model
  - when a precise snapshot is applied for a non-current file, the runtime must still invalidate that file's semantic-token cache entry so a later tab/file switch cannot reuse stale fast tokens before its user-visible recompute finishes
  - diagnostics publication must not directly own current-file inactive-range repaint; marker publication and visible preprocess presentation are separate lanes
  - diagnostics cache freshness for configured project state must follow the installed project snapshot id, not a separate worker-local diagnostics revision counter; hydration/configure churn alone must not invalidate diagnostics before a materially different semantic snapshot is installed
  - architecture contract:
    - the Monaco-facing interactive worker stays authoritative for visible open-document state and diagnostics publishing
    - a separate background worker computes precise composite preprocess snapshots
    - the interactive worker applies those snapshots after validating `fileId`, `version`, and `sourceHash`
    - non-current, non-visible overlay target applies should default to silent semantic-state updates; diagnostics publication and visible-model refresh remain current/visible-file side effects only
  - readiness contract:
    - active files move between `fast-ready`, `precise-pending`, `precise-ready`, and `stale`
    - `preprocess-analysis-controller.beginProgressiveInteractiveAccuracy(...)` should route hover/completion/signature toward immediate fast-or-precise results plus optional background precise upgrade
  - root-file precise readiness and overlay readiness are separate:
    - hover/completion/signature may use the precise route as soon as the root file is `precise-ready`
    - definition/references now stage through `root precise -> precise no-overlay definition seed -> query-shaped overlay subset`
  - `preprocess-analysis-controller.ensureRootPreciseReady(...)` is the strict-navigation stage that returns a precise decision with the current bridge-aware root overlay
    - `preprocess-analysis-controller.ensureStrictInteractiveAccuracyReady(...)` is the strict-navigation stage that blocks only on the requested overlay subset
    - `preprocess-analysis-controller.ensureInteractiveAccuracyReady(...)` remains the one-shot gate for non-strict reads and the compatibility full-subset fallback for any generic strict caller
    - `preprocess-analysis-controller.ensureNavigationReady(...)` is now a thin root-precise wrapper and no longer implies full strict overlay readiness by itself
    - internally, those controller-level entrypoints are delegated to the extracted accuracy/overlay/queue/sync modules above; new work should extend those modules rather than reinflating the controller

### 7.1 Input Model

Composite evaluation runs from:

- current file source
- enabled external macros
  - IDE macro controls should model externally injected root tokens rather than internally derived aliases
  - compatibility note: legacy saved/imported aliases such as `UNITY_INSTANCING_ENABLED` and `UNITY_STEREO_INSTANCING_ENABLED` may still be accepted at the UI/storage boundary, but they must normalize to root injected tokens (`INSTANCING_ON`, `STEREO_INSTANCING_ON`, etc.) before preprocess evaluation
- worker-available reachable include sources, including raw-source cache entries primed into the precise worker for unopened include files
- optional interactive overlay inputs:
  - `extraMacros`
  - `extraReachableFileIds`
  - `hostContext?`, which is now populated for the first host/pass bridge tranche with runtime-local host/pass context metadata
    - the bridge builder derives this from the selected host `.shader`, the inferred or explicit program block, and any manual supplement `.hlsl` files
    - host bridge context may additionally carry `bridgeIncludeChains`, which preserve `ancestorFileId -> childFileId -> includeLine` edges for the selected host/pass include chain instead of flattening the bridge to reachable-file membership only
    - strict navigation must treat `hostProgramResolution: "ambiguous"` as not strict-ready
    - shared multi-block `hostProgramResolution: "auto"` may still feed best-effort reads, but it is not strict-ready until the user resolves the block scope explicitly (`manual` or explicit `all`)

Planner/fallback rule:

- root precise warm-up stage A now uses `direct include frontier + sticky actual-demand augment targets`
- same-cycle fallback is driven by actual-demand metadata:
  - `requiredSourceComplete`
  - `requiredSourceMissingCount`
  - `requiredSourceFileIds`
  - `missingRequiredSourceFileIds`
- stage B primes only `missingRequiredSourceFileIds`, not the blanket raw-closure remainder
- if new exact-missing ids are discovered after a recompute, the same warm-up cycle may repeat that exact-missing stage up to the bounded round limit before giving up with best-effort precise truth
- readiness contract:
  - `status === "precise-ready"` means a precise snapshot has been applied
  - strict root-complete additionally requires `requiredSourceComplete === true`
  - strict definition/references must gate on that root-complete contract rather than on `status` alone
- the existing reachable-source fingerprint contract remains in place for persisted precise-snapshot eligibility, cache identity, and debug/trace comparison
- raw transitive closure stays available as a compatibility/debug comparison set, but it is no longer the warm-up readiness gate

### 7.2 Include Semantics

When the evaluator hits `#include` or `#include_with_pragmas`:

- it evaluates the child file under the current incoming macro environment
- active child `#define/#undef` mutations become visible to the parent after the include site
- selected active define variants are kept in the active define descriptor table

This is what allows chains such as:

- `_MAIN_LIGHT_SHADOWS_CASCADE`
- `Shadows.hlsl`
- `#define MAIN_LIGHT_CALCULATE_SHADOWS`
- downstream `#elif defined(MAIN_LIGHT_CALCULATE_SHADOWS)`

to resolve as active in the consumer file.

### 7.3 Cycle Safety

The current implementation uses:

- recursive include evaluation
- stack-guarded recursion
- bounded summary caching

Contract:

- the evaluator must terminate even in cyclic include scenarios
- the runtime may use bounded caching/fingerprint reuse instead of full compiler-grade SCC modeling

### 7.4 Persisted Precise Snapshot Cache

- Only precise composite preprocess results are eligible for persisted reuse.
- Fast local preprocess remains memory-only.
- Persisted scope is limited to generated/read-only viewer file ids.
  - `virtual:` workspace/edit file ids are never persisted or restored.
- Persisted storage is `IndexedDB`.
- Restore is allowed only on exact fingerprint match:
  - `fileId`
  - current file `sourceHash`
  - `reachableSourceFingerprint`
  - external macro fingerprint
  - request-local overlay macros merged into that external macro fingerprint
  - precision mode (`precise`)
  - preprocess snapshot schema version
- Partial include availability must not be persisted.
  - if reachable include source coverage is incomplete, the runtime may still compute coherent partial truth for the current request, but must bypass persisted restore/write
- Persisted snapshots store complete successful preprocess truth only:
  - `activeLines`
  - `inactiveLines`
  - `externalDefines`
  - `defines`
  - `activeDefineTable`
  - `includeDirectives`
  - `hasUnbalancedConditionals`
  - `branchFrames`
  - `lineStates`
- Corrupt or shape-invalid entries must be deleted and recomputed fresh.
- Debug-only sampled verification may recompute a subset of persisted hits and compare normalized snapshot hashes before deciding whether to keep or evict the entry.
- Internal debug setting `Disable Highlight Cache` changes persisted-cache semantics to read/write bypass:
  - IndexedDB contents remain on disk
  - restore is skipped
  - writeback is skipped
  - current-file highlight analysis must clear transient in-memory state and recompute under the new policy instead of replaying stale main-thread snapshots
- Persisted or freshly computed precise snapshots are not consumed directly by Monaco providers.
  - they are first applied back into the interactive worker
  - interactive navigation/hover/completion then run against the updated interactive-worker document state

### 7.5 Interactive Overlay Priming Contract

- Overlay priming is request-keyed by the same active-file `analysisKey` used for precise readiness.
- The main thread first computes a precise snapshot for the active file, then extracts:
  - active define names into `extraMacros`
  - active include targets from `snapshot.includeDirectives` where `active === true` and `targetFileId` is present
- The active include target list is cached by `fileId + analysisKey` and remains the canonical active overlay superset for that precise snapshot.
- Overlay coverage is incremental:
  - the runtime tracks covered target files per `fileId + analysisKey`
  - root precise readiness does not imply that any active include target is already materialized
  - `extraMacros` alone do not create a second readiness state; when there are no active include targets, overlay coverage is vacuously satisfied for that `analysisKey`
- Strict definition/references no longer materialize the full active include superset by default:
  - Monaco first waits for root precise readiness
  - then issues an internal precise no-overlay `getDefinitions` seed request
  - then intersects the resulting candidate file ids with the active include target list
  - only that requested subset is primed and later sent back as the final strict `analysisOverlay`
- Overlay priming units are per target file, not one monolithic root task:
  - each unit syncs the target file into both workers if needed
  - computes a precise snapshot for that target under the current root overlay macros
  - applies the snapshot back into the interactive worker
  - records the target as covered for the root file’s current `analysisKey`
- Hover/completion/signature help may switch to the precise route as soon as the root file is `precise-ready`; they should keep strict include-subset overlay extras out until the requested overlay subset is actually ready, but any already-derived host/pass bridge overlay must still be present.
- The overlay is request-local runtime context only:
  - it must not widen generated `viewer-v2/**` schema
  - it must not be serialized into persisted project symbol data
  - the same `AnalysisContextOverlay` abstraction is now reused by the landed host/pass bridge tranche for standalone `.hlsl` files
  - worker request-context must derive bridge-aware ancestor prefix visibility from `hostContext.bridgeIncludeChains`
    - owner file declarations remain unrestricted
    - bridge ancestor declarations/macros are visible only when their declaration line is earlier than the child include line recorded in the chain
    - `manualExtraFileIds` remain supplemental reachable files only and do not gain ancestor-prefix semantics
  - hidden/current-file precise apply must preserve that applied overlay so diagnostics, semantic tokens, and inactive-branch dimming read the same bridge context as hover/F12

## 8. Flow Details by Trigger

### 8.1 Document Open / Update

- Main thread opens or updates a document.
- Worker reparses the file immediately.
- Selected preprocess mode is applied during parse.
- Active-file diagnostics and semantic tokens use that same truth.
- Semantic tokens and diagnostics must also share one merged type/macro context on top of that preprocess truth:
  - reachable current/open documents
  - project-domain symbols
  - applied analysis-overlay reachable files/documents
  - current active defines plus persisted external macro settings
  - bridge overlay `extraMacros`
- That merged context is semantic-core state only; semantic tokens must not trigger strict navigation gates, bridge safe-query fallbacks, or replay/retry orchestration.

### 8.2 Precision Toggle

- `preciseBranchTracking` changes the preprocess truth source.
- `off -> on`:
  - may preload reachable includes
  - switches the worker to composite truth
  - can emit recursive include-visit progress
  - if the loading popup becomes visible during this sync, the analysis progress line should still be rendered immediately from `0`
- `on -> off`:
  - returns to fast local truth
  - no include-aware progress path is used

### 8.3 External Macro Toggle / Preset Apply / Import

- Main thread persists macro state and sends enabled macro names to the worker.
- Worker injects those macros as initial active defines.
- Open documents are reparsed under the new macro environment.
- Diagnostics, semantic inactive tokens, and inactive-branch ranges must all observe the same updated truth source.
- Conditional macro highlighting should observe that same merged macro truth, including direct external macro state and analysis-overlay `extraMacros`, before falling back to purely lexical `UPPER_SNAKE_CASE` heuristics.
- If the busy popup becomes visible during this recompute, it should show the cumulative analysis-step counter immediately from `0` before later worker progress notifications update it.

### 8.4 Interactive Accuracy Routing by Trigger

- With enhanced accuracy mode off:
  - hover/completion/signature help/definition/references all run on the fast path immediately
  - route metadata must report `analysisRoute: "fast"` and `isFallback: false`
- With enhanced accuracy mode on:
  - hover/completion/signature help return immediate fast results when the root precise snapshot is not already ready, and continue root precise warm-up in background
  - once the root file becomes `precise-ready`, hover/completion/signature help may upgrade to the precise route even if overlay priming is still pending
  - when a standalone `.hlsl` has a selected host/pass bridge, the same bridge-derived overlay must feed both fast interactive reads and the precise preprocess path
  - if the background precise route becomes usable, Monaco may retrigger the corresponding interaction and replace the visible hover/completion/signature payload with the prepared precise result
  - if that precise attempt cannot be used, Monaco keeps the fast payload and marks the attached status overlay as `빠른 모드`
  - definition/references promote the same precise path to a blocking contract, but now only block on the query-shaped active-include subset inferred from the strict definition seed
  - definition/references must still return no result instead of a fast fallback when the request is cancelled or the required strict subset cannot be made ready
- Progressive session contract for hover/completion/signature help:
  - Monaco keeps a short-lived per-kind session keyed by file id, model URI, tracked version, project epoch, and interaction position
  - late precise results are ignored if that session is stale because of model switch, content change, cursor drift, blur, or superseding interaction
  - prepared precise payloads stay main-thread-local and are replayed through a retriggered Monaco provider invocation; the worker/protocol contract does not gain a second push channel

### 8.5 Interactive End-to-End Sequence

```mermaid
sequenceDiagram
  participant Monaco as Monaco Provider
  participant Highlight as preprocess-analysis-controller
  participant Precise as precise-analysis-worker
  participant LS as interactive LS worker

  Monaco->>Highlight: beginProgressiveInteractiveAccuracy(fileId, interactionKind)
  alt enhanced accuracy off
    Highlight-->>Monaco: { immediateDecision: fast + non-fallback, preciseUpgradePromise: null }
  else enhanced accuracy on
    alt precise already ready
      Highlight-->>Monaco: { immediateDecision: precise, preciseUpgradePromise: null }
    else fast-first progressive route
      Highlight-->>Monaco: { immediateDecision: fast + fallback, preciseUpgradePromise }
      Highlight->>Precise: compute precise root snapshot
      Precise-->>Highlight: root precise snapshot
      Highlight->>LS: apply precise root snapshot
      Highlight-->>Monaco: preciseUpgradePromise resolves with precise or fast-settled decision
      opt strict action or later overlay preparation
        Monaco->>LS: precise no-overlay definition seed
        LS-->>Monaco: candidate file ids
        Highlight->>Precise: compute precise overlay snapshots for requested targets with extraMacros
        Precise-->>Highlight: per-target overlay snapshots
        Highlight->>LS: apply per-target precise overlay snapshots
      end
    end
  end
```

## 9. Downstream Consumers

### 9.1 Semantic Inactive Dimming

- Semantic inactive dimming is a semantic-token overlay only.
- It applies the `inactive` modifier to tokens that are semantically classified inside inactive branches.
- It does not dim all lexical text by itself.

### 9.2 Branch-Range Dimming

- Branch-range dimming is a separate main-thread Monaco decoration layer.
- The main thread requests inactive ranges from the worker for the active file.
- Those decorations are allowed to dim:
  - lexical-only text
  - unresolved call-like identifiers
  - plain tokens that do not receive semantic inactive modifiers

### 9.3 Diagnostics

- Diagnostics must consume the same selected preprocess truth as highlighting.
- Inactive-line skipping and macro-related suppression must not drift from semantic/range inactive visuals.

### 9.4 Shared Semantic Core

- Semantic tokens and diagnostics must share one merged semantic type/macro context on top of preprocess truth.
- That merged context must include:
  - schema/project macro and type symbols
  - include-reachable/open-document macro and type symbols
  - current active preprocessor define membership
  - direct external macro state
  - applied analysis overlay documents/symbols
  - bridge overlay `extraMacros`
- This keeps macro/type highlighting and diagnostics aligned with actual preprocess truth and the currently applied overlay.
- Semantic-token classification may use a request-local classification session to consume that shared truth more efficiently, but it must not invent a second semantic truth separate from diagnostics or interactive queries.

## 10. Invariants

The following invariants are canonical.

- A taken conditional directive line and its body must not disagree on active/inactive truth.
- `defines: Set<string>` must remain equivalent to the names in the active define descriptor table.
- Only the currently selected active conditional variant for a macro name should remain active in the final define table.
- External macro state must be shared across:
  - branch evaluation
  - conditional macro highlighting
  - inactive semantic dimming
  - inactive range dimming
  - diagnostics suppression behavior
- Precision mode selects the truth source only.
- Visual dimming toggles consume the currently selected truth source; they must not silently fork their own branch analysis.

## 11. Performance Contract

Preprocess hot paths should remain bounded and cache-aware.

Expected structure:

- `hlsl-preprocessor.ts` remains the stable synchronous entry surface and owns composite-summary orchestration/cache clearing only.
- `directive-program-cache.ts` owns masked-source preparation, include-lookup preparation, and bounded local directive-program caching.
- `define-table.ts` owns active-define clone/apply/remove/fingerprint helpers.
- `directive-evaluator.ts` owns conditional frame state, `evaluateIfExpression(...)`, per-line state recording, and `evaluateDirectiveProgram(...)`.
- `precise-preprocess-runtime.ts` remains the persisted precise-snapshot orchestration layer.
- `reachable-source-fingerprint.ts` owns reachable-source hash building and bounded reachable-fingerprint caching.
- local directive-program cache keyed by source identity
- active-define fingerprint memoization keyed by define-table identity and invalidated only when `#define/#undef` mutates that table
- composite preprocess summary cache keyed by:
  - source file
  - external macro fingerprint
  - reachable-source fingerprint
- composite preprocess cache entries are treated as immutable snapshots after evaluation and may be reused directly instead of deep-cloned on cache hit
- precise-mode reload reuse may additionally restore persisted composite snapshots from `IndexedDB`, but only for generated files and only on exact fingerprint match
- persisted precise snapshots must stay outside the evaluator:
  - the evaluator remains pure/synchronous
  - worker orchestration owns eligibility, key construction, corruption fallback, and best-effort writeback
- persisted writes happen only after a successful fresh precise compute and are not awaited on the latency-critical parse path
- persisted cache pruning is bounded by:
  - entry count cap
  - age TTL
  - opportunistic pruning on open/write rather than every request
- worker-side reachable-source fingerprint caching should avoid rebuilding the same sorted reachable-source hash set for macro-only/precision-only reparses when open document content and include topology are unchanged
  - safe coarse invalidation inputs are:
    - current file source hash
    - include-graph revision
    - open-document-content revision
- semantic-token preparation should remain cheap-first and unresolved-only on expensive paths:
  - scanner output may carry minimal context hints that reduce later routing cost
  - declaration/macro/cheap type classification should finalize eligible tokens before any expensive binding/call/primary-target pass
  - request-local caches may memoize repeated context-routing, candidate lookup, binding lookup, and primary-target queries within one semantic-token request only
  - semantic-token consumers may also reuse one internal identifier-query facts object per token position so routed context, resolved word, include-target state, member-chain state, identifier candidates, call resolution, and primary target are collected once and then reused by later expensive passes
  - reusable semantic-token facts caches should prefer shared facts keys such as `line + resolvedName + context-family` or `line + resolvedName + call identity` instead of raw token identity when that reuse preserves winner parity
  - ordinary non-member identifiers may additionally reuse narrower shared-core helpers keyed by `line + name` for visible identifier candidates and binding resolution when that still preserves hover/F12/diagnostics parity
- recursive include progress should count uncached composite evaluation visits, not every cache hit
- progress notifications should be throttled before being posted to the main thread
- progress notifications may also carry a stage id describing the current precise-preprocess phase:
  - reachable-source scan
  - persisted-cache read
  - persisted-cache verify
  - persisted-cache reuse
  - composite compute
  - persisted writeback
- visible busy/queued preprocess popup cards should consume that stage id and update their detail text in place a few times per second so the user can see that precise analysis is still advancing
- the shared popup stack should remain in the workbench content plane below the tab strip:
  - current-file and background tasks may coexist in the same right-docked stack
  - demoted background tasks may lower emphasis, but must keep their own task identity instead of colliding with the new current-file task
  - semantic request upgrade from `fast-visible` to `commit-visible` should update one card in place rather than creating duplicate cards for the same semantic environment
- when runtime trace is enabled, semantic-token preparation should also emit internal phase checkpoints for:
  - `semantic-scan-ready`
  - `semantic-cheap-classification-ready`
  - `semantic-expensive-classification-ready`
  - `semantic-finalize-ready`
- internal profiling may additionally expose:
  - `semantic-expensive-facts-ready`
  - `semantic-expensive-type-ready`
  - `semantic-expensive-binding-ready`
  so large-file profiling can separate semantic-token hot paths from preprocess/root-ready latency
- if a later semantic-token hot-path tranche lands but ACES-class measurement remains near-flat, treat that tranche as proof that the remaining bottleneck is deeper than the last consumer-local cache cut rather than weakening preprocess or bridge truth
- guard-expression merging should avoid per-line full-stack recomputation when the conditional stack has not changed

Practical goal:

- fast mode should remain responsive for normal editing
- precise mode may be slower, but should stay bounded and observable

## 12. Failure / Degradation Policy

- If precise mode cannot observe a source because it is not yet worker-available/preloaded, truth is limited to currently available inputs until the source becomes available.
- If persisted preprocess cache storage is unavailable or throws, the runtime must silently fall back to the current in-memory-only precise path.
- If a persisted snapshot fails validation or debug sampled verification, the runtime must evict it and continue with fresh truth.
- The system must prefer coherent partial truth over inconsistent mixed truth.
- The runtime must not hang on cyclic include graphs.
- Full numeric macro expansion in `#if` remains out of scope; boolean membership / `defined(NAME)` semantics remain the supported contract.
- For unsupported comparison/arithmetic/operator fragments that survive normalization with unknown residue (for example `FOO == 2`, `A + B`, `<`, `>`), the current IDE policy is clause-local fail-open to `true`.
- Surrounding supported boolean operators (`!`, `&&`, `||`, parentheses, `defined(NAME)`) must continue to be evaluated normally around those truthy fallback fragments so mixed expressions such as `(FOO > 0) && defined(BAR)` can still be gated by `defined(BAR)`.
- The visible popup progress count is cumulative for the current busy session:
  - main-thread include preload steps contribute to the count
  - worker-side recursive composite include visits contribute to the count
  - the displayed number must keep increasing across multi-file reparses instead of resetting per file

## 13. Validation Contract

The canonical regression path is:

- `pnpm check:intellisense-v2`

This must cover preprocess-specific runtime checks through:

- `tools/checks/check-intellisense-preprocess.mjs`

Minimum scenario coverage:

- taken `#elif defined(...)` line/body truth alignment
- nested derived define propagation
- selected conditional macro variant retention
- include-derived define propagation into consumer-file branch checks
- cycle-safe composite evaluation
- downstream semantic/diagnostic integration
- persisted precise snapshot roundtrip, exact-key invalidation, generated-only scope gating, and corruption rejection

## 14. Relationship to the Main Runtime Spec

- Use `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md` first when the task is to understand runtime sequencing or feature flow.
- Use `docs/specs/runtime/INTELLISENSE_V2_SPEC.md` for the overall Shader Viewer v2 runtime contract.
- Use this document when the task specifically touches:
  - branch truth flow
  - preprocess data shape
  - precision-mode behavior
  - external macro injection
  - inactive-branch visual layers
  - preprocess-specific performance or validation invariants

# TODOS

## Current TODOs

### 2026-03-12 - Re-measure strict root-complete readiness on the LitForwardPass repro

- Browser repro is now fixed to `http://localhost:4321/ide/?svv2Trace=1&file=%3CURP%3E%2FShaders%2FLitForwardPass.hlsl&line=84&col=24` against `GetWorldSpaceNormalizeViewDir(...)`.
- Current objective:
  - keep fast hover/highlighting best-effort precise upgrades fast while preserving strict navigation correctness
  - keep the new strict root-complete contract as the navigation gate instead of letting incomplete precise snapshots count as strict-ready
  - leave query-engine and strict overlay routing stable unless new runtime evidence proves they are the bottleneck again
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap/interactive-accuracy-router.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-overlay-state.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/interactive-request-executor.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/strict-navigation-controller.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker-router.ts`
  - `src/scripts/shader-viewer-v2/worker/document-store-controller.ts`
  - `src/scripts/shader-viewer-v2/runtime-trace.ts`
  - `tools/reports/runtime-trace-current.txt`
- Current status:
  - strict root-complete split is landed
  - best-effort hover/highlighting still use `precise-ready`
  - strict `F12` / references now require `requiredSourceComplete === true`
  - canonical repro still needs remeasurement after the strict split
- Chosen direction:
  - keep correctness by blocking strict navigation on incomplete precise state
  - keep speed by letting hover/highlighting stay on best-effort precise-ready
  - only continue warm-up optimization if fresh runtime trace shows strict root-complete still cannot converge acceptably
- Ordered work units:
  1. Re-run canonical localhost trace plus worker/source regressions after strict root-complete split landed.
     - Confirm whether strict `F12` / references now stay blocked whenever `requiredSourceComplete !== true`.
     - Confirm whether hover/highlighting still use best-effort `precise-ready` promptly on the canonical repro.
  2. Reassess whether the strict `12`-round continuation can converge `requiredSourceComplete` on the canonical repro.
     - Confirm whether same-session warm-ups finally show `stickyAugmentTargetCount > 0`.
  3. Reassess hidden overlay parse/store cost and the remaining single-runner queue pressure only after that strict root-warm-up step.
     - Keep include-derived branch truth and strict navigation correctness unchanged.
  4. Keep `node tools/check-ls-worker.mjs`, `node tools/check-intellisense-v2.mjs`, and targeted localhost trace validation in the loop after each warm-up change.
- Sequencing note:
  - broader host-context follow-up work and any deeper hidden-overlay cost reduction remain valid follow-up work, but the next execution point stays on measurable hover/F12 latency rather than another correctness-sharing refactor.

## Deferred Backlog

### 2026-03-11 - Consider post-hardening symbol-identity cleanup beyond schema-4.0 compatibility

- Priority: `P2_LATER`
- What remains:
  - Reassess whether a later schema/runtime migration is worth renaming the callable-overload fields after the compatibility-preserving hardening tranche lands.
  - Reassess whether `symbolKey` should stay universally emitted and typed, or become explicitly optional once downstream assumptions stop treating it like hidden canonical identity.
  - Reassess whether UI-only fallback identity generation in `symbol-index-model.ts` is still justified once the stricter hardening tranche closes.
  - Decide whether any currently synthetic runtime namespaces deserve promotion into a future persisted schema rather than staying intentionally ephemeral.
- Why deferred:
  - The schema-4.0 spec-first pass already fixed the current contract, so the remaining work is optional churn rather than an immediate correctness blocker.
  - Rename or migration work would be wider-impact than the next hardening tranche and should be justified with fresh evidence after compatibility-preserving checks land.
- Objective:
  - Keep future rename/migration work evidence-driven instead of reopening schema/runtime naming now that the current schema-4.0 protocol is explicitly documented.
- Candidate improvement paths:
  - `symbolKey` long-term cleanup:
    - if downstream hardening proves every meaningful consumer can rely on canonical IDs, consider making `symbolKey` explicitly secondary in public types or narrowing its use to index/search shaping only
    - if downstream UI/search still needs universal stable lookup keys, keep `symbolKey` emitted everywhere but document that it is compatibility/search metadata, not relational identity
  - callable overload rename/migration:
    - only consider replacing `signatureHash` / `resolvedOverloadKey` with clearer naming if the compatibility-preserving hardening tranche still leaves the contract hard to reason about
    - any rename should be coordinated across parser, generator, runtime types, validators, and generated payload compatibility in one schema-aware tranche
  - synthetic namespace policy:
    - keep current runtime-only namespaces ephemeral unless a later feature needs them persisted across workers or reload boundaries
    - if one namespace must be promoted, define a dedicated persisted contract instead of letting runtime helper IDs leak by accident
  - fallback identity cleanup:
    - revisit whether `symbol-index-model.ts` still needs local fallback IDs after validator hardening
    - remove fallback generation only if generated/project symbols are proven complete enough that UI shaping no longer needs defensive identity repair
- Relevant context:
  - `src/scripts/shader-viewer-v2/types.ts`
  - `src/scripts/shader-viewer-v2/worker/parse-document.ts`
  - `src/scripts/shader-viewer-v2/worker/hlsl-parser.ts`
  - `src/scripts/shader-viewer-v2/worker/shaderlab-router.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic-ir/**`
  - `src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/reference-resolver.ts`
  - `src/scripts/shader-viewer-v2/index/symbol-index-model.ts`
  - `tools/generate-shader-viewer-index-v2.mjs`
  - `tools/verify-shader-viewer-index-v2.mjs`
  - `tools/check-intellisense-v2.mjs`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
  - `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
- Current status:
  - `INTELLISENSE_V2_SPEC.md` now defines canonical, derived, and synthetic identifier tiers for schema 4.0.
  - `GENERATION_SCRIPTS_SPEC.md` now states the generation-side invariants for `symbolId`, `symbolKey`, `signatureHash`, `resolvedOverloadKey`, and synthetic namespace exclusion.
  - Runtime/generator code still uses the existing field names and wire shape, so any future rename would be a deliberate follow-up rather than unfinished current work.
- Open questions:
  - After the hardening tranche, is a wider rename/migration still worth the churn, or does the documented schema-4.0 contract prove sufficient?
  - Should `symbolKey` eventually become truly optional in public types once compatibility-safe downstream assumptions are removed?
  - Which synthetic namespaces, if any, deserve promotion into a later persisted schema version?
- Most natural next step:
  - Finish the compatibility-preserving invariant hardening tranche first.
  - Reassess rename/migration cost only after those stronger invariants are in place.

### 2026-03-11 - Add a lowest-priority UI toggle for wrapped runtime tracing without weakening trace discipline

- Priority: `P3_NICE`
- What remains:
  - Add one lightweight UI-facing trace toggle/button that binds to the existing wrapped runtime trace control surface instead of introducing a second debug path.
  - Keep the same central on/off contract:
    - `src/scripts/shader-viewer-v2/runtime-trace.ts`
    - `svv2Trace` query-param override
    - `shader-viewer-v2.debug.runtimeTrace.v1` persisted override
  - Decide the least-intrusive placement:
    - hidden debug affordance in the IDE shell
    - or a small settings/debug row that stays out of the normal learning workflow
  - Preserve the current higher-signal logging rule when the toggle is on:
    - flow milestones and meaningful state transitions
    - anomaly events when invariants break
    - no return to noisy per-file/per-include routine spam
- Why deferred:
  - The wrapped trace path already works for current debugging through query/localStorage control, so a visible button is convenience rather than a correctness blocker.
  - Adding a UI control too early risks legitimizing noisy logging if the signal policy is not kept explicit.
- Objective:
  - Make it cheap to turn flow tracing on and off during browser debugging without reopening source files or query strings.
  - Keep trace output useful for real flow diagnosis by treating the wrapper as the only sanctioned logging surface and keeping routine internals summarized unless they indicate an anomaly.
- Relevant context:
  - `src/scripts/shader-viewer-v2/runtime-trace.ts`
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/**`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - Runtime tracing is already centrally wrapped and can be turned on/off through query/localStorage state.
  - Recent cleanup already removed the noisiest routine trace points and kept only higher-signal flow/anomaly events.
- Open questions:
  - Should the future button be session-scoped only, or should it write the same persisted override used today?
  - Should the eventual UI expose a single master trace toggle only, or also allow a future category filter without weakening the central wrapper rule?
  - Is a visible button best paired with a one-click console clear/export affordance later, or should this stay strictly toggle-only?
- Most natural next step:
  - If browser debugging remains frequent after the current stabilization wave, add one small debug toggle bound to the existing wrapper and keep the source-check/spec wording explicit that trace points must remain high-signal and flow-oriented.

### 2026-03-10 - Split extracted bootstrap foundation helpers before they become mini-monoliths

- Priority: `P2_LATER`
- What remains:
  - Break `src/scripts/shader-viewer-v2/bootstrap/runtime-state.ts` into smaller internal slices:
    - `RuntimeState` type surface versus `createRuntimeState(...)`
    - domain-specific state factories for editor/document, workbench/page, preprocess/highlight, docs/help, and index/graph concerns
    - standalone include-literal index helpers
  - Split `src/scripts/shader-viewer-v2/bootstrap/settings.ts` by concern so editor zoom persistence is not coupled to highlight/preprocess storage and macro-setting restore.
  - Split `src/scripts/shader-viewer-v2/bootstrap/routing.ts` by concern so locale/route/deep-link resolution is separate from help-catalog parsing and initial help-doc activation.
  - Make `tools/check-intellisense-v2.mjs` less file-layout-sensitive so later bootstrap extractions do not require brittle source-location adjustments every time a helper moves.
- Why deferred:
  - Tranche 1 reduced the main `bootstrap.ts` hotspot safely, but it also concentrated several unrelated concerns into a handful of large helper files.
  - Extracting those helpers further is easier once the matching controller tranches land, because the natural boundaries become clearer.
- Objective:
  - Prevent the new `bootstrap/**` helpers from becoming second-order hotspots after the original monolith shrinks.
  - Keep future review and feature work aligned to smaller domains instead of broad "foundation" files.
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap/runtime-state.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/settings.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/routing.ts`
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `tools/check-intellisense-v2.mjs`
- Current status:
  - `runtime-state.ts` still defines a very wide `RuntimeState` plus the factory that initializes almost every domain map/set, and it imports from docs, layout, workspace, state, and index layers.
  - `settings.ts` currently mixes editor zoom persistence, precise/background-prep toggles, inactive-dimming toggles, and highlight macro restore in one file.
  - `routing.ts` currently mixes locale route normalization, deep-link parsing, help-catalog parsing, fallback loading, and initial help-doc activation.
  - `tools/check-intellisense-v2.mjs` already had to learn the tranche-1 helper split, which exposed that some checks are still coupled to concrete file placement rather than the intended contract.
- Open questions:
  - Should `RuntimeState` be split by controller ownership, or should the first cut separate only type declarations from factories/utilities?
  - Should help-doc bootstrap stay under routing, or move beside the docs/help catalog code it serves?
  - Is the right harness improvement structure-aware source scanning, or more behavior-oriented runtime assertions?
- Most natural next step:
  - As each later bootstrap tranche lands, peel the matching settings/routing/state slice into a smaller adjacent helper instead of doing another one-shot split.

### 2026-03-10 - Add true cooperative interruption to the precise-analysis worker if latency still matters

- Priority: `P2_LATER`
- What remains:
  - Decide whether the dedicated `precise-analysis-worker` needs mid-compute cancellation/yield checkpoints instead of the current stale-drop-only cancellation model.
  - If needed, thread request cancellation deeper into precise composite preprocess evaluation so a newer user-blocking navigation request can cut in faster than an older background warm-up that is already computing.
- Why deferred:
  - The current tranche already removed the main UX regression by separating interactive reads from the heavy precise compute worker, so hover/completion/file-open no longer queue behind the old single-worker precise warm-up path.
  - Remaining risk is narrower now: once a background precise compute has already started on the dedicated worker, a later promoted navigation request still cannot truly preempt the in-flight evaluator.
- Objective:
  - Keep the current two-worker contract, but leave room for a later tranche to make the precise worker itself more interruptible if real-world traces still show unacceptable waits.
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer-v2/worker/precise-analysis-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Current status:
  - Interactive reads now carry snapshots directly and stay on the Monaco-facing worker.
  - Precise composite preprocess moved to a separate worker and applies back through `applyPrecisePreprocessSnapshot`.
  - Cancellation currently drops stale responses, but does not stop a precise compute already in progress.
- Open questions:
  - Is worker separation alone sufficient on realistic large include graphs?
  - Can the evaluator gain safe yield/cancel checkpoints without weakening the current pure/synchronous parse contract too much?
  - Should true interruption happen inside the evaluator, or one layer above it through chunked multi-step orchestration?
- Most natural next step:
  - Capture a few real traces on worst-case files in precise mode and decide whether this remains a theoretical gap or a user-visible one.

### 2026-03-10 - Add safe cache-disable switches for symbol cache and persisted preprocess cache

- Priority: `P2_LATER`
- What remains:
  - Add explicit runtime switches that can disable the IDE cache systems independently for:
    - generated symbol/chunk cache
    - persisted precise preprocess snapshot cache
  - Keep the switches hidden/internal-first, but structure them so a later UI toggle can bind to the same state path without rewiring the cache subsystems again.
  - When either cache is disabled, make the runtime surface a clear note that first load / first highlight analysis may take several seconds because cold recomputation or refetch is expected.
- Why deferred:
  - Persisted preprocess caching is now in place and symbol cache already exists, but there is no controlled way to force cold-path behavior when cache correctness is under suspicion.
  - Cache debugging should be possible without ad-hoc code edits or manually clearing browser storage on every investigation.
- Objective:
  - Make cache-related troubleshooting safe and repeatable while preserving correctness by default.
  - Ensure future UI exposure is a thin binding layer over an already-defined internal cache-control contract.
- Relevant context:
  - `src/scripts/shader-viewer-v2/symbol-index-loader.ts`
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer-v2/ls/protocol.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-policy.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/persisted-cache-store.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Current status:
  - Symbol cache uses browser `Cache API` for generated JSON fetches.
  - Precise preprocess cache uses `IndexedDB` and is already exact-fingerprint-gated, generated-file-only, and corruption-safe.
  - There is no unified debug/runtime contract for saying "run cold, do not trust caches" across reloads or during a single debugging session.
- Open questions:
  - Should the initial hidden switches live in `localStorage`, `sessionStorage`, dataset flags, or a debug-only request path from main thread to worker?
  - Should cache-disable mode hard-bypass reads only, or bypass both reads and writes so the session stays fully cold?
  - Should the eventual UI present one master "disable caches" switch or separate symbol/preprocess toggles?
- Most natural next step:
  - Define an internal cache-control contract first:
    - separate booleans for symbol cache and preprocess snapshot cache
    - cold-path behavior specified for read/write bypass
    - shared user-facing warning copy for slower initial load/highlight analysis
  - Then wire hidden persistence/debug entry points and leave the UI binding for a later tranche.

### 2026-03-12 - Reposition interactive status and loading popups so they stop obscuring hover and scrollbar space

- Priority: `P2_LATER`
- What remains:
  - Rework the progressive interactive status overlay placement so the small `빠른 모드` / `정밀 모드` / pending badge does not sit on top of the Monaco hover tooltip.
  - Rework the shared loading popup stack placement so project-symbol/preprocess/background cards anchor from the right side of the IDE shell instead of the current top-center position.
  - Keep the two surfaces distinct:
    - attached interactive status overlay should remain cursor/position-aware and prefer a non-overlapping placement relative to hover/suggest/signature UI
    - owner-scoped loading popup cards should remain stack-based but pivot from the right edge and stay clear of the vertical scrollbar gutter
- Why deferred:
  - The current behavior is functionally correct but visually conflicts with the hover surface and wastes the safer right-side space in the main shell.
  - This is a UI placement/polish tranche, not a correctness or latency blocker, so it should follow the current symbol-hydration / warm-up stability work.
- Objective:
  - Make progressive hover status readable without covering the actual hover content.
  - Make loading cards feel intentionally docked instead of floating over the center line of the editor.
  - Preserve the existing owner-scoped popup stack and attached-overlay contracts while improving spatial behavior only.
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap/interactive-status-overlay.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/progressive-interaction-controller.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/monaco-provider-registry.ts`
  - `src/scripts/shader-viewer-v2/viewer/loading-status.ts`
  - `src/scripts/shader-viewer-v2/ui/layout.ts`
  - `src/styles/shader-viewer-v2.css`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - interactive status uses a Monaco content widget with `ContentWidgetPositionPreference` ordering `ABOVE -> BELOW` and a fixed CSS translate, so hover-mode badges can sit in the same visual band as the Monaco hover popup
  - loading popup cards are currently anchored through `.shader-viewer-v2-loading { left: 50%; transform: translateX(-50%); }`, so the stack is centered rather than right-docked
  - the loading popup stack is already owner-scoped and stack-based, so the remaining work is placement/pivot refinement rather than popup state redesign
- Open questions:
  - Is `BELOW`-first sufficient for hover status, or does the overlay need simple collision-aware preference switching based on the current editor viewport / hover direction?
  - Should completion/signature help reuse the same placement policy as hover, or should each kind have a slightly different offset?
  - For the loading popup stack, what fixed right gutter should be reserved so cards do not crowd the Monaco scrollbar or narrow-layout controls?
  - Should the right-docked loading stack be editor-shell relative only, or viewport relative across all `/ide*` pages?
- Most natural next step:
  - Prototype a below-first / hover-aware status-overlay placement in `interactive-status-overlay.ts`.
  - Move the loading stack container to a right-anchored CSS contract in `shader-viewer-v2.css` and validate project-symbol + preprocess popup stacking against the editor scrollbar on the canonical `/ide/` layout.

Completed history was intentionally trimmed from `TODOS.md`. Refer to `CHANGELOG_AGENT.md` for landed work details.

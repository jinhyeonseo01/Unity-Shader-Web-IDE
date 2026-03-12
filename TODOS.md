# TODOS

## Current TODOs

### 2026-03-13 - Reassess hidden overlay parse/store cost and remaining queue pressure after strict root-complete validation

- Canonical localhost validation is now complete:
  - best-effort hover/highlighting stayed fast on the canonical repro
  - strict `F12` stayed blocked while `requiredSourceComplete !== true`
  - same-session strict continuation converged to `requiredSourceComplete === true`
- Current objective:
  - treat strict root-complete correctness as validated on the canonical repro
  - stop redesigning root warm-up policy unless fresh evidence shows regressions on a new repro
  - identify whether the next real latency bottleneck is hidden overlay materialization or remaining single-runner queue pressure
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap/interactive-accuracy-router.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-overlay-state.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/strict-navigation-controller.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker-router.ts`
  - `src/scripts/shader-viewer-v2/worker/document-store-controller.ts`
  - `src/scripts/shader-viewer-v2/runtime-trace.ts`
  - `tools/reports/runtime-trace-current.txt`
- Current status:
  - strict root-complete split is landed and validated on `LitForwardPass.hlsl / GetWorldSpaceNormalizeViewDir(...)`
  - bridge-aware best-effort precise hover/highlighting remains fast
  - strict `F12` / references no longer use incomplete precise snapshots as navigation authority
- Ordered work units:
  1. Re-run the canonical localhost trace with hidden overlay/queue-oriented attention.
     - Distinguish root-complete wait from later hidden overlay materialization cost.
     - Record whether any strict request still waits materially after `strict-root-precise-ready`.
  2. Reassess non-current overlay apply/store cost.
     - Confirm whether hidden overlay targets still cause meaningful worker-side parse/store churn after the silent/full split.
  3. Reassess single-runner queue pressure.
     - Confirm whether user-blocking strict requests still wait behind background units even after root completeness is already satisfied.
  4. Keep `node tools/check-ls-worker.mjs`, `node tools/check-intellisense-v2.mjs`, and targeted localhost trace validation in the loop after each latency-oriented change.
- Sequencing note:
  - broader host-context follow-up work remains deferred.
  - bridge include-ancestry and ancestor-prefix visibility are now landed; do not reopen host bridge correctness work unless a fresh repro shows a remaining deep-include visibility gap.
  - only reopen root warm-up policy redesign if new trace evidence shows strict root-complete is again the dominant unresolved cost.

## Deferred Backlog

### 2026-03-13 - Split the reference-graph runtime into smaller render/interaction/state-sync modules

- Priority: `P1_SOON`
- What remains:
  - Break `src/scripts/reference-graph/reference-graph.ts` into smaller adjacent modules so one file no longer owns:
    - graph rendering and DOM surface assembly
    - pointer/zoom/pan/drag interaction handling
    - URL/history/search/settings synchronization
    - top-level mount/bootstrap orchestration
  - Reconfirm the intended boundary between:
    - `reference-graph.ts`
    - `reference-graph-core.ts`
    - `reference-graph-force.ts`
    - `url-state.ts`
  - Keep the external `/ide/graph` mount contract stable while reducing the internal change surface.
- Why deferred:
  - The current graph surface is working, and the latest task was repository inspection rather than graph feature work.
  - This is a structural maintainability follow-up with a wide touch surface, so it is safer to pick up alongside the next intentional graph change rather than during unrelated IntelliSense stabilization.
- Objective:
  - Reduce regression radius on graph work and make future rendering, interaction, and route-state changes easier to review in isolation.
- Relevant context:
  - `src/scripts/reference-graph/reference-graph.ts`
  - `src/scripts/reference-graph/reference-graph-core.ts`
  - `src/scripts/reference-graph/reference-graph-force.ts`
  - `src/scripts/reference-graph/url-state.ts`
  - `src/scripts/reference-graph/types.ts`
- Current status:
  - `reference-graph.ts` is still a multi-thousand-line orchestration file and currently contains the main render path, layout mount, event wiring, and page bootstrap together.
  - The surrounding files already suggest natural seams (`core`, `force`, `url-state`), but the runtime surface has not yet been sliced along those seams.
- Open questions:
  - Should the first cut split by lifecycle phase (`mount/render/interaction`) or by ownership boundary (`DOM surface`, `graph state`, `browser route sync`)?
  - Should `reference-graph-core.ts` remain purely data/model-oriented, or absorb some currently UI-adjacent derived-state helpers?
- Most natural next step:
  - Map the current `reference-graph.ts` sections into render, interaction, and state-sync slices first, then move one slice at a time behind the existing mount entrypoint and smoke-check `/ide/graph`.

### 2026-03-13 - Decouple `check-intellisense-v2` from brittle source-layout and literal-string assertions

- Priority: `P2_LATER`
- What remains:
  - Refactor `tools/check-intellisense-v2.mjs` so the highest-value checks are grouped by domain instead of one large file that directly inspects many source files through `includes(...)` and order-sensitive string assertions.
  - Replace the most layout-sensitive checks with narrower helpers, fixture-based assertions, or contract-oriented scans where possible so harmless file moves and helper extraction do not fail the safety net.
  - Keep the script useful as a regression guardrail while making it friendlier to the next structural refactor wave.
- Why deferred:
  - The current script still catches real regressions and remains useful today.
  - This is a guardrail-maintenance follow-up rather than an immediate product/runtime blocker, and part of the concern is already partially tracked under the earlier bootstrap-foundation split backlog item.
- Objective:
  - Make the IntelliSense v2 verification harness support refactors instead of resisting harmless module moves or literal-text cleanup.
- Relevant context:
  - `tools/check-intellisense-v2.mjs`
  - `tools/check-ls-worker.mjs`
  - `tools/check-precise-worker.mjs`
  - `tools/check-model-lifecycle.mjs`
  - `tools/check-hlsl-parser.mjs`
- Current status:
  - `check-intellisense-v2.mjs` is already large and still contains many assertions that are sensitive to concrete file placement, literal snippets, and exact local source order.
  - The recent bridge/highlight mid-tranche refactor already required the checker to read split helper modules, which confirms the current source-layout coupling is still a real maintenance cost.
- Open questions:
  - Should the first cut split the file by domain (`bootstrap`, `worker`, `generation`, `UI`), or first replace only the most brittle `includes/order` assertions while leaving the file shape intact?
  - Which invariants truly need source-structure checks versus behavior-oriented fixture/runtime validation?
- Most natural next step:
  - Extract shared assertion helpers, identify the noisiest layout-sensitive checks, and migrate one domain at a time toward contract/fixture-based verification.

### 2026-03-13 - Resolve recurring duplicate-id warning for IDE help detailed-settings hub pages

- Priority: `P2_LATER`
- What remains:
  - Identify why Astro content sync still warns about duplicate IDs for:
    - `en/intellisense-detailed-settings`
    - `ko/intellisense-detailed-settings`
    - `ja/intellisense-detailed-settings`
    - `zh/intellisense-detailed-settings`
  - Confirm whether the duplicate registration is caused by `ideHelpDocs` collection loading, `help-docs.ts` module globbing, path normalization, or another content-loader interaction.
  - Remove the warning without changing the intended doc IDs or breaking the `/ide/docs?doc=...` deep-link contract.
- Why deferred:
  - The doc split requested by the user is landed and `pnpm build` still succeeds.
  - The warning is noisy but not currently blocking build output or doc navigation.
- Objective:
  - Keep IDE help content loading deterministic and warning-free now that the detailed-settings hub pages act as locale-wide navigation entrypoints into the split docs.
- Relevant context:
  - `src/content.config.ts`
  - `src/scripts/shader-viewer-v2/docs/help-docs.ts`
  - `src/scripts/shader-viewer-v2/docs/content/en/intellisense-detailed-settings.md`
  - `src/scripts/shader-viewer-v2/docs/content/ko/intellisense-detailed-settings.md`
  - `src/scripts/shader-viewer-v2/docs/content/ja/intellisense-detailed-settings.md`
  - `src/scripts/shader-viewer-v2/docs/content/zh/intellisense-detailed-settings.md`
- Current status:
  - After the docs were split into a hub plus four topic pages per locale, `pnpm build` still reports duplicate-ID warnings only for the `intellisense-detailed-settings` hub pages.
  - The newly added child pages do not emit the same warning.
- Open questions:
  - Is Astro seeing the hub files twice through content collection setup, or is the warning tied to internal ID normalization after the delete/re-add history of those files?
  - Why does the warning target only the hub docs and not the newly added sibling pages in the same folders?
- Most natural next step:
  - Inspect `ideHelpDocs` collection inputs and any secondary markdown-module discovery path, then reproduce with a minimal content-sync check focused on the four hub files.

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

Completed history was intentionally trimmed from `TODOS.md`. Refer to `CHANGELOG_AGENT.md` for landed work details.

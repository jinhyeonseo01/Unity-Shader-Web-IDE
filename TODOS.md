# TODOS

## Current TODOs

### 2026-03-13 - Close the hidden overlay / queue-pressure reassessment on the canonical repro

- Canonical localhost validation is now complete across 3 cold reload runs on `LitForwardPass.hlsl / GetWorldSpaceNormalizeViewDir(...)`.
- Result:
  - initial strict definition still blocked correctly at `root-precise` until same-session sticky augment convergence
  - later strict references reached `requiredSourceComplete = true` with `rootReadyElapsedMs = 323.7ms - 347.3ms`
  - no `strict-overlay-target-materialized` event fired after root readiness, and `overlayElapsedMs` stayed `0.4ms - 0.6ms`
  - queue pressure did appear on the same-session strict references path (`queueLengthAtEnqueue = 56`), but later strict preprocess `waitMs` stayed `42.6ms - 60.9ms`, with only 1/3 runs crossing `50ms`
  - no queue wait was observed after `strict-root-precise-ready`
- Current objective:
  - keep this latency branch closed on the canonical repro
  - only reopen overlay redesign or fairness patch work if a fresh repro shows post-root-ready overlay or queue cost that meets the material threshold
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts`
  - `src/scripts/shader-viewer-v2/worker/document-store-controller.ts`
  - `src/scripts/shader-viewer-v2/runtime-trace.ts`
  - `tools/reports/runtime-trace-current.txt`
- Current status:
  - `svv2Trace=1` now preserves full internal detail in the in-page runtime trace buffer, so queue/apply metrics can be queried directly without console-key truncation
  - the canonical report is updated and records the branch conclusion as `neither-material`
  - no fairness patch landed because the current evidence does not justify it
  - cold-entry strict navigation UX is now handled separately: the first real active-file open schedules one background `strict-complete` warm-up, and same-action strict navigation now has a bounded delayed replay path if root readiness is still `not-ready`
- Sequencing note:
  - broader host-context follow-up work remains deferred.
  - bridge include-ancestry and ancestor-prefix visibility are now landed; do not reopen host bridge correctness work unless a fresh repro shows a remaining deep-include visibility gap.
  - root convergence through sticky augment remains the dominant cost on this canonical path, but it is outside this closed overlay/queue tranche.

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

## Completed

### 2026-03-13 - Landed the bootstrap foundation split + checker hardening tranche

- `runtime-state.ts` is now a stable facade over `runtime-state-types.ts`, `runtime-state-factories.ts`, and `runtime-state-include-literals.ts`.
- `settings.ts` is now a stable facade over `settings-editor.ts`, `settings-highlight.ts`, and `settings-analysis-bridge.ts`.
- `routing.ts` is now a stable facade over `routing-locale.ts` and `routing-help-docs.ts`.
- `tools/check-intellisense-v2.mjs` is now a thin entrypoint over the new `tools/check-intellisense-v2/**` helper modules, and the foundation checks for `runtime-state/settings/routing` are now contract-oriented instead of layout-sensitive.
- Validation:
  - `node tools/check-intellisense-v2.mjs`
  - `node tools/check-ls-worker.mjs`
  - `node tools/check-hlsl-parser.mjs`
  - `pnpm build`

Completed history was intentionally trimmed from `TODOS.md`. Refer to `CHANGELOG_AGENT.md` for earlier landed work details.

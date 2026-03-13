# TODOS

## Current TODOs

- No current TODOs.
- Promote the next item from `Deferred Backlog` only when a new tranche is intentionally chosen and its scope is evidence-ready.

## Deferred Backlog

### 2026-03-14 - Expose detailed visible-convergence stages through the popup task stack

- Priority: `P2_LATER`
- What remains:
  - Expose the current visible-file convergence stages as explicit popup-stage detail instead of only showing a coarse preprocess-analysis busy card.
  - Cover at least the currently user-meaningful stages:
    - `precise-root-ready`
    - `strict-root-ready`
    - `visible-presentation-commit`
    - `semantic tokens`
    - `inactive ranges`
    - `semantic-ready`
  - Keep the popup updated often enough that long-running precise analysis feels alive, but without repainting on every internal micro-step.
- Why deferred:
  - The task-pool popup model is already landed and now correctly shows stacked background work, so this is an observability/polish tranche rather than a correctness blocker.
  - The semantic-token hot path is still under active measurement, so the detailed stage UX should be added on top of stable stage boundaries instead of during the same optimization cut.
- Objective:
  - Let the user see which precise/highlighting stage is currently running on the visible file, especially on ACES-class files where convergence can take a long time.
  - Keep popup ownership aligned with the existing preset-backed task-pool design instead of reintroducing one-off owner popups.
- Relevant context:
  - `src/scripts/shader-viewer-v2/viewer/loading-status.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-controller.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/semantic-token-resolver.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Current status:
  - The popup surface is already preset-backed and task-pooled.
  - Highlight-analysis popup detail can already reflect worker-side coarse stage ids such as source scan, persisted cache read/verify/reuse, composite compute, and persisted writeback.
  - Semantic-token internals now emit trace-only phase checkpoints (`scan`, `cheap classification`, `expensive classification`, `finalize`), but those phases are not yet surfaced in the user-visible popup detail.
- Open questions:
  - Should all listed stages appear as one evolving detail line on the current visible-file card, or should some of them split into subcards only when they become long-running?
  - Which stages deserve their own stable user-facing labels versus being grouped under broader labels such as `정밀 전처리 분석`, `의미론 하이라이팅`, and `화면 반영`?
  - What throttle cadence is high enough to feel alive without causing popup flicker or excessive DOM churn?
- Most natural next step:
  - Add a visible-file convergence stage mapper on top of the existing task-pool popup presets.
  - Feed it from the current precise-root / strict-root / inactive-range / semantic-token / commit checkpoints.
  - Keep updates throttled and collapse very fast stages so the popup stays readable on normal files while still exposing long-running ACES-class convergence in detail.

### 2026-03-14 - Reassess ACES-class hot paths after installed-project-snapshot diagnostics alignment

- Priority: `P2_LATER`
- What remains:
  - Re-measure ACES after the installed-project-snapshot / diagnostics-snapshot-id slice and decide whether the next tranche should keep narrowing invalidation scope or move to later root-ready stages.
  - Continue the shared semantic-pipeline redesign only where diagnostics or remaining interactive requests still depend on broader runtime/config state than their actual semantic inputs require.
- Why deferred:
  - The first optimization tranche already improved the measured ACES `semantic-ready` window from about `51.7s` to about `30.9s`, and the second tranche further improved it to about `29.6s`.
  - The third tranche landed safely but produced only a non-material ACES result: the latest cold-open measurement is about `30.4s`, which is effectively flat relative to the prior `29.6s` baseline.
  - The fourth tranche removed the duplicated current-visible semantic-token request lane by making the presentation controller the single owner of both fast-visible and commit-visible semantic requests.
  - The next redesign slice already landed:
    - project hydration now installs `projectSemanticSnapshotId`
    - current visible semantic requests use `SemanticEnvironmentSignature` instead of `projectConfigEpoch`
    - fast-visible semantic requests are suppressed while semantic worker config is in flight and before the first installed project snapshot exists
    - worker `configureProject` now receives that installed `projectSnapshotId`
    - worker diagnostics cache freshness now keys off the installed project snapshot id instead of a coarse worker-local diagnostics revision
  - That slice should remove both obviously doomed pre-hydration final-grade semantic work and broad diagnostics churn from hydration-start/configure noise, but the new baseline still needs a fresh ACES runtime measurement before choosing the next optimization target.
- Objective:
  - Keep semantic highlighting accurate and semantically aligned with hover/F12/diagnostics while deciding whether any later semantic-token hot-path tranche is still worth the extra complexity.
- Relevant context:
  - `src/scripts/shader-viewer-v2/worker/resolver/semantic-token-resolver.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/classification-session.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/scanner.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/request-context.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/interactive-query-session.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Current status:
  - Request-local classification-session caching is landed.
  - Cheap-first / unresolved-only expensive classification is landed.
  - Semantic-token phase trace checkpoints are landed behind `svv2Trace=1`.
  - Shared identifier-query facts reuse is landed across the semantic-token expensive phase.
  - Ordinary non-member `line + name` helper reuse is landed for visible identifier candidates and binding resolution.
  - Current visible-file semantic-token ownership is now unified behind `preprocess-presentation-controller.ts`, and the old `visible-semantic-tokens:${fileId}` request lane is removed.
  - Installed project snapshot ids and semantic-environment signatures are now available to current visible semantic requests, prepared visible semantic packages, and interactive session staleness checks.
  - Worker diagnostics cache freshness now follows installed project snapshots through `configureProject(projectSnapshotId)` and no longer uses a separate `diagnosticsProjectRevision`.
  - Current visible semantic requests now upgrade `fast-visible -> commit-visible` in place when the semantic environment is unchanged, and old-file visible work may continue as background continuation after a file switch instead of forcing the new file to wait.
  - `projectConfigEpoch` is still present as a broad bootstrap/config revision counter, but it is no longer the primary current-visible semantic invalidation contract.
- Open questions:
  - After installed-project-snapshot gating, how much ACES time still remains in root-ready versus stable semantic preparation?
  - Is worker diagnostics snapshot-id alignment already precise enough, or do diagnostics still need a full semantic-environment signature model end-to-end?
  - Which interactive requests still need to move from broad runtime/config revision checks onto semantic-environment signatures beyond the current progressive session/executor slice?
- Most natural next step:
  - Re-measure ACES on the new installed-project-snapshot / diagnostics-snapshot-id model.
  - If churn is still material, keep moving the redesign into remaining interactive invalidation paths before returning to another semantic-token micro-optimization tranche.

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
- `tools/checks/check-intellisense-v2.mjs`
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

## Completed

### 2026-03-14 - Explicitly documented and refactored the visible semantic request flow while fixing the stuck popup

- Root cause:
  - a current-file semantic request could stay stored after it had already settled
  - file switch / `F12` detachment then demoted that already-finished request into background continuation
  - the popup card reappeared, but there was no real in-flight work left to dismiss it
- Landed fix:
  - visible semantic request state now uses explicit request identity + descriptor + lifecycle (`pending` / `settled`)
  - `preprocess-presentation-state.ts` now owns the lifecycle transitions for create / mismatch / upgrade / settle / background demote / background reuse / identity rebind
  - only still-pending requests may move into background continuation
  - settled requests are cleared on detach instead of being revived as popup-only background work
  - `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md` now documents the canonical visible semantic request lifecycle and detach asymmetry
- Regression coverage:
  - added `tools/check-fixtures/check-visible-semantic-request-state.fixture.ts`
  - wired `tools/checks/check-visible-semantic-request-state.mjs` into `pnpm check:intellisense-v2`

### 2026-03-14 - Hardened member-access completion ordering and added a member marker

- Locked member-access completion as a member-only contract instead of a best-effort heuristic.
- Fixed the empty-prefix `value.` case by allowing `resolveMemberCandidates(...)` to return all resolved members when the typed member name is blank.
- Kept typed-prefix member filtering (`value.a`) on the same query-engine winner path instead of merging back into generic completion pools.
- Added lightweight member marker metadata through `ViewerV2CompletionItem.labelDetails.description = "member"` and surfaced it in Monaco suggestions while keeping `Field` kind.
- Added LS worker fixtures for:
  - `value.` -> `a,b,c`
  - `value.a` -> `a`
  - nested member access
  - unresolved member chain -> empty result
- Updated the runtime spec and source checks so member-access completion stays member-only, empty-prefix-safe, and visibly marked.

### 2026-03-14 - Landed ACES semantic-token request-local optimization tranche

- Added request-local semantic-token classification-session caching for:
  - routed query context
  - lexical word info
  - primary targets
  - visible identifier candidates
  - binding lookups
  - call-resolution lookups
- Reordered semantic-token passes to cheap-first / unresolved-only expensive classification.
- Scanner tokens now carry minimal routing hints used only to narrow later expensive passes.
- Added internal semantic-token phase trace checkpoints for:
  - `semantic-scan-ready`
  - `semantic-cheap-classification-ready`
  - `semantic-expensive-classification-ready`
  - `semantic-finalize-ready`
- Outcome:
  - ACES cold-open `visible-presentation-semantic-ready` improved from about `51.7s` to about `30.9s`
  - semantic-token hot path is improved but not fully solved; a second tranche stays deferred until fresh evidence justifies it

### 2026-03-14 - Landed ACES semantic-token shared-facts optimization tranche

- Added shared identifier-query facts reuse inside the semantic-token expensive path:
  - `interactive-query-session.ts` now exposes internal `resolveIdentifierQueryFacts(...)`
  - those facts bundle routed context, resolved word, include-target state, member-chain state, identifier candidates, call resolution, and primary target behind one shared semantic-core helper
- `classification-session.ts` now caches expensive semantic-token lookups by reusable facts-oriented keys instead of only raw token identity:
  - primary target
  - identifier candidates
  - call resolution
  - binding lookup
  - callable-definition checks
- `semantic-token-resolver.ts` now explicitly splits the expensive stage into:
  - reusable facts collection
  - expensive type-position classification
  - expensive binding/call fallback
- Added trace-only internal checkpoints for:
  - `semantic-expensive-facts-ready`
  - `semantic-expensive-type-ready`
  - `semantic-expensive-binding-ready`
- Validation:
  - `node tools/checks/check-intellisense-v2.mjs`
  - `node tools/checks/check-hlsl-parser.mjs`
  - `node tools/checks/check-ls-worker.mjs`
  - `pnpm build`
  - `pnpm exec astro check`
- Outcome:
  - ACES cold-open `visible-presentation-semantic-ready` improved from about `30.9s` to about `29.6s`
  - correctness and parity stayed intact, but the gain is smaller than the first tranche, so any third tranche should be justified by fresh phase-level evidence instead of being treated as automatic follow-up

### 2026-03-14 - Landed ACES semantic-token ordinary line/name helper tranche

- Added narrower shared-core helper reuse for ordinary non-member identifiers:
  - `interactive-query-session.ts` now exposes internal `resolveVisibleIdentifierCandidatesAtLine(...)` and `resolveBindingAtLine(...)` helpers keyed by `line + name`
  - `classification-session.ts` now uses those helpers for ordinary callable/binding classification before falling back to heavier identifier-query-facts work
  - `semantic-token-resolver.ts` now primes full identifier-query facts only for the subset that still needs member-access or call/type-grade expensive facts
- Kept all semantic correctness contracts intact:
  - no new winner rules
  - no strict-orchestration reuse
  - no lexical downgrade or stale replay
- Validation:
  - `node tools/checks/check-intellisense-v2.mjs`
  - `node tools/checks/check-hlsl-parser.mjs`
  - `node tools/checks/check-ls-worker.mjs`
  - `pnpm build`
  - `pnpm exec astro check`
- Outcome:
  - fresh ACES cold-open `visible-presentation-semantic-ready` measured about `30.4s`
  - correctness/parity remained intact, but the gain was non-material relative to the previous `29.6s` baseline, so any later tranche should target a deeper evidenced hot path instead of repeating consumer-local cache cuts

### 2026-03-13 - Restored the `pnpm exec astro check` baseline in runtime + fixture slices

- Recovered runtime/product TypeScript drift across:
  - `src/scripts/reference-graph/**`
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer-v2/highlight-macro-controls.ts`
  - `src/scripts/shader-viewer-v2/shared/analysis-bridge-host-context.ts`
  - `src/scripts/shader-viewer-v2/ui/layout-markup.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-*.ts`
- Recovered synthetic fixture/check harness drift across:
  - `tools/check-fixtures/check-ls-worker.fixture.ts`
  - `tools/check-fixtures/check-model-lifecycle.fixture.ts`
  - `tools/check-fixtures/check-precise-worker.fixture.ts`
  - `tools/check-fixtures/check-project-symbol-hydration.fixture.ts`
  - `tools/check-fixtures/check-symbol-index-loader.fixture.ts`
- Outcome:
  - `pnpm exec astro check` now returns `0 errors`, `0 warnings`, and hints only
  - `pnpm build` remains green
  - `node tools/checks/check-intellisense-v2.mjs`
  - `node tools/checks/check-project-symbol-hydration.mjs`
  - `node tools/checks/check-ls-worker.mjs`
  - `node tools/checks/check-hlsl-parser.mjs`
    all passed on the recovered baseline

### 2026-03-13 - Split the reference-graph runtime into facade + helper ownership modules

- `src/scripts/reference-graph/reference-graph.ts` is now a thin bootstrap facade.
- Runtime/UI ownership is now split across:
  - `reference-graph-runtime-types.ts`
  - `reference-graph-layout.ts`
  - `reference-graph-controls.ts`
  - `reference-graph-scene.ts`
  - `reference-graph-render.ts`
  - `reference-graph-interactions.ts`
- Second-cut ownership now keeps:
  - controls/history/search/status/root-selection in `reference-graph-controls.ts`
  - SVG node/edge scene assembly plus node-level wiring in `reference-graph-scene.ts`
  - geometry/motion/view transforms and drag runtime in `reference-graph-render.ts`
- Public `/ide/graph` route behavior and existing `rg-*` URL params stayed unchanged.
- Validation:
  - `pnpm check:ide-layout`
  - `pnpm check:refgraph-layout`
  - `pnpm check:refgraph-primary`
  - `pnpm build`

### 2026-03-13 - Closed the duplicate-id warning cleanup item as current non-repro

- The earlier `/ide/docs` detailed-settings duplicate-id warning did not reproduce on the current baseline.
- Re-checked against:
  - `pnpm build`
  - `pnpm exec astro check`
- Outcome:
  - no duplicate-id warning was observed
  - no speculative content-loader/content-id fix was added
  - reopen only if a fresh repro appears on a later baseline

### 2026-03-13 - Grouped TypeScript-backed check fixtures under `tools/check-fixtures`

- Public `pnpm check:*` runner entrypoints stayed unchanged.
- Large synthetic runtime fixtures now live under `tools/check-fixtures/**` instead of the `tools/` root.
- Repeated temp-tsconfig compile/emit/import logic is now shared through `tools/_lib/run-ts-fixture-check.mjs`.
- Validation:
  - `pnpm check:intellisense-v2`
  - `node tools/checks/check-project-symbol-hydration.mjs`
  - `pnpm build`

### 2026-03-13 - Closed the hidden overlay / queue-pressure reassessment on the canonical repro

- Canonical localhost validation is complete across 3 cold reload runs on `LitForwardPass.hlsl / GetWorldSpaceNormalizeViewDir(...)`.
- Outcome:
  - `strict-overlay-target-materialized` stayed absent after root readiness
  - `overlayElapsedMs` stayed `0.4ms - 0.6ms`
  - later strict preprocess queue wait stayed below the agreed material threshold on the canonical path
  - branch conclusion remains `neither-material`
- Keep this branch closed unless a fresh repro shows post-root-ready materiality.

### 2026-03-13 - Runtime trace UI toggle and cache-disable switches are landed

- `상세설정 > 일반 > Debug` now owns:
  - `Runtime Trace`
  - `Disable Symbol Cache`
  - `Disable Highlight Cache`
- Trace is now live-toggleable across the main thread, LS worker, and precise-analysis worker.
- Both cache-disable toggles now act as read/write bypasses without deleting stored cache contents.

### 2026-03-13 - Landed the bootstrap foundation split + checker hardening tranche

- `runtime-state.ts` is now a stable facade over `runtime-state-types.ts`, `runtime-state-factories.ts`, and `runtime-state-include-literals.ts`.
- `settings.ts` is now a stable facade over `settings-editor.ts`, `settings-highlight.ts`, and `settings-analysis-bridge.ts`.
- `routing.ts` is now a stable facade over `routing-locale.ts` and `routing-help-docs.ts`.
- `tools/checks/check-intellisense-v2.mjs` is now a thin entrypoint over the new `tools/check-intellisense-v2/**` helper modules, and the foundation checks for `runtime-state/settings/routing` are now contract-oriented instead of layout-sensitive.
- Validation:
  - `node tools/checks/check-intellisense-v2.mjs`
  - `node tools/checks/check-ls-worker.mjs`
  - `node tools/checks/check-hlsl-parser.mjs`
  - `pnpm build`

Completed history was intentionally trimmed from `TODOS.md`. Refer to `CHANGELOG_AGENT.md` for earlier landed work details.

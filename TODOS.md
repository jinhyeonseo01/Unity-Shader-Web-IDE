# TODOS

## Current TODOs

- No current TODOs.
- Promote the next item from `Deferred Backlog` only when a new tranche is intentionally chosen and its scope is evidence-ready.

## Deferred Backlog

### 2026-03-14 - Harden member-access completion ordering and member badges

- Priority: `P2_LATER`
- What remains:
  - Make member-access completion behavior explicit and test-backed for struct-like values.
  - For cases such as:
    - `struct Data { float a; float b; float c; }`
    - `Data value;`
    - `value.`
    member completions (`a`, `b`, `c`) should stay at the very top even when the active prefix is still empty right after typing `.`.
  - Add a visible member indicator/badge so struct members are distinguishable from ordinary variables/functions/types in the completion list.
- Why deferred:
  - The current completion path already has a dedicated `MemberAccess` branch and member-specific candidate resolution, so this is not a missing engine foundation.
  - What is still missing is a canonical UI/ordering contract that locks the behavior and presentation explicitly, especially around empty-prefix `.` completion and visual member identity.
- Objective:
  - Keep completion behavior consistent with the query engine’s member-resolution truth while making member completions feel obviously prioritized and identifiable in the UI.
- Relevant context:
  - `src/scripts/shader-viewer-v2/worker/resolver/completion-resolver.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/interactive-query-session.ts`
  - `src/scripts/shader-viewer-v2/worker/router/context-router.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/progressive-interaction-controller.ts`
  - `src/scripts/shader-viewer-v2/types.ts`
  - `tools/check-fixtures/check-ls-worker.fixture.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - `completion-resolver.ts` already detects `MemberAccess` context and routes to `collectMemberCandidates(...)` instead of the generic value/type pools.
  - Member candidates already use completion kind `field`, priority `6`, and `documentation: "domain=member"`.
  - Monaco currently receives only the existing kind/detail/sortText surface; there is no dedicated member badge/label contract yet.
- Open questions:
  - Should member identity be surfaced through:
    - a stronger `detail` prefix such as `member · Data`
    - Monaco `labelDetails`
    - an additional documentation/meta badge
    - or a combination of these?
  - Should empty-prefix `value.` completion return only resolved members, or resolved members first plus a bounded fallback set when member chain resolution is incomplete?
  - Do we want distinct treatment for:
    - struct fields
    - cbuffer fields
    - swizzle-like pseudo members
    - bridge-visible members on overlay-resolved types?
- Most natural next step:
  - Lock a canonical member-completion contract in spec/fixtures:
    - empty-prefix `.` member completion
    - member-first sorting
    - visible member badge/marker
  - Then implement the UI surface in Monaco mapping without changing the underlying query-engine winner rules.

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

### 2026-03-14 - Consider semantic-token hot-path tranche 2 for ACES-class files if traces still justify it

- Priority: `P2_LATER`
- What remains:
  - Reassess whether ACES-class files still spend too much time in semantic-token expensive classification after the request-local classification-session tranche.
  - If justified, narrow the remaining hot path inside the semantic-token consumer without changing shared semantic truth or strict interactive semantics.
- Why deferred:
  - The first optimization tranche already improved the measured ACES `semantic-ready` window from about `51.7s` to about `30.9s`, so the immediate pathological duplicate-work path is no longer untouched.
  - The remaining work needs fresh phase-level evidence before changing deeper query-engine consumer hot paths.
- Objective:
  - Keep semantic highlighting accurate and semantically aligned with hover/F12/diagnostics while deciding whether a second hot-path tranche is worth the extra complexity.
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
- Open questions:
  - Is the remaining ACES latency dominated by expensive semantic-token classification or by deeper shared query-engine consumer paths?
  - Can any later optimization keep hover/F12/diagnostics winner parity fully intact?
- Most natural next step:
  - Re-run phase-level ACES traces after adjacent runtime changes.
  - Promote a second tranche only if expensive semantic-token classification remains a clearly dominant hot path.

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

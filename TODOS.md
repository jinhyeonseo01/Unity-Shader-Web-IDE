# TODOS

## Current TODOs

- No current TODOs.
- Promote the next item from `Deferred Backlog` only when a new tranche is intentionally chosen and its scope is evidence-ready.

## Deferred Backlog

### 2026-03-13 - Restore the `pnpm exec astro check` baseline after accumulated TS drift

- Priority: `P1_SOON`
- What remains:
  - Bring `pnpm exec astro check` back to a useful green or near-green baseline so structural/runtime tranches can rely on Astro typecheck as a real validation step again.
  - Separate current failures into:
    - real runtime source errors
    - fixture/test harness typing drift
    - low-value warnings/hints that can be ignored or suppressed intentionally
  - Fix the failures in coherent slices instead of treating the current 100+ diagnostics as one monolithic cleanup.
- Why deferred:
  - This reference-graph + backlog hygiene tranche verified the new graph split, but `astro check` still reports broad pre-existing TS debt outside the graph files.
  - The command is no longer useful as a pass/fail gate until that broader debt is cleaned up intentionally.
- Objective:
  - Re-establish `pnpm exec astro check` as a trustworthy validation contract for future runtime/spec work.
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-*.ts`
  - `src/scripts/shader-viewer-v2/highlight-macro-controls.ts`
  - `src/scripts/shader-viewer-v2/shared/analysis-bridge-host-context.ts`
  - `tools/check-fixtures/*.fixture.ts`
  - `tools/check-intellisense-v2/**`
- Current status:
  - `pnpm build` passes.
  - `pnpm exec astro check` now confirms the detailed-settings duplicate-id warning is non-repro, but still fails with many unrelated TS diagnostics across runtime modules and test fixtures.
  - The new `reference-graph` split no longer contributes Astro typecheck errors; the remaining output is repo-wide debt, not this tranche's regression.
- Open questions:
  - Which failures should be fixed in product/runtime code first, and which belong to test-fixture typing cleanup?
  - Is it worth introducing a smaller `pnpm check:ts-runtime` style contract before tackling the full Astro/type baseline?
- Most natural next step:
  - Capture the current `astro check` output into grouped buckets, then pick the smallest high-signal slice as the next dedicated cleanup tranche.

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

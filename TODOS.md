# TODOS

## Current TODOs

### 2026-03-12 - Add bounded iterative exact-missing rounds on the LitForwardPass repro

- Browser repro is now fixed to `http://localhost:4321/ide/?svv2Trace=1&file=%3CURP%3E%2FShaders%2FLitForwardPass.hlsl&line=84&col=24` against `GetWorldSpaceNormalizeViewDir(...)`.
- Current objective:
  - keep fast hover/definition reads fast while reducing root precise-ready time on include-heavy files
  - keep the new actual-demand completeness contract as the mainline instead of letting fallback retake the hot path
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
  - project symbol hydration failure hardening is now landed:
    - hydration orchestration moved behind `src/scripts/shader-viewer-v2/bootstrap/project-symbol-hydration-controller.ts`
    - load failure and `configureProjectState` failure are now traced separately
    - post-success refresh failure keeps the last successful symbol snapshot/index state instead of clearing immediately
    - generated `viewer-v2` publish now uses a stable live root with build-specific subtrees and manifest-last commit, and generator `buildVersion` is run-unique instead of minute precision
  - forced hover on `GetWorldSpaceNormalizeViewDir` returned fast worker data in about `2.2ms`, so the base hover resolver/query-engine path is not the dominant bottleneck for this case
  - runtime `EditorOption.hover.delay` is still `300ms`, so plain mouse-hover already carries a UI-side delay before LS timing is even relevant
  - tranche 1 is landed:
    - progressive and other non-strict interactive reads can now switch to the precise route as soon as the root file is `precise-ready`, without waiting for overlay readiness
    - active include targets are now derived from the root precise snapshot `includeDirectives` and cached by `fileId + analysisKey` for overlay gating
    - overlay-ready is marked immediately when that active include subset is empty
  - tranche 2 is landed:
    - strict `F12` / `references` now stage through `root precise -> precise no-overlay definition seed -> query-shaped overlay subset`
    - strict overlay coverage is incremental per target file instead of one file-wide ready bit
    - overlay priming is queued per target file, so strict requests can reuse already materialized files and cut ahead between remaining overlay units
  - correctness hardening follow-up is landed:
    - hover, definition, and references now consume one worker-level primary target selection path instead of mixing hover-local winner logic with indirect identifier seeding
    - callable overload winner, include-target selection, and type/directive primary symbol choice are now unified before feature-specific formatting or reference collection
  - interactive runtime flow refactor is landed:
    - `preprocess-analysis-controller.ts` and `monaco-registration-controller.ts` are now composition facades
    - hot-path logic is now split across `interactive-accuracy-router.ts`, `preprocess-overlay-state.ts`, `preprocess-task-queue.ts`, `precise-snapshot-sync.ts`, `interactive-request-executor.ts`, and `strict-navigation-controller.ts`
    - `worker/semantic/query-engine.ts` is now a stable facade over `worker/semantic/interactive-query-session.ts`
    - `tools/check-intellisense-v2.mjs` now guards those boundaries so further latency work should happen inside the extracted modules rather than by growing the facade files again
  - newly landed:
    - unopened reachable includes are now primed into the precise worker as raw source-cache entries instead of being parse-opened there during root warm-up
    - root precise warm-up now stages through per-target source-cache prime units before root snapshot compute, so later strict work can raise those target units independently
    - composite precise preprocess now reports actual-demand metadata (`requiredSourceComplete`, `requiredSourceMissingCount`, `requiredSourceFileIds`, `missingRequiredSourceFileIds`) separately from the raw-closure reachable-source fingerprint
    - root precise warm-up stage A now uses `direct targets + sticky augment targets`, and same-cycle fallback now primes only exact `missingRequiredSourceFileIds`
    - later same-key warm-ups now remember `augmentTargetFileIds` instead of falling back to a sticky file-wide `full-closure` mode
    - hidden overlay target apply now distinguishes `silent` vs `full` side effects, so non-current/non-visible targets no longer force immediate diagnostics churn
    - `Find References` now collects current/open/overlay live refs before falling back to persisted refs for unopened project files
  - benchmarked on the canonical repro after the actual-demand tranche:
    - 3 reload-based runs all started with `plannerMode = direct-plus-augment`, `plannerModeReason = default`, `directTargetCount = 2`, `stickyAugmentTargetCount = 0`, and `rawClosureTargetCount = 65`
    - same-cycle fallback narrowed correctly to `additionalTargetCount = 6`, matching the first exact-missing set instead of widening back to raw closure remainder
    - even after the second compute, all 3 runs still ended with `requiredSourceComplete = false` and `missingRequiredTargetCount = 14`
    - derived `rootPreciseReadyElapsedMs` improved to about `211ms`, `260ms`, and `381ms`
    - precise hover on the precise-ready path stayed about `1.9ms` to `2.3ms`
    - strict `F12` staging stayed about `2.2ms` to `5.9ms`, with final `definition-resolved` around `3.6ms` to `8.4ms`
    - strict references staging stayed about `55.0ms` to `81.7ms`, with final `references-resolved` around `176.3ms` to `201.4ms` for `46` refs
    - strict `F12` / references requested `1` overlay target on this repro after seeding, but root warm-up still dominates the end-to-end latency
    - current-page highlighting remained correct: `InputData` recolored and `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR` stayed highlighted on the same page
  - remaining bottleneck:
    - the next main target is bounded iterative exact-missing rounds, because actual-demand narrowing is working but a second compute still leaves unresolved required targets on every measured run
    - the preprocess task runner is still single-threaded at the running-task level, but hidden overlay/queue fairness is no longer the first branch to take until iterative exact-missing convergence is remeasured
    - reload-based validation cannot prove sticky augment reuse because planner memory is page-local and resets on full reload
- Chosen direction:
  - keep correctness by treating the next latency tranche as a bounded iterative exact-missing warm-up problem, not a query-engine or strict-overlay problem
  - keep speed by preserving the current `silent` hidden-overlay behavior and only revisiting hidden materialization if it still dominates after iterative convergence is remeasured
  - keep the canonical repro on `localhost:4321` and keep the branch-B conclusion explicit: exact-missing fallback is narrowed correctly, but actual-demand completeness still does not converge in one fallback round
- Ordered work units:
  1. Add bounded iterative exact-missing rounds on include-heavy files while keeping the current actual-demand planner contract.
     - Keep `GetWorldSpaceNormalizeViewDir(...)` as the runtime repro.
     - Keep stage A as `direct + augment`.
     - Keep fallback exact-missing only, but allow up to `2` to `3` same-key recompute rounds before giving up.
  2. Re-run canonical localhost trace plus worker/source regressions after iterative exact-missing rounds land.
     - Confirm whether `requiredSourceComplete` can converge on the canonical repro.
     - Confirm whether same-session warm-ups finally show `stickyAugmentTargetCount > 0`.
  3. Reassess hidden overlay parse/store cost and the remaining single-runner queue pressure only after that iterative root-warm-up step.
     - Keep include-derived branch truth and strict navigation correctness unchanged.
  4. Keep `node tools/check-ls-worker.mjs`, `node tools/check-intellisense-v2.mjs`, and targeted localhost trace validation in the loop after each warm-up change.
- Sequencing note:
  - broader host-context overlay work and any deeper hidden-overlay cost reduction remain valid follow-up work, but the next execution point stays on measurable hover/F12 latency rather than another correctness-sharing refactor.

## Deferred Backlog

### 2026-03-12 - Extend analysis overlay beyond reachable include + live define priming

- Priority: `P2_LATER`
- What remains:
  - Extend the landed `AnalysisContextOverlay` hook beyond `extraReachableFileIds` / `extraMacros` so standalone `.hlsl` and host/pass bridge scenarios can reuse the same path.
  - Keep the next scope narrow:
    - reuse the current worker-side overlay/request-context contract
    - add future-facing `hostContext` semantics only when a real host/pass source is ready
    - avoid another parallel routing/fallback system
- Why deferred:
  - The current overlay contract itself is being narrowed from raw transitive closure to staged active/query-shaped readiness, so broader host/pass extension should wait until that base contract settles.
  - Reachable include overlay priming is already landed for the current live define set, so the remaining work is broader context modeling, not the immediate latency blocker.
  - This is no longer the next correctness step while project-symbol hydration reliability and root precise warm-up latency are both still open.
- Objective:
  - Keep future accuracy gains inside the existing overlay/request-context layer instead of widening LS protocol payloads or adding another persisted schema contract too early.
  - Reuse the same overlay abstraction for future host shader/pass context rather than rebuilding interactive routing again.
- Relevant context:
  - `src/scripts/shader-viewer-v2/worker/semantic/request-context.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/symbol-visibility.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts`
  - `src/scripts/shader-viewer-v2/types.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - interactive requests now carry route metadata and optional overlay inputs
  - reachable include files can already be precisely primed into the worker under the current live define set
  - the next overlay tranche is expected to narrow target selection to active/query-shaped subsets before this broader extension proceeds
  - future overlay slots (`hostContext`) are intentionally present but still unused
- Open questions:
  - What concrete `hostContext` payload is strong enough to represent a `.shader` host + pass/program scope without leaking Monaco/UI concerns into the worker?
  - Can the current overlay reuse the same precise snapshot + request-context memoization path for host/pass bridging, or does that require a second cache tier?
  - How should host-context overlay rules interact with the new fallback metadata policy?
- Most natural next step:
  - Prototype one host-context extension on top of the existing overlay contract and verify that request-context assembly can consume it without changing the current LS envelope shape.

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

### 2026-03-11 - Add a host-shader context bridge preset for standalone `.hlsl` definition/navigation in the highlight popover

- Priority: `P2_LATER`
- What remains:
  - Design a new highlight-settings capability that lets the IDE treat an opened standalone `.hlsl` file as if it is being compiled from a selected top-level `.shader` host context.
  - Model this as a host-context bridge/preset, not as a raw text include hack:
    - select a `.shader` host file
    - optionally select or infer a specific `HLSLPROGRAM ... ENDHLSL` block / pass scope inside that host
    - make definition/hover/reference visibility include the sibling includes and declarations that are in scope from that host block
  - Support a manual supplement path similar in spirit to custom macro defines:
    - manually add extra `.hlsl` bridge includes when a host `.shader` alone is not enough
    - keep this clearly secondary to the host-shader preset so the main path stays understandable
  - Make the bridge protocol strong enough to carry pass-program compilation context, not just sibling include visibility:
    - includes reachable from the selected host `HLSLPROGRAM`
    - `#pragma multi_compile`, `shader_feature`, and related variant-defining directives from that host program block
    - any future pass-local context metadata needed to reconstruct the same IntelliSense truth that the parent `.shader` would provide
  - Scope the first behavior split explicitly by mode:
    - fast mode: bridge should first affect interactive reads only (`F12`, hover, references, completion/signature help if useful)
    - precise mode: once the bridge exists, the same host/pass context should also feed diagnostics, semantic tokens, and inactive-branch dimming so the precise pipeline stays internally consistent
  - Expose the eventual UX under a new tab in the highlight popover rather than overloading the current macro/preprocess rows.
  - Keep the feature explicitly contextual:
    - copy should read closer to “treat this file as originating from this `.shader` host/pass”
    - avoid implying that the selected `.shader` becomes a global project-wide include source
- Why deferred:
  - This is a meaningful correctness/UX enhancement for standalone pass/helper `.hlsl` files such as `LitForwardPass.hlsl`, but it depends on broader popover information architecture work first.
  - The user already wants the highlight popover to gain tabbed organization; this bridge UX should land after that foundation instead of forcing another one-off row into the current single-panel layout.
  - The immediate bug investigation already identified the core limitation: definition visibility currently follows only the current file's own include closure, not the containing ShaderLab host/pass context.
- Objective:
  - Fix the class of navigation failures where a pass/helper `.hlsl` file references functions or declarations made visible by a sibling include in the parent `.shader` `HLSLPROGRAM` block.
  - Let users recover realistic host compilation context for standalone file study/debugging without opening the entire `.shader` every time.
  - Reuse the existing mental model of “extra analysis context” from macro presets, while keeping host-context semantics more explicit than macros.
  - Preserve structural clarity by making bridge context a first-class analysis input instead of another ad-hoc special case layered onto file-local include reachability.
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui.ts`
  - `src/scripts/shader-viewer-v2/highlight-macro-controls.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/request-context.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/intellisense-context.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/symbol-visibility.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/request-context.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/precise-analysis-worker.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - The current definition engine only sees the current file plus its own transitive include closure.
  - That is insufficient for URP-style pass snippets such as `<URP>/Shaders/LitForwardPass.hlsl`, where the real compile context comes from a parent `.shader` that includes both `LitInput.hlsl` and `LitForwardPass.hlsl` in the same `HLSLPROGRAM`.
  - The immediate `.shader` precise-mode regression was fixed, but standalone `.hlsl` host-context visibility is still a structural limitation rather than a one-off bug.
  - A separate popup-tab backlog item was not found in the current canonical `TODOS.md`, so this item is recorded with an explicit dependency on that future popover-tab rework instead of assuming the UI foundation already exists.
  - The current runtime also does not have one canonical “analysis context overlay” concept that can be shared cleanly by:
    - fast interactive reads
    - precise preprocess/diagnostics truth
    - semantic token generation
    - inactive-branch dimming
  - That means this feature may justify a small structural refactor around request-context assembly instead of only patching more conditions into the existing include-target checks.
- Open questions:
  - Should the bridge be represented internally as:
    - a selected host `.shader` + pass/program identity
    - a resolved “context file set” overlay
    - or a small synthetic host request context assembled on demand for the worker?
  - Should the implementation create a dedicated `analysis context bridge` object that both workers consume, rather than teaching each resolver/preprocess path to reinterpret host `.shader` metadata independently?
  - How should fast-mode interactive-only behavior and precise-mode full-pipeline behavior share code without creating two subtly different bridge semantics?
  - How should pass disambiguation work when one `.shader` contains multiple `HLSLPROGRAM` blocks that each include different helper files?
  - How should `#pragma multi_compile` / `shader_feature` be translated into the existing define/macro model:
    - eager union of possible defines
    - selected preset variant
    - or a dedicated host-program variant descriptor that the precise pipeline can interpret more accurately?
  - Should manual extra `.hlsl` additions be literal files only, or can they also be stored as named presets alongside macro presets?
  - What is the canonical persistence key and scope:
    - per file
    - per workspace/session
    - or per project package/version?
  - Does this feature require a broader cleanup of how standalone snippet files are modeled versus top-level ShaderLab hosts in the manifest/index layer?
- Most natural next step:
  - First land the deferred highlight-popover tabbed UI work.
  - Then prototype the bridge at a shared request-context / analysis-context layer rather than only in Monaco provider code:
    - build a synthetic host/pass context for one selected `.hlsl`
    - prove that `resolveIdentifierCandidates()` can see sibling host includes such as `LitInput.hlsl` and nested includes such as `ParallaxMapping.hlsl`
    - prove that host-program `multi_compile` metadata can be surfaced into the define/preprocess truth path
    - keep the first cut limited to fast interactive reads
    - only after that, widen the same bridge object into precise diagnostics/semantic-token/inactive-branch flows and finalize the popover UX/persistence model

### 2026-03-12 - Reconcile the future-facing overlay hook with the real `.shader` host bridge once the first bridge tranche lands

- Priority: `P2_LATER`
- What remains:
  - After the first `.shader` host/pass bridge tranche lands, audit whether the currently seeded future-facing overlay hook is actually the right attachment point for the real bridge payload.
  - Verify that one canonical bridge object can flow through:
    - main-thread interactive routing
    - `interactiveAccuracy.analysisOverlay`
    - worker request-context assembly
    - precise preprocess snapshot computation/apply
    - later precise-mode diagnostics / semantic tokens / inactive-branch consumers
  - If the current hook shape is not strong enough, refactor it before the bridge semantics spread into multiple codepaths.
  - Collapse any temporary split between “overlay hook for today” and “bridge structure for later” into one contract.
- Why deferred:
  - The current `AnalysisContextOverlay` future slot was intentionally added ahead of the real host/pass bridge payload.
  - Until the first bridge tranche exists, any deeper refactor would be speculative and risk baking in the wrong abstraction boundary.
- Objective:
  - Make sure the eventual `.shader` bridge reuses the existing overlay/request-context path when that is structurally sound.
  - If real bridge requirements expose a mismatch, tighten the contract early so the runtime does not end up with separate partial bridge paths for fast interactive reads versus precise-mode truth.
- Relevant context:
  - `src/scripts/shader-viewer-v2/types.ts`
  - `src/scripts/shader-viewer-v2/ls/protocol.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/monaco-registration-controller.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker-router.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/request-context.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Current status:
  - interactive route metadata plus overlay propagation are already landed for reachable-include precision work
  - `AnalysisContextOverlay` already keeps future-facing slots such as `hostContext?`, but that slot is still intentionally unused
  - the standalone `.hlsl` host-shader bridge itself is still a deferred feature
- Open questions:
  - Does the eventual host/pass bridge fit cleanly into the current `analysisOverlay` payload, or should bridge context become a stronger first-class object above the current overlay helper?
  - Can both workers consume one bridge contract without introducing a second cache or snapshot invalidation model?
  - Which parts of the bridge belong in request-local overlay input versus persisted or session-scoped runtime state?
  - Should the bridge refactor happen immediately after the first fast interactive prototype, or only once the precise-mode widening begins?
- Most natural next step:
  - After the first host-shader bridge prototype works for one standalone `.hlsl` interactive scenario, trace that flow through both the fast interactive path and the precise snapshot path.
  - If the current hook remains coherent, document that explicitly and keep it.
  - If not, do a focused refactor before widening the bridge into diagnostics, semantic tokens, or inactive-branch dimming.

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

## Completed

### 2026-03-12 - Restore project-symbol first-load hydration on localhost

- Fixed the served-tree mismatch that was producing `심볼 로드 실패 · 인텔리센스 제한됨` on first load.
- Landed work:
  - `project-symbol-hydration-controller.ts` now records load/configure phase separately and retains runtime-local `failureKind`
  - loader now classifies `servedTreeMismatch` when manifest-advertised index paths partially succeed and partially `404`
  - generator publish now uses a stable live root with build-specific subtrees plus manifest-last commit
  - domain index chunk paths now point at the same `viewer-v2/builds/<encoded-buildVersion>/domains/*.json` subtree as the manifest instead of the retired flat root
- Validation:
  - localhost `http://127.0.0.1:4327/ide/` no longer shows the first-load symbol-failure banner after regenerate + reload
  - manifest and advertised domain index paths return `200`
  - remaining localhost console noise is the known `/api/site-counter` `404`, not hydration failure

Completed entries were intentionally cleared from `TODOS.md` by user request on 2026-03-12. Historical completion detail remains in `CHANGELOG_AGENT.md`.

### 2026-03-12 - Completed overload winner sharing across interactive, parser/runtime, and generator call resolution

- Landed the shared callable-ranking tranche without changing LS protocol, generated schema shape, or the `signatureHash` / `resolvedOverloadKey` contract.
- Completed work:
  - added `src/scripts/shader-viewer-v2/shared/callable-ranking-core.js` as the shared source of truth for signature param parsing, numeric compatibility scoring, same-arity rank tuples, and same-line text-only call evidence helpers
  - updated `src/scripts/shader-viewer-v2/worker/semantic/overload-resolver.ts` to keep document-aware enclosing-call extraction and richer expression typing while delegating final overload ordering to the shared callable-ranking core
  - updated `src/scripts/shader-viewer-v2/worker/hlsl-parser-usage.ts` and `src/scripts/shader-viewer-v2/worker/hlsl-parser.ts` so runtime parser call refs use the same shared winner contract for recoverable same-line callsites
  - updated `tools/generate-shader-viewer-index-v2.mjs` so persisted fallback call refs use the same shared winner contract instead of the old bespoke project-callable sort
  - expanded `tools/check-hlsl-parser.fixture.ts` with user-type mismatch, numeric-promotion, and scalar-to-vector broadcast regressions that also assert `resolvedOverloadKey === chosenSymbol.signatureHash`
  - updated `tools/check-intellisense-v2.mjs` and the temp TypeScript fixture harnesses so shared JS helpers are source-checked and copied into fixture output during local synthetic validation
  - regenerated checked-in `book/public/generated/urp-17.3.0/viewer-v2/**`
- Validation:
  - `node tools/check-hlsl-parser.mjs`
  - `node tools/check-ls-worker.mjs`
  - `node tools/check-intellisense-v2.mjs`
  - `pnpm gen:shader-viewer-index-v2`
  - `pnpm check:shader-viewer-index-v2`
  - `pnpm -s build`
- Outcome notes:
  - same-line parser/runtime and generator call refs now choose the same overload winner contract as the interactive worker
  - constructor/cast-like non-callable syntax still does not emit call refs
  - callable refs keep `resolvedOverloadKey === signatureHash` across runtime and persisted outputs

### 2026-03-12 - Completed interactive runtime flow refactor

- Landed the behavior-preserving runtime ownership split for preprocess orchestration, Monaco interaction flow, and worker query-session assembly.
- Completed work:
  - split preprocess orchestration behind:
    - `src/scripts/shader-viewer-v2/bootstrap/interactive-accuracy-router.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/preprocess-overlay-state.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts`
    - thin `src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts`
  - split Monaco interaction flow behind:
    - `src/scripts/shader-viewer-v2/bootstrap/interactive-request-executor.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/strict-navigation-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/progressive-interaction-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/monaco-provider-registry.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/monaco-editor-actions.ts`
    - thin `src/scripts/shader-viewer-v2/bootstrap/monaco-registration-controller.ts`
  - split worker query-session ownership so `src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts` stays a stable facade over `src/scripts/shader-viewer-v2/worker/semantic/interactive-query-session.ts`
  - updated `tools/check-intellisense-v2.mjs` to guard the new boundaries instead of expecting the old monolithic controller/query-engine bodies
  - refreshed canonical runtime specs and continuity files so later latency work can continue from the extracted modules rather than re-growing the facades
- Validation:
  - `node tools/check-intellisense-v2.mjs`
  - `node tools/check-ls-worker.mjs`
  - `node tools/check-hlsl-parser.mjs`
  - `pnpm -s build`
- Outcome notes:
  - Monaco-facing behavior, LS envelope shape, generated schema, progressive fast/precise UI contract, and strict navigation contract remained unchanged
  - the next latency tranche should target root precise warm-up and hidden overlay churn inside the extracted preprocess/Monaco modules

### 2026-03-12 - Completed interactive accuracy routing + fallback metadata refresh

- Landed the precise-first interactive routing tranche without changing generated `viewer-v2/**` schema.
- Completed work:
  - added shared interactive route/result metadata plus LS envelopes for hover/completions/signature help/definitions/references
  - added `ensureInteractiveAccuracyReady(...)` and kept `ensureNavigationReady(...)` as the definition/reference wrapper
  - implemented precise overlay priming for reachable include files with `AnalysisContextOverlay { extraReachableFileIds, extraMacros }`
  - updated Monaco fallback UI injection and locale strings for hover/completion/signature help
  - updated worker request-context/query-engine plumbing so overlay symbols can participate in interactive resolution ahead of project index symbols
  - expanded worker/source-check coverage and updated canonical/runtime help docs for the new policy
- Validation:
  - `node tools/check-ls-worker.mjs`
  - `node tools/check-intellisense-v2.mjs`
  - `pnpm check:intellisense-v2`
- Outcome notes:
  - fast route because enhanced accuracy mode is off is now intentional metadata, not fallback
  - fallback copy is injected only on the main thread
  - future host/pass bridge work should extend the landed overlay contract instead of adding another route family

### 2026-03-12 - Completed progressive fast+precise interactive UI replay tranche

- Landed fast-first progressive hover/completion/signature help on the main thread without changing worker protocol or generated schema.
- Completed work:
  - added `beginProgressiveInteractiveAccuracy(...)` so hover/completion/signature help can return immediate fast-or-precise decisions plus optional background precise upgrade promises
  - added main-thread progressive session tracking and attached status overlay helpers
  - rewired Monaco hover/completion/signature providers to replay late precise results through retriggered interactions and stale-session validation
  - kept completion upgrades as `precise-first + fast-only extras`
  - retired inline fallback note/badge/documentation injection for those three features in favor of the attached status overlay
  - refreshed canonical specs, source checks, and `/ide/docs` IntelliSense help docs for the new progressive contract
- Validation:
  - `node tools/check-intellisense-v2.mjs`
  - `pnpm check:intellisense-v2`
  - `pnpm build`
- Outcome notes:
  - worker envelopes and `analysisRoute/isFallback/fallbackReason` metadata stayed unchanged
  - definition/references remain on their existing one-shot contract
  - exact stock-Monaco popup chrome patching remains unnecessary unless a later UX tranche explicitly demands it

### 2026-03-12 - Completed interactive overload-ranking accuracy hardening

- Landed the worker-local, schema-neutral overload hardening tranche for completed-call and cursor-inside interactive resolution.
- Completed work:
  - replaced line-local callsite extraction with document-aware enclosing-call recovery for interactive overload resolution
  - changed same-arity overload ranking to compare `argCountPenalty -> strongMismatchCount -> unknownEvidenceCount -> numericConversionCost -> scopeDistance -> locality -> lineDistance -> symbolId`
  - updated nested function-call return inference to use the same strong-mismatch/unknown-evidence policy instead of flat numeric distance only
  - expanded `tools/check-ls-worker.fixture.ts` with reduced `LightingPhysicallyBased(...)` single-line and multiline regressions covering hover, definition, references, and signature help ordering
- Validation:
  - `node tools/check-ls-worker.mjs`
  - `node tools/check-intellisense-v2.mjs`
  - `node tools/check-hlsl-parser.mjs`
- Outcome notes:
  - same-arity user-defined/object evidence now beats locality for the guarded regression
  - signature help keeps `activeParameter` from the left-of-cursor comma count while still ranking from the full enclosing argument list when a matching `)` exists

### 2026-03-12 - Completed compatibility-preserving symbol-identity invariant hardening

- Landed the schema-4.0 identity hardening tranche without changing public field names, public optionality, or schema version.
- Completed work:
  - runtime parser macro symbols now emit `signatureHash` at creation time
  - fallback generator macro symbols now emit `signatureHash` before call refs are serialized
  - runtime parser and fallback generator now skip `call` refs when the resolved target is non-callable, removing the previous constructor/cast-like variable-call anomaly instead of inventing a new persisted constructor model
  - `tools/check-intellisense-v2.mjs` now verifies `symbolKey` coverage across `macro/include/type/value`, aggregates `symbolById` across all domains, and enforces callable-call invariants against `signatureHash`
  - `tools/verify-shader-viewer-index-v2.mjs` now checks binding/file cross-links and denies runtime-only synthetic namespaces in persisted `viewer-v2/**` ID-bearing fields
  - `tools/check-hlsl-parser.fixture.ts` now covers macro-call overload mirroring and constructor-like non-callable call suppression
  - regenerated checked-in `book/public/generated/urp-17.3.0/viewer-v2/**`
- Validation:
  - `pnpm gen:shader-viewer-index-v2`
  - `pnpm check:shader-viewer-index-v2`
  - `pnpm check:intellisense-v2`
- Outcome notes:
  - macro call refs now persist `resolvedOverloadKey === signatureHash`
  - persisted call refs no longer resolve to non-callable symbols
  - synthetic runtime namespace denylist now passes cleanly on checked-in generated outputs

### 2026-03-12 - Completed interactive call-site overload resolution unification

- Fixed the completed-call overload regression by moving callee-token call probing into the shared query-engine path instead of keeping hover-only special handling.
- Completed work:
  - updated `src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts` so identifier resolution can recover the callee-adjacent `(` from the exclusive identifier end column and reuse the full call-close probe for overload-aware candidate ranking
  - updated `src/scripts/shader-viewer-v2/worker/resolver/hover-resolver.ts` to consume the same query-engine helper instead of a private probe path
  - expanded `tools/check-ls-worker.fixture.ts` so the synthetic `GetMainLight(inputData, shadowMask, aoFactor)` case now asserts matching-overload behavior across hover, definition, and references instead of hover only
- Validation:
  - `node tools/check-ls-worker.mjs`
  - `node tools/check-intellisense-v2.mjs`
- Outcome notes:
  - completed call-site hover, definition, and references now select the same overload-aware identifier candidate path instead of diverging at the callee token

### 2026-03-12 - Completed heuristic typed overload ranking for interactive resolution

- Added worker-local type matching and implicit numeric-cast heuristics without changing LS protocol or generated schema.
- Completed work:
  - added `src/scripts/shader-viewer-v2/worker/semantic/implicit-cast-heuristics.ts` for numeric-family conversion cost, binary-promotion, and ternary-promotion heuristics
  - extended `src/scripts/shader-viewer-v2/worker/semantic/expression-type.ts` so expression typing can resolve lightweight constructor calls, binary arithmetic/comparison, ternary expressions, swizzles/member fields, and include-reachable function return types for overload ranking
  - updated `query-engine.ts`, `overload-resolver.ts`, and diagnostics call checking to use the shared `typeDistance(...)` path
  - tightened query-engine signature parsing so qualifier-bearing parameter declarations such as `in half value` and `const float3 value` rank through the shared signature parser instead of ad-hoc token splitting
  - expanded `tools/check-ls-worker.fixture.ts` with implicit-promotion assertions and typed-overload definition coverage
- Validation:
  - `node tools/check-ls-worker.mjs`
  - `node tools/check-intellisense-v2.mjs`
  - `node tools/check-hlsl-parser.mjs`
- Outcome notes:
  - completed call-site navigation is now arg-count-aware and best-effort type-aware
  - current type matching remains intentionally heuristic and does not yet rematerialize unopened reachable project symbols under the live define set

### 2026-03-12 - Completed the schema-4.0 symbol-identity spec-first pass

- Added the canonical identifier protocol to `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`.
- Added generation-side identifier invariants to `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`.
- Recorded the schema-4.0 identity decision in `DECISIONS.md` and moved the next execution point to compatibility-preserving invariant hardening.
- Revalidated with `pnpm check:intellisense-v2`.

# TODOS

## Current TODOs

### 2026-03-12 - Reassess the next low-risk cleanup tranche after identity hardening

- The schema-4.0 identity hardening tranche is now landed, so the next executable work should move away from symbol-identity contract edits unless new evidence appears.
- Current objective:
  - keep post-hardening schema-4.0 identity follow-ups deferred unless they justify a wider compatibility-aware tranche
  - choose the next low-risk cleanup target from the existing UI/data-heavy candidates
- Immediate candidate files:
  - `src/scripts/shader-viewer-v2/i18n.ts`
  - `src/scripts/shader-viewer-v2/ui/layout.ts`
- Selection rule:
  - prefer the next work unit that reduces a real hotspot or review burden without reopening public schema/runtime contracts that were just stabilized
- Relevant context:
  - `CURRENT_PLAN.md`
  - `CHANGELOG_AGENT.md`
  - `DECISIONS.md`
  - `src/scripts/shader-viewer-v2/i18n.ts`
  - `src/scripts/shader-viewer-v2/ui/layout.ts`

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

### 2026-03-11 - Add a host-shader context bridge preset for standalone `.hlsl` definition/navigation in the highlight popover

- Priority: `P3_NICE`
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

## Completed

Completed entries were intentionally cleared from `TODOS.md` by user request on 2026-03-12. Historical completion detail remains in `CHANGELOG_AGENT.md`.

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

### 2026-03-12 - Completed the schema-4.0 symbol-identity spec-first pass

- Added the canonical identifier protocol to `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`.
- Added generation-side identifier invariants to `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`.
- Recorded the schema-4.0 identity decision in `DECISIONS.md` and moved the next execution point to compatibility-preserving invariant hardening.
- Revalidated with `pnpm check:intellisense-v2`.

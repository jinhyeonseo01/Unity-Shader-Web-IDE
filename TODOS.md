# TODOS

## Pending

### 2026-03-11 - Reconcile duplicated worker-local document/progress scaffolding between interactive and precise workers

- Priority: `P2_LATER`
- What remains:
  - Revisit the duplicated worker-local helpers that now exist on both sides of the two-worker split:
    - highlight-analysis progress reporter creation/publication/tracking
    - include-graph resolution + source normalization
    - version-gated document upsert/materialization helpers
  - Decide whether the right follow-up is:
    - one narrow shared helper module for the duplicated control-plane pieces only
    - or keeping two separate implementations but explicitly shrinking/normalizing them so later edits cannot drift silently
  - Keep diagnostics scheduling, Monaco-facing routing, and precise-only snapshot compute out of any shared abstraction unless a later tranche proves that sharing them is clearly better.
- Why deferred:
  - The `ls-worker.ts` modularization tranche was intentionally behavior-neutral and explicitly kept `precise-analysis-worker.ts` on its smaller duplicated path instead of widening scope into a cross-worker abstraction.
  - Validation passed, so this is not a correctness blocker now.
  - But the split left a real drift surface: the same helper family now exists in both `document-store-controller.ts` and `precise-analysis-worker.ts`, which will raise review cost the next time document lifecycle or progress semantics change.
- Objective:
  - Prevent the interactive worker and precise worker from slowly diverging on source normalization, version-ignore rules, and highlight-analysis progress semantics.
  - Keep the two-worker contract understandable without re-merging the workers or introducing a heavy shared controller prematurely.
- Relevant context:
  - `src/scripts/shader-viewer-v2/worker/document-store-controller.ts`
  - `src/scripts/shader-viewer-v2/worker/precise-analysis-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker-router.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - `document-store-controller.ts` and `precise-analysis-worker.ts` both own near-identical `createHighlightAnalysisProgressReporter`, `publishHighlightAnalysisProgress`, `trackHighlightAnalysisVisit`, `flushHighlightAnalysisProgress`, `toPreciseProgressReporter`, `resolveIncludeGraph`, and version-gated document upsert helpers.
  - The current duplication is small enough to tolerate for one tranche, but it is now explicit debt rather than an incidental overlap inside one file.
  - `DECISIONS.md` already records that this duplication was accepted temporarily during the `ls-worker` split.
- Open questions:
  - Should the next pass extract one shared worker helper, or is “same rules, separate small files” still the better maintenance tradeoff?
  - If shared, what is the narrowest safe boundary that avoids dragging diagnostics/router concerns into the abstraction?
  - Should this follow the parser/preprocess internals pass, or wait until a future change actually touches both worker control planes again?
- Most natural next step:
  - Do not make this the immediate next tranche.
  - Re-evaluate it right after the parser/preprocess internals pass, or sooner only if another change needs to touch both `document-store-controller.ts` and `precise-analysis-worker.ts` in the same cycle.

### 2026-03-11 - Standardize symbol-identity protocol tiers across schema, parser, semantic IR, and query/runtime layers

- Priority: `P2_LATER`
- What remains:
  - Define one explicit identifier/lookup contract for Shader Viewer v2 instead of leaving symbol identity split across partially-overlapping fields and conventions.
  - Keep separate canonical identity domains where they are justified, but document and align them:
    - symbol identity: `symbolId`
    - reference identity: `refId`
    - binding identity: `bindingId`
    - type identity: `typeRefId`
    - scope identity: `scopeId`
    - callable overload identity: decide whether `signatureHash` is the canonical overload key or whether a clearer dedicated `overloadKey` field should replace the current informal coupling
  - Explicitly classify protocol tiers:
    - persisted schema IDs/keys
    - runtime-normalized IDs/keys for opened documents
    - synthetic/ephemeral runtime IDs such as include-target pseudo symbols
  - Resolve the current “soft optional in types, effectively required in practice” ambiguity around `symbolKey`.
    - either make it a documented required derived key everywhere it matters
    - or demote it from runtime/source-check assumptions and stop treating it like a hidden canonical identifier
  - Align parser/generator/runtime naming around callable resolution:
    - `signatureHash`
    - `resolvedOverloadKey`
    - `overloadGroupId`
  - Tighten validators/source-checks so they verify identifier invariants rather than only field presence:
    - symbol/reference/binding/type linkage
    - callable-overload resolution invariants
    - synthetic runtime IDs never leaking into persisted schema unexpectedly
  - Update canonical specs so the protocol is documented in one place before further host-context bridge or deeper request-context work lands.
- Why deferred:
  - The runtime works today, but the investigation showed enough protocol drift that new flow features are harder to reason about than they should be.
  - The same conceptual identity currently shows up through different fields depending on layer:
    - `symbolId` for most runtime matching
    - `symbolKey` as a sometimes-derived lookup/stability key
    - `signatureHash` reused as callable-overload identity
    - `resolvedOverloadKey` on references
    - synthetic IDs such as `sym:include-target:*`
  - Leaving that implicit makes future features like host-shader context bridging, stricter validation, and cross-worker consistency more expensive.
- Objective:
  - Make symbol/reference/binding/type/scope identity rules explicit, uniform, and extensible enough that fast/precise paths, generated data, opened-document parsing, and query/runtime helpers all speak the same protocol family.
  - Reduce future mismatch risk between indexing, highlighting, definition/reference resolution, symbol-index UI, and validation tooling.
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
  - Public schema/runtime types expose multiple identity-like fields without one explicit canonical identifier section in the spec.
  - `parse-document.ts` normalizes `symbolKey` and fills `resolvedOverloadKey` from `signatureHash`, which is a real runtime coupling but not a clearly documented protocol rule.
  - `reference-resolver.ts` currently matches callable references through a mixed contract:
    - `reference.symbolId`
    - `reference.resolvedSymbolId`
    - `reference.resolvedOverloadKey === symbol.signatureHash`
  - semantic IR is mostly `symbolId`-anchored, but also derives local IDs such as `bind:${symbol.symbolId}` and `field:${symbol.symbolId}` without a documented tiering rule.
  - `query-engine.ts` creates synthetic include-target pseudo symbols with their own namespace (`sym:include-target:*` / `include-target:*`).
  - generator/source-check logic currently assumes `symbolKey` is universally available and call refs carry both `resolvedSymbolId` and `resolvedOverloadKey`, but the spec does not state those invariants clearly enough.
  - `symbol-index-model.ts` still carries a fallback stable-id generator, which is another sign that the identifier contract is not yet strong enough end-to-end.
- Open questions:
  - Should `symbolKey` remain part of the long-term contract, or should it become an explicitly secondary derived lookup key only?
  - Is `signatureHash` the right canonical callable-overload identity, or should the runtime introduce a clearer named field and migrate `resolvedOverloadKey` to it?
  - Which synthetic runtime symbols deserve formal namespace rules, and which should stay intentionally ephemeral and excluded from persisted schema?
  - Should the first unification pass stay schema/runtime-compatible and mostly spec/validator-driven, or is one coordinated rename/migration worth the churn?
- Most natural next step:
  - Do a spec-first protocol pass before code churn:
    - add one explicit identifier-protocol section to `INTELLISENSE_V2_SPEC.md`
    - extend `GENERATION_SCRIPTS_SPEC.md` with generation-side identifier invariants
    - decide canonical vs derived vs synthetic ID classes
  - Then align generator/parser/runtime/checks in one coordinated tranche instead of making more ad-hoc field-level fixes.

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

### 2026-03-10 - Refactor parser/preprocess cores into smaller internal modules before the next feature wave

- Priority: `P2_LATER`
- What remains:
  - Split the large analysis-core files into narrower internal units:
    - `src/scripts/shader-viewer-v2/worker/hlsl-parser.ts`
    - `src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts`
  - Candidate submodules:
    - function/signature parsing helpers
    - symbol/outline extraction helpers
    - directive parsing / conditional evaluation
    - define-table fingerprint/cache helpers
    - include-expansion orchestration
- Why deferred:
  - These files are still behaving correctly and already sit behind stable worker APIs, so they are not the safest first refactor target.
  - But they are large enough that future feature requests will otherwise keep pushing more logic into already-dense files.
- Objective:
  - Preserve current behavior while lowering the cost of future parser/preprocess improvements and regressions.
- Relevant context:
  - `src/scripts/shader-viewer-v2/worker/hlsl-parser.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts`
  - `src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts`
  - `tools/check-intellisense-preprocess.mjs`
- Current status:
  - `precise-preprocess-runtime.ts` already proved that extracting stable preprocess subflows is feasible.
  - `hlsl-preprocessor.ts` still owns both evaluator logic and several cache/fingerprint helpers.
  - `hlsl-parser.ts` still mixes utility scanning, function signature parsing, and symbol/outline collection in one file.
- Open questions:
  - Is the next boundary best drawn by syntax concern, or by exported use-case (`outline`, `locals`, `diagnostics support`)?
  - Should parser/preprocess extraction happen before or after worker-router refactors?
- Most natural next step:
  - Start with helper-only extraction that has no API impact, then add focused regression tests around the moved helpers.

### 2026-03-10 - Split data-heavy UI resource files (`i18n.ts`, `layout.ts`, `symbol-index-loader.ts`) before they become second-order bottlenecks

- Priority: `P3_NICE`
- What remains:
  - Review and potentially refactor these files into narrower ownership units:
    - `src/scripts/shader-viewer-v2/i18n.ts`
    - `src/scripts/shader-viewer-v2/ui/layout.ts`
    - `src/scripts/shader-viewer-v2/symbol-index-loader.ts`
  - Candidate directions:
    - locale dictionaries per language plus typed shared keys
    - layout template fragments / element-query helpers separated from one long HTML template
    - symbol loader split into cache layer, chunk transport layer, and aggregation/progress layer
- Why deferred:
  - None of these are the highest current change-risk surface compared with `bootstrap.ts`, but each is large and structurally mixed enough to become slower to review over time.
- Objective:
  - Keep data-heavy or template-heavy files from turning into new monoliths after `bootstrap.ts` is reduced.
- Relevant context:
  - `src/scripts/shader-viewer-v2/i18n.ts`
  - `src/scripts/shader-viewer-v2/ui/layout.ts`
  - `src/scripts/shader-viewer-v2/symbol-index-loader.ts`
  - `src/scripts/shader-viewer-v2/docs/**`
- Current status:
  - `i18n.ts` is approaching 1k lines of flat locale data plus key lookups.
  - `layout.ts` combines icon mounting, the full shell HTML template, and the queried element contract in one file.
  - `symbol-index-loader.ts` combines retry policy, cache policy, concurrency control, progress messaging, and chunk aggregation.
- Open questions:
  - Which of these should move first once the bootstrap tranche is underway?
  - Is typed-key generation worth the complexity for `i18n.ts`, or is per-locale file split enough?
- Most natural next step:
  - Reassess these after the bootstrap controller wave is further along, using actual edit-frequency/pain from the next feature cycle.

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

### 2026-03-11 - Split `ls-worker.ts` into request routing, document lifecycle, and diagnostics scheduling

- Outcome:
  - thinned `src/scripts/shader-viewer-v2/worker/ls-worker.ts` down to worker composition and message wiring only
  - added `src/scripts/shader-viewer-v2/worker/ls-worker-router.ts` for protocol dispatch, cancel bookkeeping, response/error helpers, and snapshot-first interactive request wrapping
  - added `src/scripts/shader-viewer-v2/worker/document-store-controller.ts` for parse/materialization, shared open/update upsert, project/document reparses, refresh, and precise snapshot apply
  - added `src/scripts/shader-viewer-v2/worker/diagnostics-controller.ts` for diagnostics cache state, queued drain behavior, publish notifications, and inactive-range queries
  - updated `tools/check-intellisense-v2.mjs` so interactive worker ownership checks span the new router/controller files instead of assuming one monolith
  - added `tools/check-ls-worker.mjs` plus `tools/check-ls-worker.fixture.ts`, and expanded `package.json` `check:intellisense-v2` so the extracted worker behavior is exercised synthetically
  - aligned `CURRENT_PLAN.md`, `CHANGELOG_AGENT.md`, `DECISIONS.md`, and canonical runtime docs so the next structural tranche now points at parser/preprocess internals
- Validation:
  - `pnpm check:intellisense-v2`
  - `pnpm build`

### 2026-03-11 - Refresh canonical specs and record runtime flow for extracted `bootstrap/**` modules after the modularization wave settles

- Outcome:
  - updated `docs/specs/runtime/INTELLISENSE_V2_SPEC.md` so the post-split `bootstrap/**` runtime now has one canonical structure-and-flow record for:
    - startup sequencing
    - open-first file open
    - live document update fan-out
    - precise navigation readiness
  - added one compact Mermaid flow diagram to that runtime spec instead of creating another standalone bootstrap doc
  - updated `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md` so its main-thread consumer contract points at the highlight/preprocess and editor-document controllers rather than implying one monolithic `bootstrap.ts` consumer
  - updated `docs/specs/PROJECT_STRUCTURE.md` and `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md` so the settled `bootstrap/**` module map and localhost runtime checkpoints can be followed without re-deriving the flow from source
  - aligned `CURRENT_PLAN.md` and `CHANGELOG_AGENT.md` so the next safe backlog unit is now `src/scripts/shader-viewer-v2/worker/ls-worker.ts` modularization
- Validation:
  - `pnpm check:intellisense-v2`
  - `pnpm build`

### 2026-03-11 - Close post-split runtime validation and return wrapped trace default to off

- Outcome:
  - validated the post-split `/ide*` runtime on `http://localhost:4321`, covering:
    - `/ide/?svv2Trace=1` boot with Quick Start
    - open-first `<URP>/Shaders/Lit.shader`
    - precise `F12` into `<URP>/Shaders/LitForwardPass.hlsl`
    - Workspaces localize, Copy Link restore, code export, and workspace ZIP export
    - `/ide/index/`, `/ide/graph/`, `/ide/docs/`, and `/en/ide/`
  - changed `src/scripts/shader-viewer-v2/runtime-trace.ts` back to default-off while preserving the existing `svv2Trace` query override and `shader-viewer-v2.debug.runtimeTrace.v1` persisted override contract
  - fixed `src/scripts/shader-viewer-v2/bootstrap/editor-document-controller.ts` so semantic-token refresh retokenizes the active Monaco model in place instead of bouncing through `setModel(null)`, which had been canceling precise definition navigation
  - fixed `src/scripts/shader-viewer-v2/bootstrap/workbench-pages-session.ts` and `workbench-pages-actions.ts` so workbench/share/localize URLs stay on the current host via `window.location.origin` during local runtime validation
  - fixed `src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-transfer.ts` so workspace export uses `buildWorkspaceZipBytes(...)` and restores ZIP downloads
  - recorded the remaining `pnpm preview` `404 /api/site-counter` behavior as preview-only noise instead of widening this tranche
- Validation:
  - `pnpm check:intellisense-v2`
  - `pnpm build`

### 2026-03-11 - Finish the model-registry hardening after the precise `.shader` navigation fix

- Outcome:
  - promoted model lifecycle/identity into explicit internal controllers:
    - `src/scripts/shader-viewer-v2/bootstrap/document-source-controller.ts`
    - `src/scripts/shader-viewer-v2/bootstrap/model-lifecycle-controller.ts`
  - narrowed `src/scripts/shader-viewer-v2/bootstrap/model-registry.ts` to low-level canonical-model lookup, URI/fileId reconciliation, tracked-model repair, version helpers, and disposal
  - replaced top-level raw `RuntimeState` model maps with `state.modelState = { byFileId, fileIdByUri, versionByFileId }`, and concentrated direct access in `runtime-state.ts`, `model-registry.ts`, and `model-lifecycle-controller.ts`
  - removed payload loading, ambiguous `captureDocumentSnapshot(...)`, and editor model-listener ownership from `editor-document-controller.ts`; it now keeps open/navigation, worker-sync fan-out, diagnostics/token refresh, and outline/status orchestration
  - switched Monaco interactive requests to live Monaco snapshots only and left static payload fallback to unopened/dependent-file sync paths
  - added `tools/check-model-lifecycle.mjs` plus `tools/check-model-lifecycle.fixture.ts` to exercise canonical-model recovery, URI-map repair, disposed-model cleanup, and repaired live snapshot capture
  - expanded `tools/check-intellisense-v2.mjs` and `package.json` `check:intellisense-v2` so the new ownership split and lifecycle regression harness are enforced together
- Validation:
  - `pnpm build`
  - `pnpm check:intellisense-v2`

### 2026-03-11 - Finish the bootstrap startup cleanup + second-pass workbench/workspace controller split wave

- Outcome:
  - `src/scripts/shader-viewer-v2/bootstrap.ts` now hands post-controller startup execution to `src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts`
  - `workbench-pages-controller.ts` is now a thin orchestrator over:
    - `workbench-pages-session.ts`
    - `workbench-pages-surface.ts`
    - `workbench-pages-actions.ts`
  - `workspace-runtime-controller.ts` is now a thin orchestrator over:
    - `workspace-runtime-selection-context.ts`
    - `workspace-runtime-sync.ts`
    - `workspace-runtime-transfer.ts`
    - `workspace-runtime-mutations.ts`
  - `tools/check-intellisense-v2.mjs` now source-checks the startup helper, the thin orchestrator boundaries, and the relocated model-registry/runtime responsibilities
- Validation:
  - `pnpm check:intellisense-v2`

### 2026-03-11 - Restore Node 24.12.0 support for Astro-facing local commands after direct repo revalidation

- Outcome:
  - direct repo validation confirmed Node `24.12.0` can run `generate-shader-viewer-index-v2`, Astro dev boot, and `pnpm build` on this Windows environment
  - `package.json` `engines.node` and `tools/ensure-supported-astro-runtime.mjs` now accept Node `>=22.12.0 <23` or `>=24.12.0 <25`
  - `.nvmrc` and `.node-version` stay pinned to Node `22.12.0` as the default local target, so the repo still guides normal local work toward Node 22 without blocking current Node 24.12.0 users
  - canonical specs, runbook text, decision records, and continuity files now describe Node 22 as the pinned default and Node 24.12.0+ as an additionally supported Astro runtime
- Validation:
  - `node tools/generate-shader-viewer-index-v2.mjs --unity-project-root .`
  - `pnpm build`
  - `pnpm dev -- --host localhost --port 4330`

### 2026-03-11 - Add a multi-shot home gallery and second-pass professional spacing/type polish

- Outcome:
  - the home landing now uses a horizontally scrollable `/ide*` screenshot gallery instead of a single hero preview, with localized slides for Code, Documents, Index, Graph, and Workspaces
  - gallery captions and supporting notes now change with the active slide, and the screenshot crop/aspect was tightened so page content remains readable inside the landing composition
  - type scale, text alignment rhythm, panel padding/gaps, and numbered step badges were retuned so the overall home surface reads more like a finished product page than a rough docs gateway
  - the top-left home control, header nav grouping, and home-only font stack continue to support the cleaner landing hierarchy without reopening the docs-shell layout
- Validation:
  - `npx -y node@22 C:\Users\jin\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs build`
  - `npx -y node@22 C:\Users\jin\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs check:seo-indexability`

### 2026-03-11 - Refine the localized home landing readability and screenshot presentation

- Outcome:
  - localized home hero and nav copy now read cleanly across `ko/en/zh/ja`, with English and Chinese home routes keeping their own hero text instead of falling back to the Korean-first phrasing
  - the home landing now uses a cleaner brand/home button, softer radii, chip-style tags, and a simplified `/ide` screenshot figure with captioned notes instead of faux browser chrome
  - home-only locale-aware typography now improves first-fold readability without reopening the docs-shell or IDE runtime font contracts
  - `tools/check-seo-indexability.mjs` now validates `HomeLayout.astro` as a dedicated home shell instead of expecting docs-sidebar markers on `/`, `/en/`, `/zh/`, and `/ja/`
- Validation:
  - `npx -y node@22 C:\Users\jin\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs build`
  - `npx -y node@22 C:\Users\jin\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs check:seo-indexability`

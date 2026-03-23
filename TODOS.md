# TODOS

## Current TODOs

### 2026-03-14 - Re-anchor the ACES wrap-up baseline on the underlying semantic-token phase total
- Priority: `P1_SOON`
- What remains:
  - Replace the stale ACES comparison that still reads `visible-presentation-semantic-ready` as if it were the full cold-open semantic window.
  - Trace why the single post-install ACES semantic-token request still spends about `33.6s` to `36.7s` reaching `expensive-type-ready` and about `42.9s` to `45.9s` reaching `expensive-classification-ready` across 3 cold new-context runs.
- Why current now:
  - The planned browser-only wrap-up measurement is complete, and it no longer supports the older `29.6s - 30.4s` ACES band as an apples-to-apples visible metric.
  - After fast-visible plus strict upgrade-in-place and installed-project-snapshot gating, `visible-presentation-semantic-ready.semanticElapsedMs` now measures only the later strict visible attach delta (about `3.1s` to `3.2s`), not the full underlying semantic-token request duration.
- Objective:
  - Define one comparable ACES cold-open metric and use it to decide whether the next tranche is coarse semantic-request orchestration work or deeper worker-side semantic-token cost work.
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-controller.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-state.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/semantic-environment.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/semantic-token-resolver.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/classification-session.ts`
  - `src/scripts/shader-viewer-v2/runtime-trace.ts`
- Current status:
  - `pnpm check:intellisense-v2`, `pnpm build`, and unsandboxed `pnpm check` passed on Node `24.12.0`.
  - `3` cold new-context browser runs completed on `http://localhost:4321/ide/?svv2Trace=1&file=%3CCORE%3E%2FShaderLibrary%2FACES.hlsl`.
  - Stable trace ordering stayed:
    - `project-symbol-configure-success`
    - `project-symbol-install-success`
    - `visible-semantic-request-start` (`requestKind: "fast-visible"`)
    - one ACES `ls-worker semantic-token-phase` sequence
    - `visible-presentation-semantic-ready` (`stage: "strict"`)
  - Median measurements are now:
    - `visible-presentation-semantic-ready.semanticElapsedMs` about `3214.4ms`
    - `scan-ready` about `21.1ms`
    - `cheap-classification-ready` about `6094.6ms`
    - `expensive-facts-ready` about `6102.9ms`
    - `expensive-type-ready` about `35018.2ms`
    - `expensive-binding-ready` about `44635.1ms`
    - `expensive-classification-ready` about `44639.4ms`
- Open questions:
  - Which phase or boundary should become the canonical ACES baseline now that visible attach latency and full worker duration have diverged?
  - Why does the single post-install semantic-token-phase sequence still dominate cold-open time even though the visible strict attach delta is low?
- Most natural next step:
  - Lock the comparable ACES baseline around the single post-install `ls-worker semantic-token-phase` sequence.
  - Then inspect coarse semantic-request lifecycle/orchestration before any new consumer-local micro-cache cut.

## Deferred Backlog

### 2026-03-23 - Verify production framing headers for cross-site IDE embeds

- Priority: `P2_LATER`
- What remains:
  - Confirm the deployed site does not send `X-Frame-Options` or `Content-Security-Policy frame-ancestors` rules that would block the new cross-site iframe embed flow.
  - If any environment still blocks framing, align hosting/runtime headers with the public `embed=code` contract instead of relying on local assumptions alone.
- Why deferred:
  - The implementation landed entirely inside the existing IDE/runtime shell and local build/check flows passed, so header policy verification is now an environment rollout task rather than a repo-code blocker.
  - No repo-local CSP or frame-blocking contract was intentionally changed in this tranche.
- Objective:
  - Make sure copied embed snippets work on real external hosts, not only in local or header-neutral environments.
- Relevant context:
  - `src/layouts/IdeLayout.astro`
  - `src/lib/ide-page-config.ts`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - `Copy Embed` now emits readonly iframe HTML for code/workspace surfaces and the code-only embed shell is implemented.
  - Automated repo checks passed, but no production-host framing validation was run in this tranche.
- Open questions:
  - Do all deployed environments already permit same-origin and cross-site iframe rendering for `/ide*`?
  - If not, should framing policy be opened for the full `/ide*` family or narrowed to the `embed=code` surface only?
- Most natural next step:
  - Verify headers on the deployed site and adjust hosting policy only if framing is currently blocked.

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

### 2026-03-23 - Auto-entered the code-only shell for code/edit routes opened inside iframes

- Landed fix:
  - `src/layouts/IdeLayout.astro` now marks iframe-opened `code` / `edit` routes before bootstrap and promotes the root dataset to readonly code embed when no explicit embed query was supplied
  - `src/styles/shader-viewer-v2.css` now treats that iframe fallback the same as explicit `embed=code`, so topbar, feature nav, files/outline, toolbar, tab strip, footer, loading cards, and quick-start chrome stay hidden from first paint
  - explicit `embed=code` requests still win, and `embedMode=editable` remains an explicit `/ide/workspaces`-only override instead of being implied by iframe entry
  - canonical embed specs and the IDE workbench layout source check were aligned to the iframe auto-embed fallback contract
- Validation:
  - `node tools/checks/check-ide-workbench-layout.mjs`

### 2026-03-23 - Added code-surface `Copy Embed` iframe support for `/ide` and `/ide/workspaces`

- Landed fix:
  - the workbench toolbar now renders `Copy Embed` immediately to the right of `Copy Link`, and the button copies a ready-to-paste `<iframe>` snippet instead of a plain URL
  - copied embed URLs now use the public query contract `embed=code&embedMode=readonly`
  - when the Monaco editor has a non-empty selection, copied embeds now also include `startLine` / `endLine` so only that selected line span is rendered inside the iframe
  - generated viewer code embeds preserve current `file/line/col` deep links, while workspace embeds reuse the existing compressed `svws` snapshot plus active virtual file state
  - embed entry is now resolved during SSR and emitted on the root dataset so first load does not flash the full IDE chrome before collapsing to the code-only shell
  - `embed=code` now hides shell chrome and non-code surfaces so only the Monaco code plane remains, and optional embed line ranges now hide lines outside the requested span
  - `embedMode=editable` is supported only on `/ide/workspaces`; generated viewer `/ide/` embeds stay readonly even if the query override is present
  - `Quick Start`, empty workspaces, and `index/graph/docs` now keep `Copy Embed` disabled with localized tooltip/status guidance
  - workspace iframe strings longer than `7000` characters still copy successfully, but now surface a soft `Export ZIP` recommendation
  - runtime specs, localized IDE help docs, and the workbench layout check were aligned to the new embed contract
- Validation:
  - `node tools/checks/check-ide-workbench-layout.mjs`
  - `pnpm check:intellisense-v2`
  - `pnpm exec astro check`
  - `pnpm build`

### 2026-03-21 - Fixed annotated declaration completion/hover parity between standalone `.hlsl` and embedded ShaderLab HLSL

- Landed fix:
  - `hlsl-parser-declarations.ts` now parses struct/cbuffer field declarators even when they carry trailing annotations such as `: SV_POSITION`, `: TEXCOORD4`, or `: packoffset(c0)`, so those fields stay in the symbol graph instead of being dropped
  - interactive completion now surfaces annotation helpers in the right declaration slots and keeps annotated fields visible to member/value completion
  - hover/F12 primary-target selection now prefers the exact declaration symbol under the cursor, including declarations that originate from same-file ShaderLab `HLSLINCLUDE`
  - LS worker regression fixtures now lock both standalone `.hlsl` and embedded `.shader` repros
- Validation:
  - `node tools/checks/check-ls-worker.mjs`
  - `node tools/checks/check-hlsl-parser.mjs`
  - `node tools/checks/check-intellisense-preprocess.mjs`
  - `pnpm exec astro check`

### 2026-03-21 - Tightened red-squiggle undefined-symbol accuracy for declarations and semantic annotations

- Landed fix:
  - `undefined-pass.ts` now supplements parser-owned declaration positions with line-local syntax hints for `struct`, `cbuffer`, function, parameter, local-variable, and field declarators before issuing `SEMANTIC_UNDEFINED_SYMBOL`
  - semantic-style colon annotations such as `: TEXCOORD4` and `: SV_Target` are now excluded through an explicit annotation-position guard instead of relying only on the older token-neighbor heuristic
  - regression coverage now locks that declaration names and semantic annotations stay quiet while true unknown identifiers still report undefined-symbol diagnostics
- Validation:
  - `node tools/checks/check-intellisense-preprocess.mjs`
  - `node tools/checks/check-hlsl-parser.mjs`
  - `pnpm exec astro check`
  - `pnpm build`

### 2026-03-20 - Kept pass/program auto by default without locking explicit selections

- Landed fix:
  - `highlight-preprocess-ui-analyzer.ts` now keeps the pass/program selector enabled whenever a host has candidate embedded blocks and always presents `자동 추론`, `모두 포함으로 취급`, and explicit block choices instead of collapsing the control to a single locked option after auto resolution
  - analyzer help text and canonical runtime/spec records were aligned to the same auto-by-default-but-editable behavior
- Validation:
  - `pnpm check:intellisense-v2`
  - `pnpm build`

### 2026-03-20 - Defaulted inactive semantic dimming off on fresh sessions

- Landed fix:
  - `DEFAULT_INACTIVE_SEMANTIC_DIMMING` now defaults to `false`
  - current-state/spec/changelog records now agree that `비활성 전처리 및 동작 흐리게 표시` starts disabled while inactive branch-range dimming stays independently persisted
- Validation:
  - `pnpm check:intellisense-v2`
  - `pnpm build`

### 2026-03-20 - Fixed first-entry semantic popup settling and workspace generated-file reopen drift

- Landed fix:
  - `preprocess-presentation-controller.ts` and `preprocess-presentation-state.ts` now clear the settled current visible semantic request immediately after the final visible commit installs, so first entry / reload no longer leaves a completed semantic-highlighting popup attached to stale visible-owner state
  - `workbench-pages-session.ts` now treats `edit` as a virtual-workspace-only restore surface:
    - generated viewer files are no longer restorable tabs on `/ide/workspaces`
    - non-virtual `?file=` query state is removed from the workspaces URL
    - empty workspaces now stay intentionally file-less, while `code` still falls back to `Quick Start`
  - runtime specs now document both the post-commit visible-semantic clear rule and the virtual-only `edit` restore/query contract
- Validation:
  - `node tools/checks/check-visible-semantic-request-state.mjs`
  - `node tools/checks/check-workbench-recent-history.mjs`
  - `pnpm check:intellisense-v2`
  - `pnpm exec astro check`
  - `pnpm build`

### 2026-03-20 - Added Unity 6.3+ URP workspace shader templates for UI, fullscreen blit, and particles

- Landed fix:
  - `src/scripts/shader-viewer-v2/workspace/file-templates.ts` now splits `.shader` starters into:
    - `URP Forward Starter`
    - `uGUI Image / Canvas UI`
    - `URP Fullscreen Blit / PostFX`
    - `URP Particles Unlit`
  - the UI starter follows the real CanvasRenderer/UI shader contract for Unity 6 + URP instead of a generic `UniversalForward` material pattern:
    - `Stencil`
    - `ZTest [unity_GUIZTestMode]`
    - `UNITY_UI_CLIP_RECT`
    - `UNITY_UI_ALPHACLIP`
    - premultiplied-alpha color output
  - the fullscreen starter now follows the Unity 6 full-screen pass/blit contract around `_BlitTexture`, `_BlitScaleBias`, and full-screen triangle helpers, and the particles starter now follows the URP `17.3.0` `ParticlesUnlit` pass/include shape
  - localized template text, `/ide/docs` workspace help, and canonical runtime specs now describe the Unity `6000.3` / URP `17.3.0` starter set and explicitly note that `UniversalGBuffer`, `MotionVectors` / `XRMotionVectors`, and `Universal2D` remain opt-in follow-up passes for the generic forward starter
- Validation:
  - `node tools/checks/check-workspace-file-templates.mjs`
  - `pnpm exec astro check`
  - `pnpm build`

### 2026-03-19 - Strengthened `/ide` server HTML for search without adding a new file-route family

- Landed fix:
  - `src/layouts/IdeLayout.astro` now gives the hidden IDE SEO shell a stronger localized summary, explicit feature list section, representative URP/Core shader file IDs, and separate support/workbench link groups
  - the hidden SEO shell now stays crawler-visible while being removed from assistive-tech reading order via `aria-hidden="true"`, and hidden shell links are no longer keyboard-focusable
  - `tools/checks/check-seo-indexability.mjs` now asserts those IDE SEO shell section markers and representative file text so the contract stays locked in local verification
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md` now records that representative file IDs must appear in the server HTML shell, not only inside `<noscript>`
- Validation:
  - `pnpm exec astro check`
  - `pnpm build`
  - `node tools/checks/check-seo-indexability.mjs`

### 2026-03-14 - Completed the post-installed-project-snapshot ACES wrap-up evidence pass

- Validation baseline:
  - `pnpm check:intellisense-v2`
  - `pnpm build`
  - unsandboxed `pnpm check`
  - Node `24.12.0`
- Browser pass:
  - ran `3` cold new-context measurements on `http://localhost:4321/ide/?svv2Trace=1&file=%3CCORE%3E%2FShaderLibrary%2FACES.hlsl`
  - the only observed runtime noise remained the known preview-only `404 /api/site-counter`
- Result:
  - `visible-presentation-semantic-ready.semanticElapsedMs` now sits around `3.1s - 3.2s`
  - the same runs still show one post-install ACES `ls-worker semantic-token-phase` sequence reaching:
    - `cheap-classification-ready` about `6.1s`
    - `expensive-type-ready` about `33.6s - 36.7s`
    - `expensive-classification-ready` about `42.9s - 45.9s`
- Outcome:
  - the older `29.6s - 30.4s` ACES visible-ready band is no longer apples-to-apples after fast-visible plus strict upgrade-in-place
  - the next follow-up was promoted into `Current TODOs` as a measurement/orchestration tranche instead of reopening the already closed docs-warning, queue-fairness, symbol-identity, or precise-worker branches

### 2026-03-14 - Fixed the reopened `workspace-files` duplicate-id warning by making IDE help-doc loading locale-scoped

- Root cause:
  - IDE help-doc collection/module loading still relied on broad recursive markdown globs, so the localized `workspace-files.md` docs could re-enter Astro content sync as duplicate localized ids on the fresh 2026-03-14 repro.
- Landed fix:
  - `src/content.config.ts` now loads `ideHelpDocs` through explicit locale patterns:
    - `ko/*.md`
    - `en/*.md`
    - `zh/*.md`
    - `ja/*.md`
  - `src/scripts/shader-viewer-v2/docs/help-docs.ts` now uses the same locale-scoped markdown module globs instead of `./content/**/*.md`
  - the help catalog builder now fails fast when the same `locale/docId` is seen twice instead of silently overwriting one document
- Regression coverage:
  - `tools/check-intellisense-v2/checks-runtime-contracts.mjs` now locks the explicit locale globs and duplicate localized id guard
  - `pnpm exec astro check` now returns `0 errors / 0 warnings / 0 hints` without the duplicated `workspace-files` warnings

### 2026-03-14 - Exposed visible current-file convergence stages through the existing popup task stack

- Landed fix:
  - added explicit main-thread visible convergence stage state:
    - `precise-root-ready`
    - `strict-root-ready`
    - `visible-presentation-commit`
    - `semantic-tokens`
    - `inactive-ranges`
    - `semantic-ready`
  - queued `preprocess-analysis` popup cards now reuse that detail when the task belongs to the current visible file and worker coarse stage detail is unavailable
  - visible semantic popup cards now reuse the same evolving detail during `commit-visible`
  - file switch / visible-epoch replacement now clears stale stage state immediately so background continuation cannot leak the previous file's current-file wording
- Regression coverage:
  - added `tools/check-fixtures/check-visible-convergence-stage.fixture.ts`
  - added `tools/checks/check-visible-convergence-stage.mjs`
  - wired the new check into `pnpm check:intellisense-v2`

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

# TODOS

## Pending

### 2026-03-10 - Fix highlight-analysis loading popup visibility and shared-popup ownership races

- Priority: `P1_SOON`
- What remains:
  - Fix the highlight-analysis popup show path so precision-toggle / preset / macro-sync actions can actually open the shared loading popup when it starts hidden.
  - Introduce explicit ownership/token arbitration for the shared loading popup so highlight-analysis sync and project-symbol hydration cannot overwrite or dismiss each other's popup state out of order.
  - Separate popup operations into clear `show`, `update`, and `hide-if-owner` paths instead of relying on hidden-state checks plus unconditional global hide calls.
- Why deferred:
  - Current code review found a direct visibility bug first:
    - `syncHighlightAnalysisLoadingPopup()` returns early when `loadingEl.hidden === true`
    - `runWithHighlightAnalysisBusyUi()` still relies on that function to open the popup
    - result: highlight-analysis actions can complete with no visible popup at all unless some other loading flow already opened it
  - A second structural issue remains underneath:
    - project-symbol hydration and highlight-analysis sync both drive the same loading popup
    - both paths currently call `setLoadingPopup()` / `hideLoadingPopupUi()` directly without owner arbitration
    - result: popup text or visibility can race when the two flows overlap
- Objective:
  - Make highlight-analysis loading feedback reliable and deterministic:
    - popup always appears when intended
    - popup content belongs to the active owner
    - one async flow cannot accidentally hide another flow's popup
- Relevant context:
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer-v2/viewer/loading-status.ts`
  - `src/scripts/shader-viewer-v2/ui/layout.ts`
  - `src/styles/shader-viewer-v2.css`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Current status:
  - highlight-analysis state/progress wiring exists and progress notifications do arrive
  - the shared loading popup and spinner component already exist
  - popup visibility for highlight-analysis is still unreliable because the current sync helper only updates an already-visible popup
  - popup lifetime is still globally shared, not owner-scoped
- Open questions:
  - Should the shared loading popup keep a strict single-owner token, or a small stack/priority model for overlapping loaders?
  - Should highlight-analysis and symbol hydration use one centralized popup controller module rather than direct per-feature calls?
  - Should the toolbar loading badge also consume the same owner-scoped state to avoid future drift?
- Most natural next step:
  - Refactor the loading popup into an owner-aware controller, then rewire highlight-analysis and symbol-hydration flows onto that controller and verify overlap behavior with a focused UI regression pass.

### 2026-03-10 - Investigate `pnpm check` failing during `astro sync` on Windows (`spawn EPERM`)

- Priority: `P1_SOON`
- What remains:
  - Restore a reliable local `pnpm check` / `pnpm exec astro check` path on this Windows environment.
  - Determine whether the failure is caused by Astro/Vite realpath handling, local filesystem permissions, cache state, or a project-specific content/config edge.
- Why deferred:
  - This SEO tranche completed with `pnpm build` and `pnpm check:seo-indexability`, but the planned `pnpm check` verification could not be completed because `astro sync` aborts before actual content/type diagnostics run.
- Objective:
  - Re-establish `pnpm check` as a dependable baseline validation command so future backlog work is not forced to rely on build-only confirmation.
- Relevant context:
  - `pnpm check`
  - `pnpm exec astro check`
  - `src/content.config.ts`
  - `astro.config.mjs`
  - `.astro/**`
  - Windows error observed on 2026-03-10:
    - `GenerateContentTypesError`
    - `astro sync command failed to generate content collection types: spawn EPERM`
    - Vite stack includes `optimizeSafeRealPathSync` / `getRealPath`
- Current status:
  - `pnpm build` succeeds and content sync succeeds as part of build.
  - `pnpm check:seo-indexability` succeeds on the newly built output.
  - Standalone `pnpm check` and `pnpm exec astro check` both fail early with the same `spawn EPERM` before emitting useful type/content diagnostics.
- Open questions:
  - Is this a stable repo-local repro or a host-specific transient issue tied to this Windows machine?
  - Does clearing `.astro`/Vite cache or changing path-resolution behavior unblock `astro sync`?
  - Is the failure connected to specific content entries, or purely to Astro/Vite realpath probing on this filesystem?
- Most natural next step:
  - Reproduce with targeted environment logging around `pnpm exec astro sync` / `pnpm exec astro check`, then compare what build does successfully versus what standalone sync/check does before deciding whether the fix belongs in repo config or local environment handling.

### 2026-03-10 - Redesign the homepage IDE pitch section into a product-grade landing surface

- Priority: `P1_SOON`
- What remains:
  - Replace the current root-page gateway presentation with a deliberate homepage design that sells the Unity Web Shader IDE as the site's primary product surface.
  - Define the new information hierarchy, copy strategy, fold layout, CTA strategy, and visual direction before implementation.
  - Decide whether the current root page should keep using the full docs shell/sidebar at first paint or whether the homepage needs its own more product-first layout treatment.
- Why deferred:
  - The current homepage copy does state the correct product message, but it was shipped as a fast content emphasis pass inside the existing docs layout rather than as a full landing-page redesign.
  - A proper renewal needs explicit design planning because it touches hierarchy, SEO copy, navigation balance, and possibly layout ownership on the root route.
- Objective:
  - Make the root homepage feel intentional, premium, and product-led so the primary CTA is obviously `/ide`, while docs and roadmap remain supporting paths rather than competing surfaces.
- Relevant context:
  - `src/pages/index.astro`
  - `src/components/HomeEntryGateway.astro`
  - `src/layouts/DocsLayout.astro`
  - `dist/index.html`
  - `src/styles/site.css`
  - `src/lib/seo.ts`
  - `docs/specs/PROJECT_STRUCTURE.md`
  - `DECISIONS.md` (`/ide` remains app-first; homepage carries the visible IDE explanation surface)
- Current status:
  - Root page still inherits the docs shell, so the large chapter sidebar, site counter block, language switcher, and imported-notes navigation compete visually with the IDE gateway content from the first screen.
  - The actual product thesis now lives in the page `h1` and metadata, but the visible landing treatment is still the same two-card docs-shell gateway rather than a purpose-built product fold.
  - The current design language is functional but visually generic: two soft-gradient cards, long explanatory paragraphs, and similar visual weight between the primary IDE card and the roadmap/flow card.
  - CTA hierarchy is not strong enough for the stated product priority; `/ide` is present, but not dramatically dominant.
- Open questions:
  - Should the homepage become a dedicated landing layout with a lighter or collapsed docs navigation, or should it remain inside `DocsLayout` with a specialized hero/fold treatment?
  - Should the first fold include a visual proof element such as IDE UI crop, file graph snapshot, code pane motif, or symbolic "workflow strip" rather than text-first cards?
  - How much of the roadmap/docs explanation should stay above the fold versus move into lower supporting sections?
  - Should homepage SEO copy and visual copy be unified around explicit product terms like `Unity Web Shader IDE`, `URP/Core/HLSL`, `intellisense`, `go to definition`, and `semantic highlight`?
- Most natural next step:
  - Produce a homepage renewal mini-spec that covers layout options, section ordering, copy hierarchy, visual direction, CTA priorities, and responsive behavior, then implement in one cohesive design tranche rather than piecemeal tweaks.

## Completed

- 2026-03-10 - Split precise preprocess tracking from inactive-branch dimming and added shared loading progress UX
  - Added a dedicated `전처리 정밀 추적` mode that defaults to off and keeps fast local preprocess truth for immediate highlight refresh when disabled.
  - `비활성 브랜치 흐리게 표시` is now gated behind precision mode and uses persisted dim preference only as a visual secondary toggle.
  - Added worker/main-thread progress wiring (`setHighlightAnalysisMode`, `highlightAnalysisProgress`) so slow precise highlight-analysis syncs can show a delayed spinner popup plus recursive include-visit count.
  - Reused the same spinner treatment for project symbol loading and tightened preprocess regression coverage to prove fast/local vs precise/composite branch-truth behavior.
  - Validation completed with `pnpm check:intellisense-v2` and `pnpm build`.
- 2026-03-10 - Added include-aware branch truth, richer Lit preset behavior, and busy-state UI for highlight analysis
  - `lit-default` now acts as an opaque-rich URP Lit learning preset instead of a minimal lighting-only bundle, while `default-engine` remains the initial selection and `None` remains an explicit opt-out.
  - Worker preprocessing now computes include-aware composite branch truth over reachable/preloaded include sources, so include-derived defines such as `MAIN_LIGHT_CALCULATE_SHADOWS` can activate downstream consumer-file `#elif defined(...)` lines.
  - Active define descriptors now preserve `originFileId`, and the preprocess runtime keeps bounded local-directive/composite-summary caches for repeat requests.
  - Highlight-settings recompute paths now show a delayed busy/loading popup only when macro sync or dimming warm-up takes long enough to matter, while temporarily disabling popover controls.
  - Validation completed with `pnpm check:intellisense-v2` and `pnpm build`.
- 2026-03-10 - Refactored preprocess truth for external macro branch precision
  - Conditional directive line state is now post-evaluation, so taken `#elif` lines and their body lines no longer disagree on active/inactive truth.
  - Preprocess state now keeps an active-define descriptor table alongside the compatibility `defines` set, preserving define source/kind/line/guard/replacement metadata for the currently selected variant.
  - Nested derived defines and selected conditional macro variants such as `MAIN_LIGHT_CALCULATE_SHADOWS`, `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR`, `SAMPLE_SHADOWMASK`, and `CALCULATE_BAKED_SHADOWS` now flow through the same preprocess truth consumed by semantic highlighting and diagnostics.
  - Added `tools/check-intellisense-preprocess.mjs` runtime regressions and wired them into `pnpm check:intellisense-v2`.
- 2026-03-10 - Filled the highlight-settings macro control section in the IDE popup
  - Replaced the placeholder macro area with a real highlight-settings panel:
    - built-in presets
    - import/export
    - session-persisted per-macro toggles
    - current-context and saved-custom sections
  - Added worker-side external macro injection so preprocessor branch evaluation, inactive-branch dimming, semantic macro highlighting, and diagnostics all observe the same active external macro state.
  - Added hybrid macro catalog support:
    - fixed built-in URP/core/platform groups
    - current-context `.shader` pragma/define extraction from the active shader or open dependent shader hosts
  - Recorded the flat-toggle/no-implicit-dependency policy in the runtime spec and decision log.
- 2026-03-10 - SEO surface hardening for Google indexability
  - Tightened the shared route policy so sitemap/indexability now focuses on `/`, `/en/`, Korean docs, English localized docs, and IDE code routes.
  - Marked `/zh/`, `/ja/`, locale-fallback docs, and `book/imported/**` docs as buildable but `noindex`/non-sitemap support surfaces.
  - Reframed home-route title/description/`h1` around `Unity Web Shader IDE`, added structured data to indexable home/docs pages, and strengthened `pnpm check:seo-indexability`.
  - Validation completed with `pnpm build` and `pnpm check:seo-indexability`; `pnpm check` remained blocked by a Windows `astro sync` `spawn EPERM` issue that is now tracked separately.
- 2026-03-10 - Expanded the IDE highlight macro catalog and helper-source coverage
  - Added missing Unity/URP external keywords such as `_FORWARD_PLUS`, decal/DBuffer variants, reflection/lightmap variants, DOTS instancing, motion-vector, and debug/editor flags to the built-in macro catalog.
  - Added new preset bundles for deferred decals, reflection probes, DOTS instancing, and motion vectors while keeping `_FORWARD_PLUS` and `_CLUSTER_LIGHT_LOOP` visible together for compatibility-learning workflows.
  - Taught current-context extraction to include macros supplied through known `#include_with_pragmas` helper files such as `ProbeVolumeVariants`, `RenderingLayers`, `DOTS`, `FoveatedRenderingKeywords`, and the forward-plus compatibility helper.
  - Extended `tools/check-intellisense-v2.mjs` so the expanded built-in, preset, and helper contract is guarded by source-level assertions.
- Historical completed backlog entries were cleared by user request.

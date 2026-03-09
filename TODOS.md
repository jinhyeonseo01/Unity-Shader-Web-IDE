# TODOS

## Pending

### 2026-03-10 - Rework docs HTML hierarchy so unique page content leads the DOM and search snippets

- Priority: `P1_SOON`
- What remains:
  - Move the docs `<main>` content before the sidebar/nav shell in DOM order while preserving the current visual layout with CSS/grid.
  - Demote the sidebar brand heading from `h1` and remove duplicate primary headings across `DocsLayout`, `HomeEntryGateway`, and markdown-generated content.
  - Reduce how much repeated global boilerplate appears before page-specific copy in built HTML for home, chapter, and generated pages.
- Why deferred:
  - This requires layout/template restructuring plus regression checks across the homepage, regular docs, generated indexes, and accessibility behavior.
- Objective:
  - Strengthen page-topic clarity for indexing, title/snippet extraction, and homepage/brand recognition by making unique content dominant in the raw HTML.
- Relevant context:
  - `src/layouts/DocsLayout.astro`
  - `src/components/HomeEntryGateway.astro`
  - `dist/index.html`
  - `dist/generated/urp-17.3.0/symbols/functions/index.html`
  - `dist/zh/generated/urp-17.3.0/symbols/functions/index.html`
  - `DocsLayout` currently renders the sidebar `<aside>` before `<main>`, and the sidebar contains site branding, description, quick links, and large nav trees.
  - Built homepage HTML shows global shell content and long navigation blocks before the page-specific header/body.
  - The homepage currently ends up with multiple strong headings: sidebar `h1`, layout header `h1`, and `HomeEntryGateway` `h1`.
  - Generated pages expose a similar pattern: sidebar `h1` first, then layout header `h1`, then markdown body content.
- Scope:
  - Docs layout DOM order, heading semantics, homepage hero heading level, and the CSS/order changes needed to preserve the current UI.
- Current state or attempted approach:
  - The visual shell is polished, but the rendered HTML emphasizes reusable navigation and site chrome ahead of the unique document body.
  - This is consistent with the user's symptom that even exact site-name/description queries do not strongly resolve to the homepage.
- Known blockers or open questions:
  - Need to decide whether the layout-level title block should remain on pages where markdown already starts with its own top heading.
  - Need to preserve accessibility, keyboard navigation, and sticky sidebar behavior when DOM order changes.
  - Indexable English pages currently ship large Korean sidebar/nav blocks because localized doc pages pass the base `docs` list into `groupDocsForSidebar()`, so DOM-order cleanup should be paired with locale-appropriate nav text or a reduced nav surface.
- Most natural next step:
  - Prototype a main-first DOM with CSS-driven visual ordering, then inspect built HTML for a single primary heading and earlier page-specific copy on home/generated pages.

### 2026-03-10 - Localize indexable non-Korean docs consistently so raw HTML does not mix locale shell with Korean nav/body blocks

- Priority: `P1_SOON`
- What remains:
  - Ensure indexable English docs render locale-appropriate sidebar/navigation titles instead of base Korean `DocEntry.title` values.
  - Decide whether non-default locales should receive fully localized nav metadata, selectively reduced nav chrome, or page-class-specific suppression until translations exist.
  - Recheck built `en/**` pages so raw HTML language signals line up with `lang`, `hreflang`, title, description, and visible navigation copy.
- Why deferred:
  - This review surfaced it as a structural SEO issue, but it is not as immediately blocking as the `/ide` sitemap regression.
- Objective:
  - Prevent indexable locale variants from sending mixed-language DOM signals that weaken hreflang quality and snippet/topic extraction.
- Relevant context:
  - `src/lib/localized-doc-page.ts`
  - `src/lib/docs.ts`
  - `src/lib/generated-doc-localize.ts`
  - `src/layouts/DocsLayout.astro`
  - `buildLocalizedDocStaticPaths()` passes `docs = getAllDocs()` unchanged into localized page props.
  - `groupDocsForSidebar()` renders `DocEntry.title` from the base docs catalog, so indexable English pages still output Korean chapter/link titles in the sidebar.
  - `localizeDocForLocale()` localizes the current page payload, but not the surrounding docs collection used for nav.
  - Built `dist/en/00-getting-started/index.html` shows English metadata and article copy but a large Korean sidebar/nav block before the article body.
- Scope:
  - Localized docs data shaping, sidebar grouping/title generation, and locale-specific docs shell rendering.
- Current state or attempted approach:
  - Fallback `zh`/`ja` pages are intentionally `noindex`, so their mixed-language body is acceptable for navigation fallback.
  - English pages are indexable, which makes the remaining Korean nav boilerplate materially relevant to search quality.
- Known blockers or open questions:
  - Need to decide whether to localize only titles/descriptions or fully localize section grouping metadata and imported/generated labels too.
  - Need to avoid duplicating doc-localization logic in both page content and sidebar shaping.
- Most natural next step:
  - Introduce a locale-aware docs catalog for sidebar rendering on indexable locales, then inspect built English pages to confirm the DOM is no longer dominated by Korean nav copy.

### 2026-03-10 - Tighten low-signal page indexing policy and add repeatable search visibility checks

- Priority: `P2_LATER`
- What remains:
  - Define which content classes should stay indexable (`/`, key chapters, curated landing pages, selected generated indexes) versus discoverable-but-not-indexed (fallback locales, imported notes, low-signal bulk indexes).
  - Strengthen homepage and top landing-page copy so the site name and canonical description are concentrated on a few strong entry pages instead of being diluted across large navigation shells and bulk-generated routes.
  - Add an audit/runbook that tracks sitemap composition, canonical/indexable page classes, and spot-checks Search Console/public queries after deployment.
- Why deferred:
  - This is a policy and content-strategy step that should follow the more mechanical sitemap/canonical and DOM-hierarchy fixes first.
- Objective:
  - Improve homepage dominance for brand-like exact-match queries and prevent low-signal deep pages from becoming the main public representation of the site.
- Relevant context:
  - `src/lib/docs.ts`
  - `src/pages/index.astro`
  - `src/components/HomeEntryGateway.astro`
  - `astro.config.mjs`
  - Built sitemap composition from the current site is heavily skewed toward deep pages: `home=4`, `chapter=174`, `ide=4`, `generated_*=48`, `imported_*=72`, `other=12`.
  - Public search spot-checks suggest the domain is at least partially indexed, but discovery is biased toward deep document pages rather than the homepage/site entity.
  - Without Search Console data, repository inspection cannot fully separate HTML signal problems from external factors such as domain authority, age, or crawl frequency.
- Scope:
  - Index policy by content class, homepage/top-level landing-page information architecture, and SEO observability/runbook updates.
- Current state or attempted approach:
  - The site already has stable canonical tags, robots meta, and multilingual alternates, but they are applied uniformly across very different content classes.
  - There is no explicit allowlist policy that says which routes are intended to represent the site in public search.
- Known blockers or open questions:
  - Need Search Console coverage/canonical-selection data for the root URL and a few representative deep pages.
  - Need to decide whether imported external notes should ever compete with curated first-party learning pages in search.
- Most natural next step:
  - After fixing sitemap/indexability and DOM hierarchy, review Search Console coverage for `/` and define an explicit index allowlist by content class.

### 2026-03-10 - Investigate the `markdown-it-attrs` post-build error that still prints after a successful Astro build

- Priority: `P2_LATER`
- What remains:
  - Isolate which markdown document or token pattern triggers `markdown-it-attrs: Error in pattern 'tables tbody calculate': Cannot read properties of null (reading 'colsnum')`.
  - Decide whether the right fix is content cleanup, plugin guard/ordering change, or replacing `markdown-it-attrs` behavior for the affected construct.
  - Confirm localized-doc generation can run without the noisy post-build stack trace.
- Why deferred:
  - The SEO tranche needed route/indexability correctness first, and `pnpm build` still completed successfully with valid sitemap output.
- Objective:
  - Remove noisy build-time errors and verify the markdown pipeline is not silently producing inconsistent localized doc output.
- Relevant context:
  - `src/lib/markdown.ts`
  - `src/lib/localized-doc-page.ts`
  - `book/**`
  - `pnpm build` on 2026-03-10 still printed the `markdown-it-attrs` TypeError after Astro reported `Complete!`, with the stack flowing through `renderMarkdown()` and `buildLocalizedDocStaticPaths()`.
- Scope:
  - Markdown plugin configuration/order, offending markdown content, and localized-doc rendering paths.
- Current state or attempted approach:
  - No instrumentation was added in this tranche; build correctness was verified via final `dist` output and `pnpm check:seo-indexability`.
  - The error appears after build completion, so it is currently noisy but not blocking.
- Known blockers or open questions:
  - The specific offending document has not been isolated yet.
  - It is not yet known whether the plugin error is purely cosmetic or indicates skipped/partial token transforms on some pages.
- Most natural next step:
  - Instrument `renderMarkdown()` or binary-search the localized docs set to identify the triggering file, then decide whether to patch content, plugin config, or plugin choice.

### 2026-03-10 - Replace synchronous diagnostics fan-out with a dirty-file scheduler and incremental caches

- Priority: `P1_SOON`
- What remains:
  - Stop recomputing full diagnostics synchronously inside worker request handlers for every affected open file.
  - Introduce a dirty-file queue with debounce/coalescing and bounded background processing.
  - Add reusable caches for expensive diagnostics inputs such as masked lines, semantic-line sets, and repeated identifier-resolution results.
- Why deferred:
  - Review showed a structural hotspot, but changing scheduling semantics needs a dedicated implementation/validation pass.
- Objective:
  - Improve structural stability and reduce editor jank when editing files with high include fan-out or after project reconfiguration.
- Relevant context:
  - `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/providers/diagnostics.ts`
  - `src/scripts/shader-viewer-v2/worker/providers/diagnostics/undefined-pass.ts`
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `updateDocument` currently reparses the edited file, publishes diagnostics for that file, then immediately publishes diagnostics for every open dependent include user.
  - `provideDiagnostics()` rebuilds masked lines/type/macro sets and runs multiple passes every time.
  - The undefined-symbol pass resolves identifier candidates token-by-token, which multiplies work on long files.
  - Main-thread refresh after hydration also loops over all open files sequentially with `await getDiagnostics`.
- Scope:
  - Worker diagnostics pipeline, main-thread diagnostics refresh behavior, and any cache invalidation keyed by `doc.version` / include-graph state.
- Current state or attempted approach:
  - Diagnostics are correct-first and deterministic, but currently optimized only with name-set caches for reachable types/macros/functions.
  - There is no explicit “dirty but not yet recomputed” state or background scheduling boundary.
- Known blockers or open questions:
  - Need a consistency model for when users should see “stale but acceptable” diagnostics versus fully recomputed diagnostics.
  - Need to decide whether dependent files require full diagnostics recomputation immediately or only when visible/active.
- Most natural next step:
  - Introduce a diagnostics work queue in the worker.
  - Recompute the edited file immediately, enqueue dependent files, and add instrumentation to measure recompute count and latency before deeper micro-optimizations.

### 2026-03-10 - Consolidate completion/definition/diagnostics around a shared request context instead of repeated ad-hoc scans

- Priority: `P2_LATER`
- What remains:
  - Introduce a request-scoped or doc-version-scoped context object that caches `includeTargets`, include lookup tables, known file ids, binding resolver context, and other repeatedly rebuilt query inputs.
  - Move completion candidate collection closer to the shared query engine so completion ranking, definition lookup, and diagnostics resolution do not drift structurally.
- Why deferred:
  - Existing behavior is mostly correct, and the more urgent gain is request coalescing plus diagnostics scheduling.
- Objective:
  - Improve maintainability and reduce duplicated scans/allocation across the three main IntelliSense flows.
- Relevant context:
  - `src/scripts/shader-viewer-v2/worker/resolver/completion-resolver.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/type-resolver.ts`
  - `src/scripts/shader-viewer-v2/worker/semantic/intellisense-context.ts`
  - `resolveCompletions()` uses the query engine only for context/member resolution, but then performs its own open-document scans and project-symbol prefix scans.
  - `createQueryEngine()` rebuilds include lookup tables, known file sets, and identifier resolver context on each request.
  - Diagnostics repeatedly call back into identifier resolution, so duplicated setup work compounds under heavy scans.
- Scope:
  - Worker resolver layer, shared query-engine construction, and any cache lifecycle keyed by project-config epoch and `DocumentIndex.version`.
- Current state or attempted approach:
  - The codebase already moved key logic into `QueryEngine` and `IdentifierResolverContext`, which is a good baseline.
  - The remaining gap is that completion still has substantial parallel logic and request-scoped state is recreated frequently.
- Known blockers or open questions:
  - Need a clean boundary for cache invalidation when open include documents or project chunk hydration changes.
  - Need to decide whether the target abstraction is a cached `QueryEngine`, a lighter-weight `RequestContext`, or feature-specific caches on top of the current engine.
- Most natural next step:
  - Add lightweight instrumentation for query-engine construction count and per-feature latency.
  - If numbers confirm the overhead, prototype a cached request context for completion + definition first before migrating diagnostics.

## Completed

### 2026-03-10 - Restore `/ide` sitemap eligibility and harden IDE/home SEO surface verification

- Priority: `P0_NOW`
- Outcome:
  - Fixed the SEO route-policy collision by classifying IDE workbench routes with exact-path matching instead of collapsing `/ide/index/` onto `/ide/`.
  - Restored `/ide/`, `/en/ide/`, `/zh/ide/`, and `/ja/ide/` as required sitemap routes and codified that requirement in `check:seo-indexability`.
  - Extended `check:seo-indexability` to validate IDE code-route shell markers (`data-ide-seo-shell`, `data-shader-viewer-v2-root`, `WebApplication` JSON-LD) and homepage IDE entry markers (`data-home-entry-gateway`, `data-home-primary-ide-link`) in built HTML.
  - Reworked the IDE HTML shell so the code route keeps the strong `WebApplication` structured data, while IDE subpages downgrade to lighter `WebPage` structured data with breadcrumb context.
  - Reframed the homepage body around `/ide` as the primary product surface and demoted the docs sidebar brand heading so the home route now renders a single primary `h1`.
- Context:
  - `tools/_lib/seo-route-policy.mjs`
  - `tools/check-seo-indexability.mjs`
  - `src/layouts/IdeLayout.astro`
  - `src/components/HomeEntryGateway.astro`
  - `src/layouts/DocsLayout.astro`
  - `src/lib/ide-seo.ts`
  - `src/pages/index.astro`
  - `src/pages/en/index.astro`
  - `src/pages/zh/index.astro`
  - `src/pages/ja/index.astro`
  - `dist/sitemap-0.xml`
- Notes:
  - `pnpm check`, `pnpm build`, and `pnpm check:seo-indexability` passed for this tranche.
  - `pnpm build` still prints the pre-existing `markdown-it-attrs` post-build error after Astro reports a completed build; that follow-up remains pending separately.

### 2026-03-10 - Canonicalize IDE public routes to `/ide` and align sitemap/indexability signals

- Priority: `P1_SOON`
- Outcome:
  - Removed public `src/pages/**/viewer*.astro` route files so `/ide` is the only IDE page family.
  - Added a shared SEO route/indexability policy helper and switched `astro.config.mjs` sitemap filtering to that single source of truth.
  - Kept fallback `zh` / `ja` docs buildable, but excluded non-indexable fallback locale pages and noncanonical IDE subroutes from sitemap output.
  - Added `pnpm check:seo-indexability` to validate sitemap URLs, rendered `robots`/canonical tags, removed legacy route artifacts, and public-doc route mentions.
  - Added a `prebuild` clean step so deleted route pages do not linger in `dist`.
- Context:
  - `astro.config.mjs`
  - `package.json`
  - `tools/_lib/seo-route-policy.mjs`
  - `tools/check-seo-indexability.mjs`
  - `tools/clean-build-output.mjs`
  - `src/pages/viewer.astro`
  - `src/pages/viewer-v2.astro`
  - `src/pages/en/viewer.astro`
  - `src/pages/en/viewer-v2.astro`
  - `README.md`
  - `docs/specs/**`
  - `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`
- Notes:
  - `pnpm build` and `pnpm check:seo-indexability` passed after the clean-build change.
  - `pnpm build` still prints the pre-existing `markdown-it-attrs` post-build error after Astro reports a completed build; that follow-up remains pending separately.

### 2026-03-10 - Add cancellation and stale-response coalescing to the LS request path

- Priority: `P1_SOON`
- Outcome:
  - Added `cancelRequest` to the LS protocol plus client-side request-key generations and typed cancellation handling.
  - Threaded Monaco cancellation tokens and `feature:fileId` request keys through completion/hover/definition/references/signature-help/semantic-token providers.
  - Added worker-side `RequestControl` with cooperative checkpoint yields for interactive read requests and suppressed canceled worker responses.
- Context:
  - `src/scripts/shader-viewer-v2/ls/protocol.ts`
  - `src/scripts/shader-viewer-v2/ls/client.ts`
  - `src/scripts/shader-viewer-v2/bootstrap.ts`
  - `src/scripts/shader-viewer-v2/worker/ls-worker.ts`
  - `src/scripts/shader-viewer-v2/worker/request-control.ts`
  - `src/scripts/shader-viewer-v2/worker/resolver/**`
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Notes:
  - This tranche intentionally leaves diagnostics scheduling on the old lane.
  - `pnpm check:intellisense-v2`, `pnpm check`, and `pnpm build` were run during implementation.
  - `pnpm build` still prints the pre-existing `markdown-it-attrs` post-build error after Astro reports a completed build; this change did not address that separate issue.

### 2026-03-09 - Canonical spec reorganization

- Priority: `P1_SOON`
- Outcome: consolidated canonical specs under `docs/specs/**`, moved operational workflow guidance to `docs/runbooks/**`, and created root continuity files for future agent cycles.
- Context: project specs had been split across root, `tools/`, `src/scripts/`, and `docs/skills/`, which made discovery and maintenance inconsistent.
- Scope: `AGENTS.md`, `AGENT_RULES.md`, `CURRENT_PLAN.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, `DECISIONS.md`, `docs/specs/**`, `docs/runbooks/**`, and compatibility-pointer docs at legacy paths.
- Notes: old spec paths remain as short pointers so existing links and habits do not break abruptly.

# TODOS

## Pending

### 2026-03-10 - Align sitemap output with canonical/indexable URLs and actual locale coverage

- Priority: `P1_SOON`
- What remains:
  - Stop emitting sitemap URLs that later render `noindex` or canonicalize to a different locale URL.
  - Derive localized route inclusion from actual content availability instead of only locale-prefixed route existence.
  - Add a post-build assertion that every sitemap URL is indexable and points to its intended canonical target.
- Why deferred:
  - This turn was a diagnosis/backlog pass only. Fixing it touches route generation, multilingual fallback policy, and build validation.
- Objective:
  - Remove contradictory discovery signals that currently ask Google to crawl many URLs that the page itself says not to index.
- Relevant context:
  - `astro.config.mjs`
  - `src/lib/localized-doc-page.ts`
  - `src/lib/i18n.ts`
  - `src/lib/seo.ts`
  - `src/pages/en/[...slug].astro`
  - `src/pages/zh/[...slug].astro`
  - `src/pages/ja/[...slug].astro`
  - `includeInSitemap()` currently returns `true` for every non-`/en` path plus selected `/en/**` paths.
  - `buildLocalizedDocStaticPaths()` emits localized pages for every doc regardless of whether the locale has real content.
  - `buildDocsSeoMetadata()` marks fallback locale pages as `noindex,follow` and canonicalizes them back to the default Korean URL.
  - Local audit on the built site found `128` sitemap URLs whose rendered HTML contains `meta name="robots" content="noindex,follow,max-image-preview:large"`.
  - Google Search Central says sitemaps should contain the URLs you want shown in Search and should prefer canonical URLs rather than every duplicate/fallback path.
- Scope:
  - Sitemap filter, localized static path generation, fallback-locale robots/canonical policy, and any build-time validation used to catch regressions.
- Current state or attempted approach:
  - The current implementation keeps unavailable `zh` / `ja` doc routes reachable with localized shell UI, but they intentionally canonicalize to Korean and mark themselves `noindex`.
  - That fallback behavior is structurally reasonable for manual navigation, but the sitemap currently advertises those same URLs as discovery targets.
- Known blockers or open questions:
  - Need a single source of truth for "indexable locale variant".
  - Need to decide whether unavailable locale pages should stop building entirely, remain buildable but stay off sitemap, or stay accessible only through manual navigation/search UI.
- Most natural next step:
  - Introduce an `isIndexableLocaleVariant(doc, locale)` helper, reuse it in static path generation and sitemap inclusion, then validate the built sitemap against rendered robots/canonical tags.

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
- Most natural next step:
  - Prototype a main-first DOM with CSS-driven visual ordering, then inspect built HTML for a single primary heading and earlier page-specific copy on home/generated pages.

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

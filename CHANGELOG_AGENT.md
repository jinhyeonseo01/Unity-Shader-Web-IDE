# CHANGELOG_AGENT

## 2026-03-10

- Generalized docs locale policy beyond English:
  - added shared locale config/fallback text in `src/lib/docs-locale-config.mjs`
  - moved generated-doc translation phrases into `src/lib/generated-doc-localization-data.mjs`
  - refactored `src/lib/generated-doc-localize.ts` so non-Korean locales all use the same override -> generated-runtime-localize flow
  - widened `getDocsForLocale()` and localized home routes so `en/zh/ja` now share one locale-aware docs catalog path
  - updated runtime `isLocalizedContentAvailable()` and SEO route policy to treat `generated/**` as localized for `en/zh/ja`
  - extended `check:seo-indexability` from English-only Hangul checks to all sitemap-targeted localized docs/home routes
  - verified `zh` / `ja` generated docs now build and land in sitemap as localized public pages
- Refactored docs locale-shell shaping after the SEO tranche:
  - extracted English docs shell-title/description fallback logic into `src/lib/docs-localization.ts`
  - removed the duplicated page-level relocalization step so English docs page metadata/header/nav all use the same locale-aware `DocEntry`
  - extended `check:seo-indexability` to fail when sitemap-targeted English docs/home `<title>` or primary `h1` still contain Hangul
  - fixed the previously unnoticed drift where some English docs pages still rendered mixed-language page titles/headings despite a normalized English sidebar
- Implemented SEO tranche 2 for docs/home HTML structure and English locale shell consistency:
  - reordered `DocsLayout` to emit docs/home `<main>` before sidebar chrome in the HTML source while preserving the current desktop layout
  - made the docs/home layout header the only primary `h1` by stripping the first route markdown `h1` and demoting later body `h1` tokens to `h2`
  - introduced `getDocsForLocale()` and switched localized docs plus `/en/` home to locale-aware English docs catalogs
  - added deterministic English fallback shell titles and Hangul-free shell descriptions for partially localized docs without changing body translation policy
  - extended `check:seo-indexability` to verify docs/home main-first DOM markers, single-`h1` ownership, and Hangul-free sidebar shell text for sitemap-targeted English docs
- Implemented the IDE main-surface SEO tranche:
  - fixed the `/ide/` vs `/ide/index/` sitemap helper collision with exact IDE route matching
  - made home + `/ide*` required-route presence part of `check:seo-indexability`
  - added built-HTML assertions for IDE SEO shell markers and homepage IDE entry markers
  - kept `/ide` app-first while tightening its hidden semantic shell and reducing subpage structured data to `WebPage` level
  - reframed the homepage body around `/ide` as the main product surface and demoted the docs sidebar brand heading from `h1`
  - updated README and the runtime IntelliSense spec to reflect `/ide` as the primary IDE discovery route and homepage explanation surface
- Implemented SEO tranche 1 for canonical IDE routing and sitemap/indexability alignment:
  - removed `/viewer` and `/viewer-v2` public page routes in favor of `/ide*` only
  - added a shared SEO route policy helper for sitemap eligibility and verification
  - added `pnpm check:seo-indexability` to assert sitemap URLs are canonical/indexable and legacy route pages do not remain built
  - added a `prebuild` clean step so deleted route artifacts do not linger in `dist`
- Updated README, runbooks, and runtime/project specs to describe `/ide` as the only public IDE route family and to remove leftover legacy route wording.
- Implemented LS cancellation/stale-response coalescing for interactive IntelliSense reads:
  - added protocol-level `cancelRequest`
  - added client request-key generations plus typed cancellation handling
  - wired Monaco cancellation tokens/stale guards into completion, hover, definition, references, signature help, and semantic tokens
  - added worker `RequestControl` checkpoints for interactive resolver/query-engine flow
- Updated the runtime IntelliSense spec to record interactive request cancellation/stale-drop invariants.
- Reviewed the `completion`, `definition`, and `diagnostics` IntelliSense flows against the canonical specs and current worker/runtime code.
- Added detailed backlog items for:
  - LS request cancellation / stale-response coalescing
  - diagnostics scheduling and incremental caching
  - shared request-context refactoring across resolver flows
- Audited the site's search/indexing structure after a report of weak Google exposure for exact site-name/description queries.
- Added detailed SEO backlog items for:
  - sitemap/canonical/indexability alignment across locale variants
  - docs HTML hierarchy and heading cleanup so page-unique content leads the DOM
  - longer-horizon index policy / search visibility observability work
- Recorded a new deferred follow-up for the pre-existing `markdown-it-attrs` post-build error that still appears after Astro reports a completed build.
- Performed a follow-up SEO/indexability review after tranche 1 and found:
  - `/ide*` canonical routes are currently missing from sitemap because the new helper collapses `/ide/index/` onto `/ide/`
  - `check:seo-indexability` does not yet assert required canonical routes, so that regression passed unnoticed
  - indexable English docs still emit large Korean sidebar/nav blocks in raw HTML

## 2026-03-09

- Reorganized canonical documentation into `docs/specs/**`.
- Reclassified operational workflow guidance under `docs/runbooks/**`.
- Replaced `AGENTS.md` with a concise entrypoint and preserved detailed rules in `AGENT_RULES.md`.
- Bootstrapped root continuity files: `CURRENT_PLAN.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, and `DECISIONS.md`.
- Converted historical spec paths under root, `tools/**`, and `src/scripts/**` into compatibility pointers.

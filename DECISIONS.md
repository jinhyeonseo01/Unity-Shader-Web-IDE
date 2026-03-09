# DECISIONS

## 2026-03-09 - Canonical documentation layout

- Status: Accepted
- Context: project specs were distributed across root, `tools/`, `src/scripts/`, and `docs/skills/`, so there was no single predictable place to look for source-of-truth contracts.
- Decision: keep canonical specs in `docs/specs/**`, keep operational runbooks in `docs/runbooks/**`, reserve the root for agent entry/state files, and leave legacy paths as pointer documents only.
- Consequences: lookup becomes predictable, compatibility is preserved for existing references, and future behavior/path changes must update the canonical docs first.

## 2026-03-10 - Interactive LS cancellation model

- Status: Accepted
- Context: interactive IntelliSense reads were all posted to the worker with no cancel path, so rapid typing/navigation could keep obsolete completion/hover/definition work alive and let stale responses race with newer cursor state.
- Decision: use `stale-drop + protocol cancel` for interactive read features only in tranche 1. Main thread tracks per-`feature:fileId` request generations and Monaco cancellation tokens; worker receives `cancelRequest` and supports cooperative partial preemption via `RequestControl` checkpoints in query-engine/resolver stages.
- Consequences: perceived responsiveness improves without redesigning diagnostics scheduling yet, canceled requests stop warning paths, and a later tranche can reuse the same cancellation primitives for diagnostics/background work if needed.

## 2026-03-10 - Canonical IDE public route and sitemap indexability policy

- Status: Accepted
- Context: the site exposed `/viewer`, `/viewer-v2`, and `/ide` route families while the SEO audit also showed sitemap URLs that later rendered `noindex` or canonicalized to a different locale page. That split both IDE discoverability and search-engine signals.
- Decision:
  - `/ide*` is the only public IDE route family.
  - Remove `/viewer*` page routes from `src/pages/**` instead of keeping in-app redirect placeholders.
  - Keep fallback `zh` / `ja` docs buildable for navigation, but treat them as non-indexable and exclude them from sitemap output.
  - Use one shared SEO route-policy helper for both sitemap inclusion and post-build SEO verification.
- Consequences:
  - Public IDE discovery is concentrated on `/ide`, `/en/ide`, `/zh/ide`, and `/ja/ide`.
  - Sitemap output now avoids fallback locale docs, removed legacy routes, and noncanonical IDE subroutes.
  - Build validation now depends on cleaning `dist` before `astro build` so removed routes do not survive as stale artifacts.

## 2026-03-10 - `/ide` remains app-first; homepage carries the visible IDE explanation surface

- Status: Accepted
- Context: `/ide` is the site's most important product page, but the user explicitly did not want it to turn into a visible explanation/marketing page. Search discovery still needed stronger semantic signals, and the root homepage needed to explain why `/ide` is the core surface.
- Decision:
  - Keep `/ide` as an app-first fullscreen workbench route.
  - Strengthen `/ide` discovery through semantic HTML shell, required sitemap presence, and `WebApplication` structured data on the code route only.
  - Keep `/ide/workspaces|index|graph|docs` public/self-canonical, but treat them as secondary search surfaces with lighter `WebPage` structured data.
  - Move visible product explanation and primary IDE CTA responsibility to the root homepage body.
- Consequences:
  - `/ide` remains immediately usable on first load without a visible marketing gate.
  - Homepage copy and CTA now need to carry the "this site's core is the IDE" message clearly.
  - Future SEO work should evaluate `/ide` and `/` together as a paired search surface rather than trying to make `/ide` itself do both jobs.

## 2026-03-10 - Docs/home routes use a main-first layout shell and locale-aware English nav metadata

- Status: Accepted
- Context: docs/home routes were emitting large sidebar chrome before page-unique content, and indexable English docs reused the base Korean docs catalog for sidebar/current-page/chapter-nav text. That weakened snippet/topic extraction and left `lang=\"en\"` pages with mixed-language raw HTML.
- Decision:
  - `DocsLayout.astro` owns the canonical primary `h1` on docs/home routes and emits `<main data-docs-main>` before sidebar chrome.
  - Route markdown rendering strips the first body `h1` on docs/home pages and demotes later body `h1` tokens to `h2` so the layout header stays the only primary heading.
  - Indexable English docs routes use a locale-aware docs catalog through `getDocsForLocale(\"en\")`, and shell titles/descriptions are sanitized independently from full body-translation availability.
  - `check:seo-indexability` should verify docs/home main-first DOM markers, single-`h1` ownership, and Hangul-free sidebar shell text for sitemap-targeted English docs.
- Consequences:
  - Search engines now encounter page-specific docs/home content before large nav chrome in the HTML source.
  - English sidebar/header/chapter-nav shell text no longer depends on the base Korean docs catalog.
  - `zh` / `ja` fallback docs remain on the base docs catalog until a later locale-surface policy decision is made.

## 2026-03-10 - English docs page shell and nav shell must share one locale-aware source of truth

- Status: Accepted
- Context: after the first docs SEO tranche, the English sidebar/nav shell used `getDocsForLocale("en")`, but localized page props still re-ran `localizeDocForLocale()` separately. That let some mixed-language English override titles survive in the page `<title>` and primary `h1` even when the sidebar had already been normalized.
- Decision:
  - Centralize English docs shell localization in `src/lib/docs-localization.ts`.
  - `getDocsForLocale("en")` is the source of truth for English docs shell metadata, fallback title shaping, and localized content selection.
  - Localized docs pages should reuse that locale-aware `DocEntry` directly for page title/description/content instead of running a second independent localization pass.
  - `check:seo-indexability` should verify English docs/home `<title>`, primary `h1`, and sidebar shell text together.
- Consequences:
  - English docs page metadata/header/nav can no longer drift apart silently.
  - Future fallback-locale work can extend one localization boundary instead of patching multiple page/shell paths.

## 2026-03-10 - Non-Korean docs localization uses shared locale policy/data modules instead of English-only inline logic

- Status: Accepted
- Context: after the English shell cleanup, generated-doc localization and docs-shell fallback logic were still structurally biased toward `en`. `zh` / `ja` generated docs were excluded from runtime localization, user-facing fallback labels still lived inline in code, and runtime `isLocalizedContentAvailable()` could drift from the SEO route-policy helper.
- Decision:
  - `src/lib/docs-locale-config.mjs` is the shared locale-policy/fallback-text source for docs runtime and SEO tooling.
  - `src/lib/generated-doc-localization-data.mjs` owns user-facing generated-doc phrase translations for `en/zh/ja`; `generated-doc-localize.ts` should consume that data instead of inline replacement tables.
  - `getDocsForLocale(locale)` should localize all non-Korean docs shells through one path, with localized imported-note fallback labels and no separate page-vs-shell relocalization branch.
  - `generated/**` docs are treated as runtime-localized content for `en`, `zh`, and `ja`.
  - `check:seo-indexability` should enforce Hangul-free `<title>`, primary `h1`, and sidebar shell text for every sitemap-targeted non-Korean docs/home route, not just English.
- Consequences:
  - `zh` / `ja` generated docs now participate in the same localization/indexability flow as English generated docs.
  - User-facing docs-shell/generated-doc strings now live in dedicated locale data modules instead of inline branches.
  - Runtime localization policy and sitemap eligibility now share the same generated-doc locale contract, reducing drift risk.

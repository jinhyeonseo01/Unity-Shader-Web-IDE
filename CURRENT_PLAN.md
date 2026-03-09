---
updated: 2026-03-10
status: ready
---

# Current Plan

## Current State

- No active in-progress implementation is open.
- Last completed work unit on 2026-03-10: non-Korean docs locale-policy refactor, moving generated-doc phrase translations and shell fallback labels into shared locale data modules and extending runtime localization to `en/zh/ja`.
- `/viewer` and `/viewer-v2` public page routes were removed from `src/pages/**`; `/ide` is now the only public IDE route family.
- Sitemap eligibility now comes from a shared SEO route policy helper.
- Fallback non-generated `zh` / `ja` doc pages remain buildable but non-indexable, while `generated/**` docs are now runtime-localized and indexable for `en/zh/ja`.
- `/ide/`, `/en/ide/`, `/zh/ide/`, and `/ja/ide/` are back in sitemap as required canonical discovery routes, with `check:seo-indexability` asserting their presence explicitly.
- IDE code routes now keep the strong `WebApplication` structured-data contract, while IDE subpages use lighter `WebPage` structured data and breadcrumb context so they do not compete with `/ide`.
- The homepage body now frames `/ide` as the site's core product surface through `HomeEntryGateway`, and the docs sidebar brand heading is no longer an `h1`.
- Added `pnpm check:seo-indexability` plus a `prebuild` clean step so deleted route artifacts do not linger in `dist` and invalidate SEO verification.
- Docs/home routes now render `<main data-docs-main>` before sidebar chrome in the HTML source while preserving the current desktop layout with grid placement.
- Docs/home routes now treat the layout header as the only primary `h1`; route markdown strips the leading body `h1` and normalizes remaining body `h1` tokens down to `h2`.
- Non-Korean docs now use one locale-aware docs catalog path for sidebar/current-page/chapter-nav shell text, with shared fallback-title logic and Hangul-free shell descriptions when no clean localized metadata exists.
- Docs page metadata/header and sidebar/nav shell text now come from the same locale-aware doc-entry path instead of separate page-vs-shell localization flows.
- Runtime `generated/**` localization no longer hardcodes English-only replacements inline:
  - shared locale availability/fallback config is in `src/lib/docs-locale-config.mjs`
  - generated-doc phrase tables are in `src/lib/generated-doc-localization-data.mjs`
  - runtime and SEO policy now read the same generated-doc locale contract
- `check:seo-indexability` now verifies docs/home structure too:
  - `data-docs-main` appears before `data-docs-sidebar-column`
  - docs/home routes have exactly one `h1`
  - sitemap-targeted localized docs/sidebar shell text does not leak Hangul
  - sitemap-targeted localized docs/home `<title>` and primary `h1` do not leak Hangul
- A pre-existing `markdown-it-attrs` post-build error still prints after Astro reports a completed build; this tranche did not investigate that Markdown pipeline issue.
- With the high-priority `/ide` and docs-shell SEO work completed, the next SEO task is policy-level surface shaping: decide which low-signal deep pages should keep competing in public search.
- IntelliSense diagnostics scheduling remains pending, but the user asked to keep SEO/search work first, so it is not the immediate next task.

## Next Execution Point

1. Read `AGENT_RULES.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, and `DECISIONS.md`.
2. Open `astro.config.mjs`, `tools/_lib/seo-route-policy.mjs`, `tools/check-seo-indexability.mjs`, `src/lib/docs.ts`, and `src/components/HomeEntryGateway.astro`.
3. Define an explicit low-signal indexing policy by route/content class so homepage and `/ide` stay dominant public search surfaces even after `generated/**` became indexable for `en/zh/ja`.
4. Decide which generated/imported/deep doc pages should remain indexable versus merely reachable inside the site, and whether all localized generated routes deserve public search competition.
5. Extend the SEO verification/runbook so sitemap composition and required public-surface routes are checked against that policy, then validate with `pnpm build` and `pnpm check:seo-indexability`.

---
updated: 2026-03-10
status: ready
---

# Current Plan

## Current State

- No active in-progress implementation is open.
- Last completed work unit on 2026-03-10: `/ide` primary-surface SEO hardening plus homepage IDE-emphasis rework.
- `/viewer` and `/viewer-v2` public page routes were removed from `src/pages/**`; `/ide` is now the only public IDE route family.
- Sitemap eligibility now comes from a shared SEO route policy helper, and fallback `zh` / `ja` doc pages remain buildable but are no longer advertised as indexable sitemap targets.
- `/ide/`, `/en/ide/`, `/zh/ide/`, and `/ja/ide/` are back in sitemap as required canonical discovery routes, with `check:seo-indexability` asserting their presence explicitly.
- IDE code routes now keep the strong `WebApplication` structured-data contract, while IDE subpages use lighter `WebPage` structured data and breadcrumb context so they do not compete with `/ide`.
- The homepage body now frames `/ide` as the site's core product surface through `HomeEntryGateway`, and the docs sidebar brand heading is no longer an `h1`.
- Added `pnpm check:seo-indexability` plus a `prebuild` clean step so deleted route artifacts do not linger in `dist` and invalidate SEO verification.
- The most visible remaining SEO/html issues are now outside the IDE route family:
  - docs/home DOM order still renders sidebar chrome before page-unique content
  - indexable English docs still emit large Korean sidebar/nav blocks in raw HTML
- Indexable English docs still emit large Korean sidebar/nav blocks in raw HTML because localized pages reuse the base docs catalog for sidebar rendering.
- A pre-existing `markdown-it-attrs` post-build error still prints after Astro reports a completed build; this tranche did not investigate that Markdown pipeline issue.
- With the IDE canonical surface repaired, the next high-value SEO task is broader docs DOM/locale cleanup rather than more `/ide` route surgery. IntelliSense diagnostics scheduling remains pending, but it is no longer the immediate next task.

## Next Execution Point

1. Read `AGENT_RULES.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, and `DECISIONS.md`.
2. Open `src/layouts/DocsLayout.astro`, `src/components/HomeEntryGateway.astro`, `src/lib/localized-doc-page.ts`, and `src/lib/docs.ts`.
3. Rework docs DOM hierarchy so unique page content leads the HTML before large sidebar chrome, while preserving the visual layout with CSS ordering.
4. Localize indexable English sidebar/nav text so `lang="en"` pages stop emitting large Korean nav blocks in raw HTML.
5. Validate with `pnpm check`, `pnpm build`, and `pnpm check:seo-indexability`, then inspect representative built pages (`/`, `/en/`, generated docs) for heading count and DOM ordering.

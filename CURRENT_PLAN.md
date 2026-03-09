---
updated: 2026-03-10
status: ready
---

# Current Plan

## Current State

- No active in-progress implementation is open.
- Last completed work unit on 2026-03-10: LS request cancellation/stale-response coalescing for interactive IntelliSense reads (`completion`, `hover`, `definition`, `references`, `signature help`, `semantic tokens`) across protocol, client, bootstrap, worker, and runtime spec.
- Completed an SEO/indexability audit on 2026-03-10 after a report that the site is not surfacing well on Google for exact site-name/description queries.
- The strongest confirmed structural issues are:
  - sitemap entries that point to pages which later self-declare `noindex` or canonicalize elsewhere
  - docs/home HTML that renders large sidebar boilerplate before page-unique content
  - duplicate primary-heading signals across shell and page body
- Based on that audit, the highest-value next execution point is SEO sitemap/indexability cleanup before broader search-visibility tuning. IntelliSense diagnostics scheduling remains pending, but it is no longer the immediate next task.

## Next Execution Point

1. Read `AGENT_RULES.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, and `DECISIONS.md`.
2. Open `astro.config.mjs`, `src/lib/seo.ts`, `src/lib/localized-doc-page.ts`, `src/lib/i18n.ts`, and `src/layouts/DocsLayout.astro`.
3. Start with the highest-value pending SEO item in `TODOS.md`: align sitemap output with canonical/indexable URLs and actual locale coverage.
4. Validate the built sitemap against rendered `robots` / canonical tags, then inspect built home/generated HTML to confirm DOM order and heading hierarchy.
5. After sitemap/indexability cleanup, move to the docs DOM-hierarchy item before broader index-policy tuning or the deferred IntelliSense diagnostics work.

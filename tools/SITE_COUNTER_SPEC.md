---
title: Site Counter Spec
description: Cloudflare Pages + D1 site-wide counter contract.
updated: 2026-03-04
spec_version: 2
---

# Site Counter Spec

## 1. Scope

- API route: `GET /api/site-counter`
- Runtime file: `functions/api/site-counter.js`
- DB schema: `tools/sql/cloudflare-d1-site-counter.sql`
- UI surface: `src/layouts/DocsLayout.astro`

## 2. Behavior Contract

- Site-wide counter keyed by fixed `site_key`.
- Write rule:
  - same IP counts at most once per 1 hour.
- Read rule:
  - same IP reuses cached read for 10 minutes.
- Day boundary: KST (`UTC+9`) date.

## 3. Binding Resolution

D1 binding lookup priority:

1. `CLERIN_SITE`
2. `SITE_COUNTER`
3. `DB`
4. `site_counter`
5. `site-counter`

## 4. Cache Model

- Platform cache: `caches.default` (edge-local).
- Write cache TTL: 1 hour.
- Read cache TTL: 10 minutes.
- Site-id metadata cache TTL: 24 hours.

## 5. Response Contract

Success payload includes:

- `siteKey`
- `day`
- `dailyVisits`
- `totalVisits`
- `counted`
- `cache.write`, `cache.read`
- `updatedAt`

HTTP behavior:

- non-GET => `405` + `Allow: GET`
- binding/process failure => `500`
- success => `Cache-Control: no-store`

## 6. UI Contract

- Sidebar displays `Total / Today` values.
- Initial placeholders render before API completion.
- Labels are localized via `src/lib/i18n-text.ts`.

## 7. Operational Guardrails

When policy changes, update these together:

1. `functions/api/site-counter.js`
2. `tools/sql/cloudflare-d1-site-counter.sql`
3. `src/layouts/DocsLayout.astro`
4. `src/lib/i18n-text.ts`
5. `README.md`

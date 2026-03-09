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

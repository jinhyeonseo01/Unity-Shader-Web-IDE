# TODOS

## Pending

### 2026-03-10 - Audit dist sitemap/indexability quality beyond the current pass/fail checks and fix any search-facing weaknesses

- Priority: `P1_SOON`
- What remains:
  - Perform a route-by-route SEO/indexability audit on the built `dist/**` output, not just the current structural sanity check.
  - Decide whether the current sitemap/canonical/indexability policy is sufficient for Google indexing quality, or whether targeted fixes are needed for root/home, docs, IDE, and imported-note routes.
  - If issues are confirmed, implement the smallest coherent tranche of fixes and extend automation so the same class of regression is caught locally.
- Why deferred:
  - The existing `pnpm check:seo-indexability` guard only proves basic invariants such as sitemap presence, canonical self-match, robots state, and required SEO shell markers.
  - It does not evaluate indexing quality signals such as title/description distinctiveness, homepage product-keyword emphasis, structured-data coverage outside `/ide`, sitemap metadata richness, or whether currently indexable low-value routes should stay indexable.
- Objective:
  - Confirm whether the current built site is likely to be indexed well by Google and, if not, identify the specific fixes with the highest impact-to-scope ratio.
- Relevant context:
  - `dist/sitemap-index.xml`
  - `dist/sitemap-0.xml`
  - `dist/index.html`
  - `dist/ide/index.html`
  - `dist/imported/game-develop-study/toon-shader-links/index.html`
  - `src/layouts/DocsLayout.astro`
  - `src/layouts/IdeLayout.astro`
  - `src/lib/seo.ts`
  - `tools/_lib/seo-route-policy.mjs`
  - `tools/check-seo-indexability.mjs`
- Current status:
  - Local validation passes: `pnpm check:seo-indexability` reports `ok (83 sitemap URLs checked)`.
  - Current sitemap coverage from `dist/sitemap-0.xml` is: root `1`, IDE primary code routes `4`, Korean docs `50`, English docs `24`, localized home routes `3`, imported-note hub `1`.
  - Root homepage currently has valid canonical/hreflang/OG tags, but the indexed title/description still read as a broad docs site (`Unity 최신 셰이더 공부`) rather than an IDE-first product surface.
  - `DocsLayout.astro` emits core meta tags but does not currently publish route-level JSON-LD for docs/home pages.
  - Imported-note hub content is currently sitemap-eligible/indexable, which may or may not be desirable once search-quality goals are weighed against crawl dilution.
  - Sitemap entries do not currently include richer metadata such as `lastmod` or hreflang alternates at the XML level.
- Open questions:
  - Should root `/` and `/en/` be re-authored as stronger IDE-targeting landing pages at the meta layer even if `/ide` remains the canonical app-first route?
  - Should imported-note routes remain indexable, or should they be excluded/noindexed as lower-value support content?
  - Is the current choice to sitemap only IDE code routes still correct after inspecting how Google would discover `index/graph/docs` surfaces?
  - Which missing signals matter enough to fix now: homepage title/description, docs structured data, sitemap `lastmod`, XML hreflang alternates, or route eligibility policy?
- Most natural next step:
  - Build a deeper audit checklist/script on top of `tools/check-seo-indexability.mjs` that reports route classes, meta/title uniqueness, structured-data presence, and potentially low-value indexable routes, then decide the smallest fix tranche from real findings.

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
  - The actual product thesis appears as a secondary `h2` inside `HomeEntryGateway`, while the page `h1`, title, and description remain broad site branding rather than a sharp IDE-led message.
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

- Historical completed backlog entries were cleared by user request.

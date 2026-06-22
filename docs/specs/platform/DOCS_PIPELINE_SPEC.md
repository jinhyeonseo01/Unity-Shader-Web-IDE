---
title: Docs Pipeline Spec
description: Canonical content/render/search contract for public docs and `/ide/docs`.
updated: 2026-03-13
spec_version: 4
---

# Docs Pipeline Spec

## 1. Scope

- Public docs/home content under `book/**`
- Localized public doc overrides under `book/i18n/**`
- IDE help docs under `src/scripts/shader-viewer-v2/docs/content/**`
- Shared markdown feature pipeline, code-block renderer, and build-time search indexing

Out of scope:

- Monaco/editor highlighting inside `/ide`
- IntelliSense/runtime worker behavior
- Search UI

## 2. Source Contract

### 2.1 Public Docs

- Collections:
  - `authoredDocs`
  - `docOverrides`
- Physical source roots:
  - `book/**`
  - `book/i18n/**`
- Accepted source extensions:
  - `.md`
  - `.mdx`
- Internal canonical doc identity remains `*.md` even when the physical source file is `.mdx`.
  - This preserves existing route/path contracts and localized-shell lookups.

### 2.2 IDE Help Docs

- Collection:
  - `ideHelpDocs`
- Physical source root:
  - `src/scripts/shader-viewer-v2/docs/content/**`
- Collection loader patterns:
  - `ko/*.md`
  - `en/*.md`
  - `zh/*.md`
  - `ja/*.md`
  - Broad recursive `**/*.md` collection loading is not allowed for this surface.
- Accepted source extension in this tranche:
  - `.md` only
- Output contract remains:
  - `ViewerHelpCatalog`
  - `ViewerHelpDoc.markdown`
  - `ViewerHelpDoc.html`
- Localized help-doc identity contract:
  - canonical localized doc id is `locale/docId`
  - `src/scripts/shader-viewer-v2/docs/help-docs.ts` must fail fast if the same `locale/docId` appears twice instead of silently overwriting one entry

## 3. Render Pipeline

### 3.0 Route Shell Ownership

- Localized root routes (`/`, `/en/`, `/zh/`, `/ja/`) render the IDE code surface through `src/layouts/IdeLayout.astro`.
- Public authored doc routes render through `src/layouts/DocsLayout.astro`.
- The IDE layout and docs layout must stay aligned on:
  - shared SEO route policy
  - alternate-locale/canonical metadata
  - Pagefind marker contract
  - indexable-route structured data

### 3.1 Global Astro Integrations

- `@astrojs/mdx`
- `astro-expressive-code`
- `@astrojs/sitemap`

### 3.2 Shared Markdown Features

Shared markdown features for public docs and IDE help:

- directives:
  - `remark-directive`
  - `remark-github-admonitions-to-directives`
  - `remark-directive-rehype`
- math:
  - `remark-math`
  - `rehype-katex`
- external links:
  - `rehype-external-links`

Project-specific shared transforms stay in repo-local plugins:

- `src/plugins/remark-docs-content.mjs`
  - leading body `h1` removal for public docs
  - remaining body `h1 -> h2`
  - locale-aware internal doc-link rewriting
- `src/plugins/rehype-markdown-presentation.mjs`
  - mermaid fence conversion to `.mermaid`
  - table wrapper injection via `.md-table-wrap`
  - admonition element normalization to `.md-admonition`

### 3.3 Code Blocks

- Primary fenced-code renderer:
  - `astro-expressive-code`
- Theme contract:
  - dark-only, VS Dark-adjacent presentation
  - local visual tuning happens in repo CSS, not in a repo-local highlight.js wrapper
- The previous repo-local `highlight.js` wrapper contract (`md-code-block*`) is retired.

## 4. Search Indexing Contract

- Build-time indexer:
  - `pagefind`
- Output path:
  - `dist/pagefind/**`
- Indexed surfaces:
  - indexable public docs routes
- Excluded surfaces:
  - IDE app shells, localized IDE roots, and generated shader-file entry pages under `/ide*`
  - current `noindex` docs/home surfaces
  - support locales and imported-note routes already excluded by route policy

Marker contract:

- indexable public docs:
  - `data-pagefind-body` emitted by `DocsLayout.astro`
- excluded surfaces:
  - `data-pagefind-ignore="all"`

External search note:

- Generated `/ide/files/**` pages are still sitemap-eligible and externally indexable.
- They intentionally keep `data-pagefind-ignore="all"` so Pagefind does not index hundreds of large source-code pages, while the server-rendered `<pre><code>` source remains available to web crawlers.

This tranche adds only index generation, not search UI.

## 5. Sanitization Boundary

- Public docs rendered through Astro `<Content />` are not string-sanitized in this tranche.
- Sanitization is applied only at the real string-HTML boundary:
  - `/ide/docs` compiled HTML before it is serialized into `ViewerHelpCatalog`
  - the client consumes that already-sanitized HTML via `innerHTML`
- Sanitizer implementation:
  - `src/lib/rendered-html-sanitizer.ts`

## 5.1 IDE Help Image Interaction

- `/ide/docs` may embed screenshots from `book/public/**` through normal markdown links and images.
- When IDE help HTML contains an image wrapped by an image-link (`<a href="...image.ext"><img ... /></a>`), the client upgrades it into a docs lightbox interaction inside the IDE shell.
- The lightbox contract is intentionally shell-local:
  - click image link inside docs content -> open overlay with enlarged image
  - close via overlay background, close button, or `Escape`
  - non-image links keep their default behavior
- This interaction is owned by:
  - `src/scripts/shader-viewer-v2/ui/layout.ts`
  - `src/scripts/shader-viewer-v2/bootstrap/workbench-pages-surface.ts`
  - `src/styles/shader-viewer-v2.css`
- The markdown/source contract stays simple:
  - author screenshot links as normal linked images
  - do not require custom MDX components or bespoke shortcode syntax

## 6. Local Astro Toolchain Contract

- Local Astro-facing commands are supported on either:
  - Node `22.12.0` or another Node `22.x` runtime that satisfies `>=22.12.0 <23`
  - Node `24.12.0` or another Node `24.x` runtime that satisfies `>=24.12.0 <25`
- The repository pins that contract through:
  - `.nvmrc`
  - `.node-version`
  - `package.json` `engines.node`
  - `tools/ensure-supported-astro-runtime.mjs`
- `.nvmrc` and `.node-version` continue to pin Node `22.12.0` as the default local target even though Node `24.12.0+` is also supported for Astro-facing commands.
- The guarded command set is:
  - `pnpm dev`
  - `pnpm build`
  - `pnpm check`
  - `pnpm preview`
- Unsupported runtimes must fail fast before Astro/Vite boot so local users see a short actionable toolchain error instead of the deeper `astro sync` / `spawn EPERM` stack.

## 7. Invariants

- Public route shape stays unchanged.
- `/ide/docs` remains markdown-authored and precompiled; no MDX support is promised there yet.
- Shared markdown feature behavior must not diverge again between public docs and IDE help.
- Code-block renderer changes must not affect Monaco/editor/runtime highlighting.
- Search indexing must not pull IDE app shells, generated shader-file pages, or other `noindex` support surfaces into Pagefind.

## 8. Validation

Minimum validation after docs-pipeline changes:

- run Astro-facing commands on a supported local runtime:
  - default pinned target: Node `22.12.0`
  - additionally supported runtime: Node `24.12.0+`
- `pnpm build`
- `pnpm check`
- `pnpm check:intellisense-v2`
- `pnpm check:seo-indexability`

`check:seo-indexability` is also responsible for verifying:

- `dist/pagefind/**` exists
- indexable docs/home routes carry `data-pagefind-body`
- excluded routes carry `data-pagefind-ignore="all"`
- sitemap-backed `/ide/files/**` routes carry crawlable source HTML plus IDE auto-open markers

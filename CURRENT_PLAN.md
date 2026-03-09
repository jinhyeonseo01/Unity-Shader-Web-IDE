---
updated: 2026-03-10
status: ready
---

# Current Plan

## Current State

- Public product surface is now authored docs plus `/ide*`.
- Public authored docs load through `src/content.config.ts` (`authoredDocs` / `docOverrides`) and render with `astro:content` `render()`.
- `/ide/docs` help loads through the `ideHelpDocs` collection and preloads server-built compiled HTML in the IDE shell.
- Project-specific markdown behavior lives in shared Astro remark/rehype plugins:
  - public docs: leading body `h1` normalization and locale-aware internal doc-link rewriting
  - public docs + IDE help: mermaid/code/table presentation shaping
- `src/lib/markdown.ts` is a headings/TOC adapter only; `gray-matter` remains only for manual tooling under `tools/manual/**`.
- Worker diagnostics are now cache-backed and scheduled in the worker:
  - current file recomputes synchronously on open/update
  - dependent or config-triggered open files refresh asynchronously through a dirty-file queue
- Query-engine creation is now centered on a shared `IntelliSenseRequestContext`:
  - completion, definition, diagnostics, and semantic-token binding classification share the same include lookup, known-file lookup, reachable-open-doc view, and identifier resolver state
  - type/member/binding helpers now reuse request-local memo tables instead of rebuilding include-aware lookup state independently
- Diagnostics hot-path caches now reuse masked-line/semantic-line inputs per document version and reuse undefined-identifier candidate lookups within a run.
- Reachable-name cache keys now include source-hash/project-revision inputs so reconfigure/include-graph changes cannot serve stale visibility results.
- Validation completed:
  - `pnpm check:intellisense-v2`
  - `pnpm check`
  - `pnpm build`
  - `pnpm check:seo-indexability`

## Next Execution Point

1. Audit the built `dist/**` SEO/indexability surface beyond the current pass/fail guard, then decide whether sitemap eligibility, homepage metadata, docs structured data, or imported-note indexability need a fix tranche.
2. After the SEO audit scope is clear, plan a product-grade homepage renewal so `/` explains and sells `/ide` more convincingly than the current docs-shell gateway treatment.

---
updated: 2026-03-10
status: ready
---

# Current Plan

## Current State

- Public product surface is now authored docs plus `/ide*`.
- Public authored docs load through `src/content.config.ts` (`authoredDocs` / `docOverrides`) and render with `astro:content` `render()`.
- Public authored docs now accept both `.md` and `.mdx` while keeping canonical internal doc identity as `*.md`.
- `/ide/docs` help loads through the `ideHelpDocs` collection and preloads server-built compiled HTML in the IDE shell.
- Project-specific markdown behavior lives in shared Astro remark/rehype plugins:
  - public docs: leading body `h1` normalization and locale-aware internal doc-link rewriting
  - public docs + IDE help: mermaid/table/admonition presentation shaping, math, and standardized external-link handling
- Docs code fences now render through `astro-expressive-code` instead of the retired repo-local `highlight.js` wrapper path.
- Public docs/home now generate a `pagefind` search index at build time:
  - `DocsLayout.astro` marks indexable docs/home content with `data-pagefind-body`
  - `/ide*` and current `noindex` support surfaces emit `data-pagefind-ignore="all"`
- `/ide/docs` compiled help HTML is sanitized at the string-HTML boundary before it is serialized into `ViewerHelpCatalog`.
- `src/lib/markdown.ts` is a headings/TOC adapter only; `gray-matter` remains only for manual tooling under `tools/manual/**`.
- Search-facing docs/home SEO is now controlled by the shared route policy in `src/lib/seo-route-policy.mjs`:
  - indexable primary surfaces: `/`, `/en/`, Korean docs, English localized docs, and IDE code routes
  - buildable support surfaces: `/zh/`, `/ja/`, locale-fallback docs, and `book/imported/**` docs render `noindex` and stay out of sitemap output
- Indexable home/docs routes now emit route-level structured data:
  - home: `WebSite` + `WebPage`
  - docs: `WebPage` + `BreadcrumbList`
- Root and English home metadata and primary `h1` now frame the site as a `Unity Web Shader IDE` learning surface instead of a generic docs hub.
- Worker diagnostics are now cache-backed and scheduled in the worker:
  - current file recomputes synchronously on open/update
  - dependent or config-triggered open files refresh asynchronously through a dirty-file queue
- Query-engine creation is now centered on a shared `IntelliSenseRequestContext`:
  - completion, definition, diagnostics, and semantic-token binding classification share the same include lookup, known-file lookup, reachable-open-doc view, and identifier resolver state
  - type/member/binding helpers now reuse request-local memo tables instead of rebuilding include-aware lookup state independently
- IDE highlight settings now expose real external macro controls in the toolbar popover:
  - precise branch tracking remains default-off and now persists only through `sessionStorage`, so closing the tab resets it
  - inactive-branch semantic dimming and inactive branch-range dimming now default to on and persist through `localStorage`
  - when precise tracking is off, those two dimming toggles keep their stored state but become visually suspended and runtime-inactive until precise tracking is re-enabled
  - built-in preset bundles and per-macro toggles now persist through `localStorage` and sync into worker preprocessor state
  - the default highlight preset is now an engine baseline (`SHADER_API_D3D11`, `UNITY_UV_STARTS_AT_TOP`, `UNITY_REVERSED_Z`), while `None` remains as an explicit opt-out
  - `lit-default` now represents a richer opaque URP Lit baseline with cascaded main-light shadows plus common material features such as `_NORMALMAP`, `_EMISSION`, `_METALLICSPECGLOSSMAP`, `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A`, `_OCCLUSIONMAP`, and `_DETAIL_MULX2`
  - built-in macro coverage now spans forward/deferred, decal/DBuffer, reflection/lightmap, DOTS, motion-vector, and debug/editor keyword families
  - current-context macros are derived from the active `.shader` file, open dependent shader hosts, and known `#include_with_pragmas` helper keyword sources; they can be exported/imported as JSON
- Worker preprocess truth is now post-evaluation, include-aware, and descriptor-backed:
  - conditional directive lines (`#if/#elif/#else`) now share the same active/inactive truth as their selected branch body
  - preprocess state now keeps an active define descriptor table (`originFileId` included) alongside the compatibility `defines` set
  - include-derived defines can now flow from preloaded reachable include files back into downstream consumer-file branch checks
  - nested derived defines and selected conditional macro variants now ride the same truth model that semantic highlighting and diagnostics consume
  - hot paths now reuse immutable-by-convention composite summary snapshots, memoized define-table fingerprints, and worker-side reachable-source fingerprints so macro/precision reparses do less redundant work without changing branch truth
  - precise composite preprocess can now restore persisted snapshots from `IndexedDB` across reloads, but only for generated non-virtual files on exact fingerprint match; workspace/edit files and partial include-availability states bypass persisted restore/write and fall back to fresh compute
- Preprocess truth now has a dedicated canonical companion spec:
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
  - use it for branch-analysis flow, precision-mode behavior, active-define descriptor semantics, and inactive-branch visual-layer integration
- Highlight-analysis sync now has an explicit busy path:
  - toggling precision mode, changing presets, toggling macros, or importing macro JSON now reuses the standard loading popup immediately so toolbar actions provide visible feedback
  - precise-mode recompute continues to attach the recursive-visit progress counter, and popover controls stay disabled while sync is in flight
  - project-symbol hydration and highlight-analysis now render through an owner-scoped loading popup stack, so the two flows can coexist without racing to overwrite or hide a singleton popup
- Highlight settings now separate preprocess precision from visual dimming:
  - `전처리 정밀 추적` defaults to off and keeps fast local preprocess truth for immediate highlight refresh
  - include-aware composite preprocess, recursive-visit progress counting, and busy popup are used only when precision tracking is on
  - visual dimming is now split into two independent layers:
    - `비활성 전처리 및 동작 흐리게 표시`: semantic inactive token dimming
    - `비활성 브랜치 구간 흐리게 표시`: Monaco range decoration dimming for whole inactive regions, including lexical-only text
  - project-symbol loading and highlight-analysis loading now share the same spinner-based loading surface
- `pnpm check:intellisense-v2` now includes a runtime preprocess regression harness (`tools/check-intellisense-preprocess.mjs`) covering:
  - taken `#elif defined(...)` line truth
  - nested derived `#define` propagation
  - selected conditional macro variants such as `SAMPLE_SHADOWMASK`
  - include-derived define propagation across reachable include chains
  - cycle-safe include-aware composite preprocess evaluation
  - downstream semantic-token and diagnostics integration
- Diagnostics hot-path caches now reuse masked-line/semantic-line inputs per document version and reuse undefined-identifier candidate lookups within a run.
- Reachable-name cache keys now include source-hash/project-revision inputs so reconfigure/include-graph changes cannot serve stale visibility results.
- Validation completed:
  - `pnpm build`
  - `pnpm check:seo-indexability`
  - `pnpm check:intellisense-v2`
- Current validation gap:
  - `pnpm check` / `pnpm exec astro check` currently fail in this Windows environment during `astro sync` with `GenerateContentTypesError: spawn EPERM`, so reliable standalone Astro type/content verification is still pending.
  - Repro is now narrowed to environment-level Node child-process spawning:
    - direct shell `net use` works, but Node `child_process.exec/execFile` throws `spawn EPERM`
    - a standard Windows-only `vite.resolve.preserveSymlinks` attempt did not restore `astro check`
    - that same attempt also broke `astro build` with `Cannot find module 'html-escaper' imported from astro/dist/content/runtime.js`, so it was reverted

## Next Execution Point

1. Investigate the Windows `pnpm check` / `pnpm exec astro check` `astro sync` `spawn EPERM` failure so baseline validation is reliable again.
2. After validation is reliable, plan and implement the product-grade homepage renewal so `/` explains and sells `/ide` more convincingly than the current docs-shell gateway treatment.
3. After that, add explicit debug/runtime cache-disable switches for symbol caching and persisted precise preprocess snapshots so cold-path troubleshooting can be done safely without code edits, and so later UI controls have a stable internal contract to bind to.

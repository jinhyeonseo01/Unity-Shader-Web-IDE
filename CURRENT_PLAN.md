---
updated: 2026-03-11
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
  - `HomeLayout.astro` marks localized home-route content
  - `DocsLayout.astro` marks authored docs-route content
  - `/ide*` and current `noindex` support surfaces emit `data-pagefind-ignore="all"`
- `/ide/docs` compiled help HTML is sanitized at the string-HTML boundary before it is serialized into `ViewerHelpCatalog`.
- `src/lib/markdown.ts` is a headings/TOC adapter only; `gray-matter` remains only for manual tooling under `tools/manual/**`.
- Search-facing docs/home SEO is now controlled by the shared route policy in `src/lib/seo-route-policy.mjs`:
  - indexable primary surfaces: `/`, `/en/`, Korean docs, English localized docs, and IDE code routes
  - buildable support surfaces: `/zh/`, `/ja/`, locale-fallback docs, and `book/imported/**` docs render `noindex` and stay out of sitemap output
- Indexable home/docs routes now emit route-level structured data:
  - home: `WebSite` + `WebPage`
  - docs: `WebPage` + `BreadcrumbList`
- Localized home routes now render through `src/layouts/HomeLayout.astro` instead of `DocsLayout.astro`:
  - the home surface is now a dedicated product landing shell with no docs sidebar
  - `/ide` is the dominant CTA and the first fold now uses a horizontally scrollable captured `/ide*` gallery with synced localized captions/notes and a sharper, less gradient-heavy product-site presentation instead of the older two-card docs-shell gateway
- Localized home landing polish is now tuned for readability and cleaner product framing:
  - `HomeEntryGateway.astro` keeps the hero/nav copy localized across `ko/en/zh/ja`, with IDE-first home `h1` text still preserved for SEO
  - home-only typography now uses a more readable locale-aware stack, hero tags render as real chips, header/body type scale and panel spacing are more consistent, numbered step badges read like product UI instead of raw counters, and the `/ide*` preview is now a slimmer multi-shot gallery with synced captions instead of faux browser chrome
- SEO validation now treats `HomeLayout.astro` separately from `DocsLayout.astro` while keeping the IDE-entry CTA and IDE-first copy checks for home routes.
- Root and English home metadata and landing hero now frame the site as a `Unity Web Shader IDE` learning surface instead of a generic docs hub.
- Worker diagnostics are now cache-backed and scheduled in the worker:
  - current file recomputes synchronously on open/update
  - dependent or config-triggered open files refresh asynchronously through a dirty-file queue
- Query-engine creation is now centered on a shared `IntelliSenseRequestContext`:
  - completion, definition, diagnostics, and semantic-token binding classification share the same include lookup, known-file lookup, reachable-open-doc view, and identifier resolver state
  - type/member/binding helpers now reuse request-local memo tables instead of rebuilding include-aware lookup state independently
- IDE highlight settings now expose real external macro controls in the toolbar popover:
  - precise branch tracking now defaults to on and persists only through `sessionStorage`, so closing the tab resets it
  - preprocess-related toggles are grouped under a dedicated `전처리 추적 정확도 향상 모드` panel, with the two dimming controls rendered as subordinate options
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
- Interactive navigation and precise preprocess preparation are now split more aggressively:
  - interactive reads carry `documentSnapshot { source, version }` directly into the interactive worker instead of synchronously waiting on `prepareInteractiveFileRequest()`-style include preload + flush work
  - precise include-aware preprocess now runs in a dedicated `precise-analysis-worker` and is applied back into the Monaco-facing worker through `applyPrecisePreprocessSnapshot`
  - precise-mode `F12` / `Shift+F12` now gate on per-file readiness (`fast-ready`, `precise-pending`, `precise-ready`, `stale`) and show an accuracy popup only when navigation must wait for the precise snapshot
  - highlight settings now include a persisted `백그라운드 정밀 준비` toggle (default on) for automatic active-file warm-up after open/edit
- `src/scripts/shader-viewer-v2/bootstrap.ts` staged extraction wave is now complete:
  - the composition root is down to roughly 1.1k lines and no longer owns the editor/document lifecycle, Monaco registration, workbench/workspace controllers, or highlight/preprocess controller bodies directly
  - the next maintainability hotspots are the remaining startup-flow sequencing inside `bootstrap.ts` plus the still-large tranche-3 controller files
  - tranche 1 foundation extraction is now landed under `src/scripts/shader-viewer-v2/bootstrap/**`:
    - `constants.ts`
    - `settings.ts`
    - `routing.ts`
    - `runtime-state.ts`
    - `worker-clients.ts`
  - `mountSingle()` now reads more like a composition root for routing/settings resolution, runtime-state construction, initial worker sync, and controller creation
  - tranche 2 highlight/preprocess extraction is now landed under `src/scripts/shader-viewer-v2/bootstrap/**`:
    - `highlight-preprocess-controller.ts`
    - `highlight-preprocess-ui.ts`
    - `preprocess-analysis-controller.ts`
  - tranche 3 workbench/page/workspace extraction is now landed under `src/scripts/shader-viewer-v2/bootstrap/**`:
    - `workbench-controller.ts`
    - `workbench-pages-controller.ts`
    - `workspace-runtime-controller.ts`
  - tranche 4 editor/document + Monaco registration extraction is now landed under `src/scripts/shader-viewer-v2/bootstrap/**`:
    - `editor-document-controller.ts`
    - `monaco-registration-controller.ts`
  - `bootstrap.ts` no longer owns the busy popup path, precise preprocess task queue, precise navigation gate, inactive-branch range request/apply logic, highlight-settings UI binding/render implementation, workbench/files/docs/index/workspace controller bodies, or the editor/document + Monaco provider/command/listener implementation bodies directly
- Runtime flow tracing is now centrally wrapped for the modularized IDE runtime:
  - `src/scripts/shader-viewer-v2/runtime-trace.ts` is the single console-trace switch surface for bootstrap/controllers/worker-client flow logging
  - key bootstrap mount phases, worker init, LS request lifecycles, highlight preprocess orchestration, document sync/open flows, workbench/workspace actions, and Monaco interactive request entrypoints now emit structured `[shader-viewer-v2][trace]` records
  - the current debugging default is trace-on, with `svv2Trace` query-param override and `shader-viewer-v2.debug.runtimeTrace.v1` persisted override support
  - trace noise is now trimmed again after the precise `.shader` fix: routine payload reads no longer emit `load-file-payload`, and `snapshot-payload-fallback` is limited to active/tracked-file anomalies instead of every include preload
- Precise-mode definition navigation now re-syncs the active document snapshot into the interactive worker before applying a computed precise preprocess snapshot:
  - this prevents `applyPrecisePreprocessSnapshot` from being skipped on version/source-hash mismatch during `F12` / context-menu definition navigation after the user-visible precise wait path
  - interactive precise snapshot apply now validates against the live document source hash rather than ShaderLab router AST hashes, so `.shader` host navigation can complete under precise mode
  - definition tracing now also emits `definition-navigation-not-ready`, `definition-resolved`, `definition-no-target`, and `definition-navigate` runtime trace events
- Monaco model identity is now hardened behind a shared model registry helper:
  - `src/scripts/shader-viewer-v2/bootstrap/model-registry.ts` is now the only supported place for live-model lookup, URI-to-file reconciliation, and model disposal across extracted bootstrap controllers
  - `state.modelByFileId` / `state.modelFileIdByUri` are now treated as repairable caches, not an authoritative source of truth
  - the precise `.shader` navigation investigation showed that relying on raw map membership was too fragile once the runtime was split across multiple controllers
- Worker-client runtime traces now preserve nested `documentSnapshot.sourceLength` summaries correctly:
  - request-dispatch traces for snapshot-carrying interactive and precise-worker requests no longer falsely show `sourceLength: 0` when the payload was already normalized into `{ version, sourceLength }`
- The `triggerFileDownload` bootstrap regression introduced during tranche 4 wiring is fixed:
  - export/share/download controller deps now receive a restored bootstrap-local download helper again, so `/ide*` no longer fails during mount with `triggerFileDownload is not defined`
- File-open sequencing is open-first again:
  - file switches mount the Monaco model through a fast local preprocess/indexing path first
  - precise include-aware branch analysis for a newly opened file now runs as a background warm-up after the file is already visible, so reading and scrolling are not blocked by precise startup
- Highlight settings now separate preprocess precision from visual dimming:
  - `전처리 추적 정확도 향상 모드` now defaults to on; turning it off still restores the fast local preprocess truth path for immediate highlight refresh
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
- Local Astro validation contract:
  - Astro-facing local commands are now intentionally supported only on Node `22.12.0` or another Node `22.x` runtime satisfying `>=22.12.0 <23`.
  - `.nvmrc`, `.node-version`, `package.json` `engines.node`, and `tools/ensure-supported-astro-runtime.mjs` enforce that contract.
  - Unsupported runtimes now fail fast before Astro/Vite boot with a short toolchain message instead of surfacing the deeper Windows `astro sync` / `spawn EPERM` stack.

## Next Execution Point

1. Follow up after `bootstrap.ts` tranche 4 with startup-flow / worker-boot sequencing cleanup:
   - split the remaining `mountSingle()` startup body into explicit restore/init/register/open phases
   - reconsider whether worker boot/listener hookup deserves its own helper/controller surface
2. Use the new wrapped runtime trace to inspect remaining live IDE/runtime regressions before more structural edits:
   - verify `/ide*` boot, initial file open, definition navigation, and workspace/share flows in a browser session now that tracing is available centrally
   - decide whether the trace default should stay `on`, flip back to `off`, or move behind a more explicit debug-only switch after the current bug-hunting pass
   - keep the new high-signal policy: flow logs stay, noisy per-snapshot/per-lookup spam should not come back outside anomaly events
3. Run the second-pass split on the largest extracted controllers:
   - `workbench-pages-controller.ts`
   - `workspace-runtime-controller.ts`
4. After the controller boundaries settle, do the deferred structure/flow follow-up:
   - canonical spec refresh for the modularized `bootstrap/**` runtime
5. Once the bootstrap-derived surfaces settle, revisit the next modularization candidate:
   - `worker/ls-worker.ts`
   - parser/preprocess internals
   - data-heavy UI resources (`i18n.ts`, `layout.ts`, `symbol-index-loader.ts`)
7. Treat Node 24 Astro compatibility as an optional later compatibility tranche, not an active blocker:
   - keep the current Node 22 local-toolchain contract unless broader support becomes worth the maintenance cost

# DECISIONS

## 2026-06-22 - Package shader source and file SEO must be generated from the current Unity/URP baseline

- Status: Accepted
- Context: the IDE is now the canonical product surface, but Google-facing shader file URLs must expose real source text and must stay synchronized with the Unity package sources users are learning from. The previous generation flow could carry forward stale bootstrap payloads even when `Packages/**` had moved to a newer Unity/URP baseline.
- Decision:
  - update the Core package baseline to Unity 6000.5 / URP 17.5 alongside the existing URP package baseline
  - regenerate the public shader viewer index under a versioned `urp-17.5.0` output path
  - refresh package-backed file payloads from the local `Packages/com.unity.render-pipelines.*` source trees before generating viewer manifests and semantic indexes
  - keep root locale routes (`/`, `/en/`, `/zh/`, `/ja/`) as canonical IDE code surfaces and keep `/ide/` locale routes as noindex compatibility routes that canonicalize back to those roots
  - percent-encode `<CORE>` / `<URP>` file IDs in server-rendered data attributes and decode them during IDE startup
  - require SEO checks to validate html language, `og:locale`, hreflang/x-default behavior, sitemap coverage, structured data, IDE auto-open metadata, and crawlable `<pre><code>` source for every shader file URL
- Consequences:
  - crawlers receive stable path-based file URLs with indexable source code, while users land in the live IDE with the requested tab open
  - package updates now require regenerating the viewer index so source payloads, semantic references, docs, and SEO routes move together
  - compatibility `/ide/` pages avoid competing with canonical root IDE URLs in search results

## 2026-06-22 - Shader-file search entries boot the IDE and carry crawlable source HTML

- Status: Accepted
- Context: the site is now IDE-first, and external search results for individual Unity shader files should not land on a separate static code page that feels disconnected from the product. At the same time, crawlers need real server-rendered source text rather than client-only Monaco state.
- Decision:
  - promote localized roots (`/`, `/en/`, `/zh/`, `/ja/`) to the canonical IDE code surfaces
  - keep `/ide*` as the utility/compatibility IDE route family
  - generate default-locale file-level entry pages under `/ide/files/**` from the `viewer-v2` manifest
  - render the normal IDE shell on those pages and auto-open the matching tab via `data-file-id` plus `data-initial-auto-open="true"`
  - include the complete source in server-rendered `<pre><code>` HTML with `SoftwareSourceCode` structured data for external indexing
  - keep those pages out of Pagefind with `data-pagefind-ignore="all"` so internal search does not ingest hundreds of large source pages
  - remove roadmap-oriented links from the primary home/IDE support surfaces so the visible path is IDE, file search, Index/Graph/Documents, and Workspaces
  - once the client IDE boots from a file entry, normalize the visible runtime URL to `/?file=<manifest fileId>` and prefer that entry file over restored tabs
- Consequences:
  - Google-facing file URLs can be indexed by file contents while users still arrive in the live IDE with the selected file tab open
  - `/?file=...` becomes the default runtime/share deep-link shape, while canonical searchable file URLs remain path-based `/ide/files/**`
  - SEO validation must compare sitemap output against current manifest files and assert both IDE auto-open markers and crawlable source blocks

## 2026-03-23 - IDE embeds are code-only, readonly-by-default, and only `/ide/workspaces` may opt into editable mode

- Status: Accepted
- Context: the new embed feature needs to let users paste the IDE code surface into other sites without exposing the full workbench chrome or inventing a second sharing backend. At the same time, generated viewer files and virtual workspaces do not have the same editability or persistence guarantees, so one symmetric embed policy across every `/ide*` page would either leak too much UI or imply editing support where it is not actually owned.
- Decision:
  - expose embed entry through the public query contract:
    - `embed=code`
    - `embedMode=readonly|editable`
    - optional `startLine` / `endLine` for selection-based code-range embeds
  - keep copied toolbar snippets readonly by default and emit them as ready-to-paste `<iframe>` HTML rather than plain URLs
  - when the Monaco editor has a non-empty selection, `Copy Embed` should derive `startLine` / `endLine` from that selection instead of always copying only the broader file-level view
  - copied iframe height should be estimated from the visible code line span at copy time, then clamped to a bounded window so the pasted embed stays readable without growing unbounded
  - scope the embed shell to the code surface only:
    - hide topbar, feature nav, files/outline, toolbar, tab strip, footer, and non-code pages when `embed=code`
    - ignore embed mode for `index`, `graph`, and `docs` instead of mutating those routes into a partial-code shell
    - if `startLine` and `endLine` are present, clamp them to the current model and hide lines outside that span so the iframe shows only the requested code block
  - let generated viewer `/ide/` embeds stay readonly even if `embedMode=editable` is requested
  - honor `embedMode=editable` only on `/ide/workspaces`, where the active code surface is backed by the user's own virtual workspace state
  - reuse the existing deep-link/share payload rules:
    - generated viewer embeds keep `file/line/col`
    - workspace embeds keep the compressed `svws` snapshot plus active file state
  - keep oversized workspace embeds copyable, but surface a soft `Export ZIP` recommendation once the iframe string exceeds `7000` characters
  - resolve embed state during SSR and emit it on the root dataset so iframe entry does not flash the full IDE shell before hydration
- Consequences:
  - the public embed contract stays small and explicit instead of introducing a second saved-share backend
  - copied snippets are predictable and safe to paste because they always start readonly
  - `/ide/workspaces` remains the only route where embed editing is meaningful, while generated viewer embeds keep the stronger readonly guarantee
  - non-code pages and code-less states such as `Quick Start` or empty workspaces do not pretend to support embeddable code, so the UI must keep `Copy Embed` disabled there with localized guidance
  - deployment/header policy still needs separate verification if any environment blocks iframe rendering through framing headers


## 2026-03-23 - Code/edit routes opened inside an iframe should auto-enter the readonly code-only shell even without explicit embed params

- Status: Accepted
- Context: explicit `embed=code` links already render the correct stripped-down shell, but real-world external embeds can still arrive as plain `/ide` or `/ide/workspaces` iframe URLs. In that case the page could briefly or permanently show topbar/files/toolbar chrome that is meaningless inside a small embedded viewport, which is exactly the opposite of the intended embed experience.
- Decision:
  - keep the public explicit query contract unchanged:
    - `embed=code`
    - `embedMode=readonly|editable`
    - optional `startLine` / `endLine`
  - add an automatic fallback only for route-owned `code` / `edit` pages:
    - if the page is opened inside an iframe and no explicit embed query already activated code embed, promote the shell to readonly code-only embed before bootstrap
    - explicit `embed=code` still wins over the fallback
    - explicit `embedMode=editable` on `/ide/workspaces` must keep working and must not be downgraded by the fallback
  - keep non-code routes (`index`, `graph`, `docs`) out of this fallback so the iframe heuristic does not silently mutate unrelated page contracts
- Consequences:
  - externally embedded code/workspace pages now default to the intended stripped-down code surface even when the embedding site uses a plain iframe URL
  - the first paint and the hydrated runtime stay aligned because both CSS and the root dataset move onto the same readonly code-only shell
  - full workbench-in-iframe behavior is no longer the default for plain `/ide` and `/ide/workspaces` iframe entry; explicit embed/query choices remain the supported way to request alternate behavior


## 2026-03-21 - Embedded ShaderLab HLSL keeps the same annotated-declaration interactive contract as standalone `.hlsl`

- Status: Accepted
- Context: interactive member completion already worked for many external `.hlsl` structs, but same-file ShaderLab `HLSLINCLUDE` declarations with annotated fields such as `float4 positionCS : SV_POSITION;` or `float4 tint : packoffset(c0);` could fall off the parser/completion path. That made embedded `.shader` authoring feel inconsistent even though the underlying HLSL declaration was semantically the same.
- Decision:
  - parse annotated struct/cbuffer declarators into ordinary field symbols instead of treating their trailing annotation as a parse failure
  - keep annotation-slot completion aware of both system semantics and declaration-specific helpers where relevant
  - prefer the exact declaration symbol under the cursor before generic context filtering, including declarations that originate inside embedded ShaderLab HLSL blocks
- Consequences:
  - same-file ShaderLab `HLSLINCLUDE` / `HLSLPROGRAM` blocks now participate in member completion and declaration hover/F12 with the same expectations as standalone `.hlsl`
  - future parser or interactive-refactor work should preserve that embedded-vs-standalone parity instead of letting annotated embedded declarations silently drop out of the symbol graph

## 2026-03-21 - Undefined-symbol diagnostics stay declaration-aware and semantic-annotation-aware

- Status: Accepted
- Context: the existing red-squiggle path was intended to flag truly unresolved identifiers, but fallback parsing gaps and token-only scanning could still treat direct declaration names or semantic-style colon annotations as ordinary identifier uses. That made valid HLSL such as `struct StarterVaryings` or `half fogFactor : TEXCOORD4;` vulnerable to false `SEMANTIC_UNDEFINED_SYMBOL` markers even though the names are part of the declaration surface, not unresolved references.
- Decision:
  - keep `SEMANTIC_UNDEFINED_SYMBOL` focused on true unresolved identifier uses
  - supplement parser-owned declaration positions with line-local syntax hints for direct declaration names (`struct`, `cbuffer`, function, parameter, local-variable, and field declarators)
  - treat semantic-style colon annotations such as `: TEXCOORD4` and `: SV_Target` as explicit non-diagnostic positions
  - keep true unknown identifiers on the normal undefined-symbol path
- Consequences:
  - direct declaration names no longer depend entirely on fallback parser `definitionPos` quality to avoid false red squiggles
  - system/value semantics stay outside undefined-symbol diagnostics even when they are not ordinary identifiers in the symbol graph
  - future diagnostics/refactor work should preserve this declaration-aware / annotation-aware contract instead of reintroducing raw token-only undefined checks

## 2026-03-20 - Pass / Program keeps auto infer as the default while remaining editable

- Status: Accepted
- Context: the detailed analyzer settings should still prefer auto inference, but users need to be able to switch to a specific block or `모두 포함으로 취급` from the same dropdown even after a unique auto match.
- Decision:
  - keep `자동 추론` as the default selector value
  - keep the pass/program dropdown enabled whenever the chosen host exposes matching block choices
  - expose explicit block picks and the include-all union mode from the same selector instead of hiding them after auto resolution
- Consequences:
  - auto inference remains the default, not the only path
  - users can pivot to a manual block or all-matches view without first clearing host settings
  - the spec, docs, and implementation now agree on an auto-by-default but still editable selector

## 2026-03-20 - Inactive semantic dimming now defaults off, with branch-range dimming kept independent

- Status: Accepted
- Context: the user requested the `비활성 전처리 및 동작 흐리게 표시` control to start disabled on fresh sessions.
- Decision:
  - set the default semantic inactive dimming state to `false`
  - keep inactive branch-range dimming as a separate persisted toggle with its own default
  - preserve existing stored preferences for returning users
- Consequences:
  - new sessions start with the semantic inactive overlay off
  - users can still opt in persistently
  - the spec, current plan, and changelog now match the implementation

## 2026-03-20 - `/ide/workspaces` persists and restores only virtual workspace files

- Status: Accepted
- Context: recent-history and query-param restore had correctly grown into page-scoped workbench continuity, but `edit` was still inheriting viewer-file restore behavior from the code page. That let generated viewer files such as `ACES.hlsl` reopen on `/ide/workspaces` even when the user had not explicitly requested a file and the intended workspace state was "no file open".
- Decision:
  - keep `code` and `edit` restore behavior intentionally asymmetric
  - `code` may restore generated tabs and may fall back to `Quick Start` when there is no explicit file and no restorable tab
  - `edit` restores only `virtual:` workspace tabs from recent-history/session state
  - `edit` URL sync preserves `?file=` only for `virtual:` workspace files and removes non-virtual generated file ids
  - when `edit` has no explicit virtual target and no restorable virtual tab, it must stay file-less rather than auto-opening a generated viewer file
- Consequences:
  - workspace entry now preserves the intentional "no file open" state instead of drifting into a viewer-file session
  - generated viewer files remain a code-page concern, while workspaces stay scoped to virtual workspace ownership
  - future startup/session restore changes should preserve that page-level ownership split instead of sharing one generic restorable-file rule

## 2026-03-20 - `/ide/workspaces` now keeps a named collection of virtual workspace snapshots

- Status: Accepted
- Context: the Workspaces Files panel now exposes a named workspace switcher, and the persistence layer now stores multiple virtual-workspace snapshots under one version-scoped collection instead of only a single serialized workspace.
- Decision:
  - keep the `edit` page workspace selector as the active-workspace switcher/create entrypoint
  - switching a workspace saves the current active snapshot before restoring the target snapshot
  - creating a workspace starts a fresh snapshot in the same collection
  - renaming a workspace updates only the target snapshot name and keeps the rest of the collection intact
  - deleting the active workspace removes only that snapshot, then falls back to another saved workspace so the collection never becomes empty
  - active-workspace reset clears only the current snapshot and preserves the other saved workspaces in the collection
- Consequences:
  - named workspaces can survive reloads and be revisited from the Files-panel selector
  - workspace reset no longer wipes unrelated saved workspaces, so the current runtime behaves like a collection of editable snapshots
  - the Files header now keeps workspace controls visually separate from file-level create / ZIP actions
  - explicit workspace delete/remove UX now exists, so collection cleanup no longer depends on a full reset

## 2026-03-20 - Workspace `.shader` starters stay specialized: forward is the default, while UI/fullscreen/particles get dedicated templates

- Status: Accepted
- Context: Unity `6000.3` / URP `17.3.0` uses materially different shader contracts for ordinary forward materials, uGUI `Image` rendering, fullscreen blit/post-processing passes, and URP particles. Keeping one generic `.shader` starter for all of them would teach the wrong structure, especially for Canvas UI where the real contract is driven by `CanvasRenderer`, `Mask` / `RectMask2D`, stencil, UI clip rect, and alpha-clip handling rather than `UniversalForward`.
- Decision:
  - keep the default `.shader` workspace starter focused on the ordinary forward/material baseline
  - add dedicated `.shader` starters for:
    - uGUI `Image` / Canvas UI
    - URP fullscreen blit / post FX
    - URP particles unlit
  - make the UI starter follow the UI-specific ShaderLab/HLSL contract:
    - `Stencil`
    - `ZTest [unity_GUIZTestMode]`
    - `UNITY_UI_CLIP_RECT`
    - `UNITY_UI_ALPHACLIP`
    - premultiplied-alpha output
  - make the fullscreen starter follow the current URP full-screen pass contract around `_BlitTexture`, `_BlitScaleBias`, and full-screen triangle helpers
  - make the particles starter follow the vendored URP `ParticlesUnlit` pass/include structure
  - keep `UniversalGBuffer`, `MotionVectors` / `XRMotionVectors`, and `Universal2D` out of the default forward starter unless the specific shader/runtime need justifies adding them
- Consequences:
  - new workspace files now start from a shader structure that matches the actual Unity/URP subsystem they target instead of a misleading one-size-fits-all stub
  - Canvas UI learning flows now steer toward the correct UI shader contract instead of implying that a Lit/forward template is the right baseline for `Image`
  - the forward starter stays simpler and more reviewable because specialized passes no longer accumulate there by default
  - workspace docs, localized template labels, and runtime specs must keep that starter split explicit as the supported contract

## 2026-03-14 - Clean deploys must rebuild viewer-v2 from flat bootstrap payloads, not from previously published build subtrees

- Status: Accepted
- Context: deployed `/ide/` could boot its shell while still showing an empty file list because `viewer-v2/manifest.json` existed but had been regenerated with `files: []`. The generator had been treating the previous live manifest and its advertised `viewer-v2/builds/<build>/files/*.json` payloads as the iteration source for the next publish. On clean deploy infrastructure those build subtrees may not exist yet, so generation could silently skip every file and still emit a new manifest URL.
- Decision:
  - make flat-root `viewer-v2/files/*.json` the canonical bootstrap source for file enumeration
  - treat flat-root `viewer-v2/domains/**`, `types/**`, and `bindings/**` as clean-rebuild bootstrap inputs whenever the current build subtree is unavailable
  - keep `viewer-v2/builds/**` as publish output and reusable cache only, not as a clean-deploy prerequisite
  - rebuild `includeGraph` from bootstrap file payload source content instead of copying it from the previous live manifest
  - fail generation immediately if bootstrap inputs are missing or if the resulting manifest would publish `files.length === 0`
  - keep a synthetic clean-deploy regression check in `pnpm check:intellisense-v2` that removes `viewer-v2/builds/**` from a temp tree and proves regeneration still yields non-empty manifest/domain/type/binding output
- Consequences:
  - clean deploys no longer depend on a previously published build subtree being present in the workspace or CI filesystem
  - `manifest.json` returning `200` is no longer enough evidence of a healthy IDE payload; manifest contents stay part of the deployment contract
  - build failures now surface missing bootstrap inputs early instead of publishing an apparently healthy but empty IDE dataset

## 2026-03-14 - All public IDE workbench routes are sitemap-eligible, but the code route remains the dominant app surface

- Status: Accepted
- Context: the earlier SEO hardening intentionally kept `/ide/workspaces`, `/ide/index`, `/ide/graph`, and `/ide/docs` self-canonical yet outside sitemap output. That kept discovery tightly focused on `/ide`, but it also under-advertised public utility pages that now have stable route contracts, distinct SEO descriptions, and meaningful standalone search intent such as workspace editing, symbol-index search, graph exploration, and IDE help.
- Decision:
  - keep `/ide*` as the only public IDE route family
  - keep `/ide/` as the primary IDE discovery/app route and the only IDE surface that emits `WebApplication` structured data
  - make all public IDE workbench routes (`code`, `workspaces`, `index`, `graph`, `docs`, plus locale variants) sitemap-eligible through the shared route policy
  - keep secondary workbench pages on lighter `WebPage` + `BreadcrumbList` structured data and page-specific SEO descriptions so they do not pretend to be the same app entry as `/ide/`
- Consequences:
  - sitemap output now advertises stable public IDE utility pages instead of hiding them behind only internal navigation
  - post-build SEO verification must validate structured-data expectations for every sitemap-backed IDE page, not only the code route
  - `/ide/` remains the strongest discovery/canonical app signal even though utility routes are now crawlable discovery surfaces

## 2026-03-14 - ACES wrap-up comparisons now distinguish visible strict attach latency from full semantic-token worker cost

- Status: Accepted
- Context: the wrap-up plan initially treated the old ACES `visible-presentation-semantic-ready` band (`29.6s - 30.4s`) as the direct comparison point after the installed-project-snapshot and diagnostics-snapshot-id slices. A fresh `3`-run browser pass on `http://localhost:4321/ide/?svv2Trace=1&file=%3CCORE%3E%2FShaderLibrary%2FACES.hlsl` showed that the visible event now arrives much later in the flow and measures only the strict visible attach delta (`3214.4ms` median), while the single post-install ACES `ls-worker semantic-token-phase` sequence still takes about `42.9s - 45.9s` to reach `semantic-expensive-classification-ready`.
- Decision:
  - stop treating `visible-presentation-semantic-ready.semanticElapsedMs` as the canonical full cold-open ACES semantic baseline
  - keep logging that value as a user-facing visible strict attach latency signal
  - treat the single post-install ACES `ls-worker semantic-token-phase` sequence as the comparable semantic-cost baseline for future cold-open analysis
  - do not reopen semantic-token micro-cache cuts until that worker-duration baseline and the surrounding coarse semantic-request lifecycle/orchestration story are understood
- Consequences:
  - future ACES follow-ups must compare like-for-like measurements instead of mixing visible attach timing with full worker duration
  - the next performance tranche is measurement/orchestration-centered, not a public API/schema change
  - the already closed docs-warning, queue-fairness, symbol-identity, and precise-worker branches stay closed unless a fresh repro independently justifies reopening one

## 2026-03-14 - Workbench recent history is preserved across pages, but any mismatch must evaporate the cache

- Status: Accepted
- Context: the IDE already had per-page editor `sessionStorage` snapshots for `code` / `edit`, but that was too narrow for the actual workbench workflow and too easy to leave stale when files or docs no longer matched persisted references. The new requirement was to preserve the last meaningful workbench state across tabs, graph/docs/index surfaces, expose a manual clear action in detailed settings, and avoid the bad UX where a just-cleared cache silently reappears on passive unload.
- Decision:
  - keep per-page editor session snapshots for `code` / `edit`
  - add a version-scoped `localStorage` recent-history snapshot for the active workbench surfaces:
    - `code` / `edit`: tabs, active tab, cursor history
    - `graph`: selected root file plus settings-overlay snapshot
    - `docs`: active help doc
    - `index`: query + kind filter
  - on startup, explicit deep-link/workspace-share/help-doc location still wins for the current page
  - graph page memory is independent enough that startup should always prime preserved graph root/settings into the graph host dataset before current-page restore decisions
  - any schema failure or missing-file/doc mismatch in recent history must clear the persisted recent-history snapshot immediately
  - mismatched editor session snapshots must also clear themselves automatically
  - manual `최근 기록 보존 > 기록 삭제` must clear recent history and editor session snapshots, then suspend passive repersistence until the next explicit state-changing write resumes it
  - page memories stay independent: ordinary editor file opens must not overwrite the graph root history
- Consequences:
  - workbench continuity now survives reload/navigation across more than just the editor pages
  - graph root/settings can survive reloads without being re-bound to the currently open editor file
  - stale persisted history no longer lingers after file/doc/workspace mismatch; it self-evaporates instead of repeatedly restoring broken state
  - manual clear behaves like a real cache eviction rather than a momentary wipe that passive unload immediately recreates

## 2026-03-14 - IDE help docs must load through explicit locale globs, and duplicate localized doc ids are fatal

- Status: Accepted
- Context: `pnpm exec astro check` reintroduced duplicated content-id warnings for the localized `workspace-files.md` IDE help docs. The current `/ide/docs` surface already depends on locale-mirrored doc ids, server-preloaded `ViewerHelpCatalog`, and sanitized compiled HTML, so hiding the symptom by renaming a doc id or route would have broken the current help-doc contract rather than fixing the loader path.
- Decision:
  - keep the current localized help-doc id contract as `locale/docId`
  - load `ideHelpDocs` through explicit locale-scoped markdown patterns:
    - `ko/*.md`
    - `en/*.md`
    - `zh/*.md`
    - `ja/*.md`
  - keep `src/scripts/shader-viewer-v2/docs/help-docs.ts` on the same locale-scoped module glob boundary
  - treat duplicate `locale/docId` entries as a hard error in the catalog builder instead of silently overwriting one localized document
- Consequences:
  - `/ide/docs` keeps the same routes, doc ids, and `ViewerHelpCatalog` wire shape
  - localized help-doc content loading is deterministic and no longer depends on a broad recursive markdown glob that can reintroduce duplicate content ids silently

## 2026-03-14 - Visible convergence progress is a main-thread stage layer on the existing popup cards

- Status: Accepted
- Context: the popup task-pool model was already correct, but visible current-file convergence still read as a coarse “analyzing...” message even after the code had passed meaningful boundaries such as precise root readiness, strict root readiness, semantic-token preparation, and inactive-range application. Adding a second popup owner or new subcard structure would have fought the existing task-pool design and risked reintroducing popup ownership drift.
- Decision:
  - keep the current popup card structure and preset ids unchanged
  - add a small main-thread visible convergence stage state for the current visible file only
  - stable stage ids are:
    - `precise-root-ready`
    - `strict-root-ready`
    - `visible-presentation-commit`
    - `semantic-tokens`
    - `inactive-ranges`
    - `semantic-ready`
  - let the queued `preprocess-analysis` card reuse that detail when worker coarse stage detail is absent
  - let the visible semantic card reuse the same detail during `commit-visible`
  - clear stage state immediately on file switch or visible-epoch replacement so background continuation cannot leak stale current-file wording into the next file
- Consequences:
  - long-running current-file convergence now stays readable without changing LS protocol shape or popup ownership structure
  - worker `highlightAnalysisProgress.stageId` remains the coarse preprocess stage channel, while current-file fine-grained convergence stays a main-thread presentation concern

## 2026-03-14 - Workspace starter templates keep the current extension set, and `.urtshader` is an HLSL-style Unified RT wrapper

- Status: Accepted
- Context: after the Unity 6 / URP 17.3 workspace starter refresh, only `.shader` and `.hlsl` had been reviewed in depth. The remaining supported extensions still needed an explicit keep/remove decision and better starter intent. The audit showed that `.hlsli`, `.cginc`, `.compute`, and `.urtshader` all still map to real repo or Unity workflows, while `.urtshader` in particular was incorrectly treated like a ShaderLab mini-shader even though the vendored URP files use it as a tiny HLSL-oriented Unified RT wrapper.
- Decision:
  - keep the current supported workspace extension set:
    - `.hlsl`
    - `.hlsli`
    - `.cginc`
    - `.compute`
    - `.shader`
    - `.urtshader`
    - `.txt`
  - do not remove any of those formats without fresh evidence that the runtime and vendored package surface no longer use them
  - treat workspace `.urtshader` files as HLSL-language documents rather than ShaderLab documents
  - make `.urtshader` starters follow the real Unified RT wrapper shape:
    - `#pragma only_renderers`
    - `UNIFIED_RT_GROUP_SIZE_*`
    - `UNIFIED_RT_RAYGEN_FUNC`
    - sibling `.hlsl` include
  - keep `.hlsli` / `.cginc` starters as include-guarded helper skeletons, `.compute` as a practical minimal kernel sample, and `.txt` intentionally empty
- Consequences:
  - users keep the currently useful workspace formats instead of losing niche-but-real ones such as `.urtshader` or `.cginc`
  - new `.urtshader` workspace files now look like the vendored Unity 6 / URP 17.3 wrapper files and go through the HLSL language path
  - new `.txt` files no longer insert a memo stub, so plain notes start blank

## 2026-03-14 - Callable default parameters are trailing arity ranges, not exact-count mismatches

- Status: Accepted
- Context: vendored Unity/URP signatures such as `float3 TransformObjectToWorldNormal(float3 normalOS, bool doNormalize = true)` are routinely called with one argument, but the current runtime still interpreted callable signatures as exact parameter counts for overload ranking, diagnostics, parser fallback, and expression-typing call scoring. That made valid default-parameter callsites look broken and also risked cross-feature disagreement when overload choice, hover/F12, signature help, and diagnostics did not share the same default-aware callable rule.
- Decision:
  - interpret trailing defaulted parameters as an accepted argument-count range instead of one exact arity
  - only a contiguous trailing defaulted suffix may be omitted; middle-parameter skipping remains unsupported
  - keep variadic semantics unchanged except that lower-bound acceptance now uses the same `minRequiredArgCount` model
  - keep the shared callable-ranking core as the single source of truth for:
    - signature parsing
    - accepted arity range derivation
    - type-compatibility scoring
    - late default-consumption tie-breaks
    - same-line fallback call evidence
  - among arity-valid overloads, keep `strongMismatch -> unknownEvidence -> numericConversionCost` ahead of exact/default preference, and treat default consumption only as a late tie-break before scope/locality
- Consequences:
  - valid one-argument calls against signatures with trailing defaults no longer emit false argument-count diagnostics
  - hover, definition, references, signature help, parser fallback `resolvedOverloadKey`, and expression-type call scoring now follow one default-aware callable rule instead of partially drifting
  - signature labels remain unchanged and still display the declared default initializer text such as `= true`

## 2026-03-14 - Workspace file creation collisions must auto-suffix, and workspace file-set mutations are include-graph refresh boundaries

- Status: Accepted
- Context: workspace create-file still failed on exact same-folder filename + extension collisions even though copy/move/rename already resolved those cases by suffixing. The red-squiggle-on-new-template regression also showed that some workspace mutation paths were persisting/opening files before the virtual include graph had been fully rebuilt and resynced to the workers, so a refresh could appear to "fix" the file even though the runtime had already finished the visible open path. At the same time, the starter `.shader` / `.hlsl` templates still needed to be reviewed against the vendored URP `17.3.0` package under Unity `6000.3`.
- Decision:
  - create-file collisions in the same folder for the same filename + extension now resolve by appending `_N` through the shared virtual-workspace unique-path helper instead of returning a duplicate-path failure
  - any workspace mutation that changes virtual file content, path, or file-set membership must rebuild all virtual include edges and sync the include graph to both workers before auto-open, diagnostics, or semantic highlighting continue
  - keep starter templates aligned with the vendored Unity 6 / URP 17.3 package source:
    - `.shader`: forward-only baseline using `UniversalForwardOnly`, `DepthOnly`, `DepthNormalsOnly`, `_CLUSTER_LIGHT_LOOP`, and built-in helper passes
    - `.hlsl`: `Core.hlsl` + `Lighting.hlsl` baseline with a main-light helper based on `GetMainLight(TransformWorldToShadowCoord(...))`
- Consequences:
  - creating `Assets/Foo.hlsl` repeatedly now yields `Foo.hlsl`, `Foo_1.hlsl`, `Foo_2.hlsl`, ... without user intervention
  - new/localized/imported/renamed/moved/copied/reset workspace files no longer rely on a browser refresh to make the worker include graph catch up with the currently visible virtual file set
  - the default workspace starter stays intentionally smaller than full URP Lit parity, but it now matches current pass names/keywords and avoids deprecated forward-plus assumptions

## 2026-03-13 - Workspace dialogs are reusable modal flows and workspace bridge payloads must prefer live editor source

- Status: Accepted
- Context: workspace mutations still depended on browser-native prompt/confirm/alert UX, while the workspace bridge parity audit showed that unopened/static virtual payload reads could drift behind the live editor if bridge candidate resolution only looked at persisted workspace state.
- Decision:
  - move workspace create/rename/delete/reset/import-extension flows onto one reusable modal-backed dialog system behind `workspace/file-prompts.ts`
  - keep dialog invocation behind stable facades instead of letting runtime mutations call browser-native prompts directly
  - require virtual workspace payload reads used by bridge/static snapshot flows to prefer:
    - live Monaco model
    - session snapshot
    - persisted workspace state
  - keep workspace diagnostics/highlighting/hover/F12 on the same worker-owned shared semantic core as non-workspace files; no workspace-only diagnostics or bridge exception lane
- Consequences:
  - workspace mutation UX stays visually consistent with the VS-dark IDE shell instead of switching to browser-native dialogs
  - workspace `.shader` host bridge resolution no longer drifts behind the currently edited virtual host source
  - diagnostics, semantic highlighting, and interactive queries on workspace virtual files now stay aligned because they all depend on the same live virtual payload precedence and shared worker semantics

## 2026-03-14 - Visible semantic requests use an explicit lifecycle, and settled requests are terminal state

- Status: Accepted
- Context: current visible semantic-token requests are presentation-owned and may be demoted to background continuation on file switch so reusable in-flight work can finish without blocking the new file. The stuck-popup bug showed that those lifecycle rules were too implicit and too spread across controller branches: a settled request was still eligible for that demotion path, which let file switch / `F12` navigation revive a completed semantic popup card even though no async work remained to dismiss it.
- Decision:
  - model the lane explicitly as request identity + descriptor + lifecycle instead of letting controller branches mutate ad-hoc request state
  - keep lifecycle transitions in `preprocess-presentation-state.ts`, including request creation, mismatch comparison, fast-visible -> commit-visible upgrade, settle, background demotion/reuse, and visible-owner identity rebind
  - track whether a visible semantic request is `pending` or `settled`
  - allow a settled current visible request to remain attached only until the final visible presentation commit is installed, then clear it back to idle instead of leaving a completed visible owner behind
  - allow only still-pending requests to move into `backgroundSemanticTokenRequestStateByFileId`
  - clear settled requests on detach instead of reclassifying them as background continuation
  - refuse to reuse a settled background request when a file becomes visible again
  - keep the reader-oriented lifecycle diagram in `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md` aligned with those helper-owned transitions
- Consequences:
  - request flow is now auditable as one state machine instead of being reconstructed from scattered controller branches
  - popup/task state now reflects real in-flight semantic work only
  - file switch and definition navigation no longer resurrect completed semantic popup cards
  - first-entry/reload current-file convergence also clears its popup-owning semantic request state as soon as the final visible commit lands
  - current visible semantic request reuse remains intact for the active file while the request is still live or while its settled result is still intentionally retained on the same visible owner
  - future changes to this lane should extend the helper/state-machine path first instead of adding new controller-local transition rules

## 2026-03-13 - Loading popup state is a preset-backed task pool, not a singleton owner card

- Status: Accepted
- Context: runtime loading feedback had drifted into a too-narrow owner model where `project-symbols` and `preprocess-analysis` each effectively owned one card. That was enough for explicit busy syncs, but it underrepresented real async work once background current-file precise warm-up and strict follow-up also mattered for semantic highlighting quality. The result was that background highlight convergence could still be running while no popup card was visible.
- Decision:
  - keep the existing visual popup stack surface and localized copy model
  - change `viewer/loading-status.ts` to accept popup task ids plus preset ids, while retaining legacy owner helpers as compatibility wrappers
  - let async subsystems contribute their own stack entries by task id:
    - project symbol hydration
    - explicit highlight busy syncs
    - visible current-file precise warm-up/follow-up
  - treat popup presets (`project-symbols`, `preprocess-analysis`, `precise-navigation`) as presentation defaults, not ownership boundaries
- Consequences:
  - popup state now matches actual async runtime work more closely instead of serializing everything through one owner card
  - background current-file highlight convergence can become visible without adding another hard-coded popup lane
  - future async work can join the stack by task id + preset instead of adding another singleton owner contract

## 2026-03-13 - Runtime specs are split into reader-oriented flows and contract-oriented companions

- Status: Accepted
- Context: the recent Shader Viewer/runtime work left `INTELLISENSE_V2_SPEC.md` accurate but increasingly hard to use as the first learning document because lifecycle walkthroughs, ownership maps, and low-level contracts were all accumulating in one place. That made the specs comprehensive but less effective as a way to quickly understand the project's actual runtime behavior.
- Decision:
  - keep `INTELLISENSE_V2_SPEC.md` as the main contract document for ownership boundaries, route surface, schema/RPC, highlighting policy, and invariants
  - add `INTELLISENSE_RUNTIME_FLOWS.md` as the reader-oriented lifecycle companion for startup, file-open, live update, visible presentation, and interactive request flow
  - keep `PREPROCESS_TRUTH_SPEC.md` as the preprocess-specific companion instead of merging it back into the main runtime spec
  - make `SPEC_INDEX.md` explicitly guide readers through `structure -> flow -> contract -> preprocess/reference-graph companion` instead of acting only as a flat file list
- Consequences:
  - new readers can understand runtime behavior faster without losing access to the full contract details
  - contract specs can stay stable and compact while lifecycle docs absorb flow-oriented explanation
  - future spec maintenance should prefer sharpening document boundaries over appending more mixed-purpose sections to the main runtime spec

## 2026-03-13 - Close the IDE help duplicate-id item only on fresh repro, not speculative fixes

- Status: Accepted
- Context: the earlier backlog item for `/ide/docs` detailed-settings duplicate-id warnings was created when build logs still showed noisy duplicate-id output for the split hub pages. During the current refgraph/backlog-hygiene tranche, the current validation baseline no longer reproduced that warning in `pnpm build` or in the content-sync portion of `pnpm exec astro check`.
- Decision:
  - close the duplicate-id warning item as `non-repro on current pipeline`
  - do not ship speculative content-loader, doc-ID, or help-catalog code changes without a fresh reproducing build/typecheck trace
  - if the warning comes back later, reopen it as a new evidence-backed task tied to the exact current command/output
- Consequences:
  - backlog/spec state stays aligned with the actual validation baseline instead of carrying a stale noisy-item fix forever
  - future work should spend effort on real reproduced warnings, not on speculative content-pipeline surgery

## 2026-03-13 - Visible current-file preprocess presentation is owned by one staged commit controller

- Status: Accepted
- Context: current-file preprocess visuals were being changed by multiple async lanes at once: model-change listeners, explicit open-file highlight activation, diagnostics-driven inactive-range refresh, precise apply, strict follow-up apply, and semantic-token provider invalidation. That split ownership produced visible races such as `inactive -> active -> inactive` flicker on cold-open include-derived truth.
- Decision:
  - keep worker preprocess truth, strict root-complete gating, and open-first UX unchanged
  - centralize visible current-file preprocess presentation ownership in `bootstrap/preprocess-presentation-controller.ts`
  - let `model-lifecycle-controller.ts` editor model-change listeners stay bookkeeping-only
  - let diagnostics listeners publish markers only; diagnostics must not directly refresh current-file inactive ranges
  - stage visible current-file semantic tokens and inactive ranges against `fileId + analysisKey + docVersion + presentationEpoch`, then commit them together or drop them as stale
  - let `precise-snapshot-sync.ts` decide whether a visible file should defer, prepare, or commit, but not directly repaint the current file
- Consequences:
  - current-file preprocess presentation now has one owner and one stale-drop rule instead of several competing repaint lanes
  - incomplete precise snapshots can keep the previous visible presentation mounted until the guaranteed strict follow-up is ready
  - hidden-file precise apply remains silent, while later visible activation starts a fresh presentation epoch and recompute path
- Verification:
  - source checks must guard the presentation controller, staged semantic-token handoff, diagnostics/presentation separation, and the removal of highlight activation from `model-lifecycle-controller.ts`
  - runtime validation should keep `_FOG_FRAGMENT`-style cold-open convergence focused on `unknown -> inactive` or `existing presentation -> inactive`, not contradictory staged flips

## 2026-03-13 - Bridge ambiguity safety is owned by worker visibility provenance, not main-thread file filters

- Status: Accepted
- Context: recent strict-navigation fixes had accumulated as controller-side special cases (`base include closure` and `same-file local`) while the worker already owned the richer bridge visibility rules that distinguish current-file, base include, and bridge ancestor prefix-visible symbols. That drift caused regressions like `UNITY_PREV_MATRIX_M` in `SpaceTransforms.hlsl`, where the worker could resolve the right ancestor macro but the main thread blocked it because the symbol was neither same-file nor inside the no-overlay include closure.
- Decision:
  - keep strict root-complete and overlay-readiness contracts unchanged
  - stop using controller-side raw `fileId` filtering to decide which bridge-ambiguous definition/reference results are safe
  - let strict bridge ambiguity fallback issue at most one worker-owned precise query with an internal `safe-under-bridge-ambiguity` hint
  - have the worker semantic visibility pipeline classify symbols by provenance:
    - `current-file`
    - `base-include-visible`
    - `bridge-ancestor-prefix-visible`
    - `overlay-only`
    - `builtin`
  - allow strict bridge fallback to surface only `current-file`, `base-include-visible`, `bridge-ancestor-prefix-visible`, and `builtin` results; keep `overlay-only` results blocked until bridge readiness is explicit
  - share that same safe-query policy across strict definition and strict references
- Consequences:
  - bridge ancestor prefix-visible cases like `UNITY_PREV_MATRIX_M` work again without reopening the older same-file/base-closure regressions
  - controller logic becomes orchestration-only while worker visibility stays the single source of truth for symbol safety under bridge ambiguity
  - future correctness work should extend worker provenance rules and traces, not add more controller-side post-filters
- Verification:
  - static worker fixture for bridge ancestor prefix visibility remains authoritative
  - runtime/controller validation must continue covering `UNITY_PREV_MATRIX_M`, `GetWorldToViewMatrix()`, and same-file local `F12` as one shared policy family

## 2026-03-13 - IDE detailed-settings screenshots are shared English UI assets across all help locales

- Status: Accepted
- Context: the detailed-settings help guide now exists across `ko/en/zh/ja`, but maintaining per-locale screenshots would create duplicated asset work, uneven freshness, and layout drift between otherwise identical guidance pages.
- Decision:
  - keep one shared screenshot set for the detailed-settings help docs under `book/public/images/ide-help/intellisense/*.webp`
  - standardize that shared set on English UI captures
  - keep the explanatory markdown localized per locale while explicitly noting that the screenshots use the English UI for consistency
- Consequences:
  - every locale page can stay visually aligned without needing separate recapture work for each language
  - image maintenance cost stays low while textual guidance remains fully localized
  - future screenshot refreshes for this guide should update the shared English UI asset set once, not fork by locale

## 2026-03-13 - Host `.shader` bridge no longer treats pass variant pragmas as active defines

- Status: Accepted
- Context: standalone `.hlsl` host/pass bridging reuses `.shader` pass context to improve reachable-file and include-ancestry-aware IntelliSense, but pass-level `#pragma multi_compile*` / `#pragma shader_feature*` keywords represent variant-split compile options rather than macros that are always defined in the active bridge context.
- Decision:
  - keep host bridge reachable-file and include-ancestry behavior unchanged
  - keep real block-local `#define` names and recognized `#include_with_pragmas` helper keywords flowing into bridge `extraMacros`
  - stop treating pass-level `multi_compile*` / `shader_feature*` keywords as active bridge defines
  - keep current-context macro suggestions unchanged for real/open `.shader` files; do not introduce a new bridge-aware dynamic macro UI source
  - leave the static direct macro catalog unchanged because the known URP host audit (`Lit`, `ComplexLit`, `TerrainLit`) found no missing keyword names
- Consequences:
  - standalone `.hlsl` host bridging no longer falsely activates pass variant branches just because a `.shader` host was selected
  - users must continue enabling variant keywords explicitly through direct macro link / presets when they want those branches active
  - analyzer bridge semantics now stay aligned with the distinction between host context and actual active external macro state

## 2026-03-12 - Root precise warm-up now narrows inputs first and widens only on completeness fallback

- Status: Accepted
- Context: raw include-source cache priming removed parse/index preload from root precise warm-up, but include-heavy files were still slow because the warm-up always started from the full raw transitive include closure. The next change needed to reduce that input set without weakening include-derived branch truth or widening Monaco/LS/generated contracts again.
- Decision:
  - keep the current semantic/query-engine behavior unchanged and limit the tranche to main-thread/precise-worker warm-up orchestration
  - default root precise warm-up planning to `direct-first`, meaning only 1-hop include targets are source-cache primed before the first root precise compute
  - let the precise worker return internal reachable-source completeness metadata with each computed precise snapshot
  - if the first `direct-first` compute is incomplete, prime the remaining raw transitive closure targets in the same warm-up cycle, recompute, and remember `full-closure` mode for that `fileId + analysisKey` until normal precise/overlay invalidation clears it
  - keep raw transitive closure as the correctness-safe fallback set instead of deleting it from the runtime
- Consequences:
  - files whose direct frontier is sufficient can reach `precise-ready` sooner without reopening query-engine or Monaco provider logic
  - include-heavy files still preserve correctness because the runtime widens back to `full-closure` before final root precise apply when the worker reports incomplete reachable source coverage
  - the next latency decision can now be evidence-based: benchmark whether the new planner removed most of the root warm-up regression before revisiting hidden overlay parse/store cost or more aggressive closure narrowing

## 2026-03-12 - Interactive runtime flow keeps stable facades while moving hot-path ownership into focused modules

- Status: Accepted
- Context: repeated latency/correctness work on hover, definition, completion, references, signature help, semantic tokens, and precise highlighting had made `preprocess-analysis-controller.ts`, `monaco-registration-controller.ts`, and `worker/semantic/query-engine.ts` into algorithm-heavy hotspots. That was raising review cost and making later latency fixes risky because every tranche had to reopen the same large files.
- Decision:
  - keep the public/runtime-facing facades stable:
    - `bootstrap/preprocess-analysis-controller.ts`
    - `bootstrap/monaco-registration-controller.ts`
    - `worker/semantic/query-engine.ts`
  - move preprocess hot-path ownership into:
    - `interactive-accuracy-router.ts`
    - `preprocess-overlay-state.ts`
    - `preprocess-task-queue.ts`
    - `precise-snapshot-sync.ts`
  - move Monaco interactive hot-path ownership into:
    - `interactive-request-executor.ts`
    - `strict-navigation-controller.ts`
    - `progressive-interaction-controller.ts`
    - `monaco-provider-registry.ts`
    - `monaco-editor-actions.ts`
  - move worker query-session assembly into `worker/semantic/interactive-query-session.ts`
  - require source checks to guard those boundaries so later work extends the extracted modules instead of reinflating the facades
- Consequences:
  - behavior, LS envelope shape, generated schema, and Monaco-facing contracts stay stable while the main hotspots become easier to reason about and patch
  - the next latency tranche should target root precise warm-up and hidden overlay churn inside the extracted modules, not by adding more inline logic back to the facade files
  - further query/runtime correctness sharing can build on the new stable session boundary without reopening resolver/provider composition again

## 2026-03-12 - Interactive overload ranking uses document-aware call recovery and strong-mismatch-first same-arity scoring

- Status: Accepted
- Context: the earlier typed overload-ranking tranche handled numeric promotions, but the real `LightingPhysicallyBased(...)` regression still chose a nearby same-arity overload when completed-call extraction lost too much argument evidence and locality/line distance took over too early.
- Decision:
  - recover interactive call arguments from the enclosing document call span, not only the current line prefix
  - for completed call identifiers, rank from the full argument list whenever the matching `)` is available
  - for cursor-inside calls, keep `activeParameter` from the left-of-cursor comma count while still ranking from the full argument list when the enclosing `)` is available
  - compare same-arity overloads with the tuple:
    - `argCountPenalty`
    - `strongMismatchCount`
    - `unknownEvidenceCount`
    - `numericConversionCost`
    - `scopeDistance`
    - `locality`
    - `lineDistance`
    - `symbolId`
  - treat known user-defined/object mismatches, bool mismatches, and unsupported numeric-shape mismatches as stronger evidence than locality
- Consequences:
  - hover, definition, references, and signature help now share one stronger overload decision on completed-call and multiline callsites without widening LS protocol or generated schema
  - nested function-call return inference now needs to follow the same evidence ordering to avoid reintroducing ranking drift through expression typing
  - the next safer follow-up is algorithm sharing with parser/runtime + generator, followed by hybrid live/persisted reference collection

## 2026-03-12 - Interactive overload accuracy is prioritized ahead of resolver sharing and references hybridization

- Status: Accepted
- Context: the typed overload-ranking tranche is landed, but a real `LightingPhysicallyBased(...)` callsite still resolves to the wrong same-arity overload when interactive arg-type evidence degrades and locality/line distance win. There are also known follow-up improvements for parser/generator overload sharing and `Find References` live/open-doc hybrid collection, but reusing the current algorithm too early would spread the same ranking mistake further.
- Decision:
  - make the next active tranche an interactive query-engine overload-accuracy pass first
  - defer parser/runtime + generator resolver sharing until the corrected ranking contract is stable
  - defer `Find References` live/open-doc hybrid collection until that same corrected callable identity is available as the seed decision
  - keep the accuracy fix worker-local and schema-neutral unless new evidence proves protocol/schema changes are necessary
- Consequences:
  - the immediate work target becomes callsite arg extraction, expression-type evidence, and same-arity overload scoring in the interactive semantic layer
  - parser/generator and reference-collection alignment remain important, but they now explicitly depend on the finalized interactive algorithm instead of today’s heuristic
  - unrelated UI/data cleanup stays lower priority until the overload regression is understood and guarded by fixtures

## 2026-03-12 - Hover/completion/signature help now use fast-first progressive replay with an attached status overlay

- Status: Accepted
- Context: the earlier interactive accuracy refresh unified route metadata and silent precise-first fallback, but the UX was still one-shot. The next requirement was to show fast results immediately without giving up later precise upgrades, while avoiding brittle Monaco popup DOM patching and without widening LS/worker protocol again.
- Decision:
  - keep worker envelopes, route metadata, and overlay inputs unchanged
  - move hover/completion/signature help onto a main-thread progressive contract:
    - immediate fast result if precise is not already ready
    - background precise warm-up plus overlay priming
    - late precise LS query plus stale-session validation
    - prepared-result replay through Monaco retrigger instead of a second worker push channel
  - represent route/progress UI with a repo-owned attached overlay anchored to the interaction position, not by mutating Monaco's built-in popup chrome
  - retire inline fallback note/badge/documentation injection for hover/completion/signature help in favor of the attached status overlay
  - keep completion upgrade behavior as `precise-first + keep fast-only extras` so edit-mode discovery still surfaces not-yet-included symbols after precise results take priority
- Consequences:
  - the worker remains formatting-neutral and protocol-stable, while the main thread owns session invalidation, prepared replay, and visible route/progress state
  - Monaco interactive UX can now upgrade from fast to precise without inventing a new LS push contract
  - if a future tranche insists on literal popup-corner chrome inside stock Monaco widgets, that work should build on the now-stabilized progressive session contract instead of bypassing it

## 2026-03-12 - Interactive accuracy routing uses precise-first fallback metadata and a reusable overlay hook

- Status: Accepted
- Context: hover/completion/signature help and definition/references had drifted into different readiness rules, while precise include-aware accuracy for reachable include files needed a request-local path that could improve live accuracy without widening generated schema or hard-coding UI strings in worker payloads.
- Decision:
  - unify hover, completion, and signature help under a silent precise-first route that falls back to fast results with explicit metadata when precise readiness cannot be used
  - keep definition and references blocking precise-only while enhanced accuracy mode is on, but allow intentional fast routing with non-fallback metadata when that mode is off
  - carry route state through shared LS envelopes using:
    - `analysisRoute`
    - `isFallback`
    - optional `fallbackReason`
  - inject fallback copy only on the main thread, and only for hover/completion/signature help
  - land one reusable `AnalysisContextOverlay` hook with `extraReachableFileIds`, `extraMacros`, and future `hostContext` space instead of adding another feature-specific routing path
- Consequences:
  - runtime/UI can distinguish “fallback fast” from “intentional fast because enhanced accuracy mode is off” without changing generated `viewer-v2/**` schema
  - worker payloads stay formatting-neutral while Monaco owns the visible fallback annotation policy
  - future host/pass context work should extend the landed overlay contract rather than widening LS wire shape again

## 2026-03-12 - Typed overload ranking stays worker-local and heuristic instead of widening schema/protocol

- Status: Accepted
- Context: interactive overload selection needed to distinguish cases such as `half` vs `float` and promoted expressions like `half3 + float3`, but the immediate question was whether that required new LS protocol fields, generated index data, or a compiler-grade conversion model.
- Decision:
  - keep typed overload ranking inside the worker semantic layer only
  - add one shared `implicit-cast-heuristics.ts` module for numeric-family conversion cost and expression-result promotion heuristics
  - reuse existing request-context data, live document snapshots, preprocess truth, and signature parsing; do not widen LS request payloads or generated schema in this tranche
  - treat the result as best-effort interactive ranking, not as a compiler-complete conversion lattice
  - keep the separate unopened-symbol/live-define accuracy gap deferred rather than mixing it into this heuristic-ranking tranche
- Consequences:
  - hover/definition/references/diagnostics can share one type-aware ranking model without protocol churn
  - common numeric promotions now stabilize overload choice, but precision is still bounded by the currently materialized worker document set
  - any future improvement for unopened reachable files should come back as a request-context/rematerialization design, not as ad-hoc overload-score inflation

## 2026-03-12 - Schema 4.0 hardening keeps constructor-like tokens out of persisted call identity

- Status: Accepted
- Context: once the identifier protocol was documented, the next hardening choice was whether to widen the persisted schema with a dedicated constructor/type-call model or to stop serializing misleading `call` refs that resolved to non-callable symbols such as local variables caught by constructor/cast-like syntax.
- Decision:
  - keep the schema-4.0 wire shape unchanged during the hardening tranche
  - include macro calls in the same callable invariant family as functions and intrinsics by requiring macro symbols/call refs to carry `signatureHash` / `resolvedOverloadKey`
  - do not introduce a new persisted constructor/type-call contract in this tranche
  - when a would-be `call` resolves to a non-callable target, drop the persisted call ref instead of serializing a misleading variable-call link
- Consequences:
  - checked-in `viewer-v2/**` outputs stay schema-compatible while removing the known false variable-call anomalies
  - future constructor/type-call modeling, if ever needed, must return as an explicit schema/runtime design choice rather than as an accidental side effect of current call-ref heuristics
  - macro calls now participate in the documented callable identity contract without reopening public type optionality or field naming

## 2026-03-12 - Schema 4.0 keeps current overload naming, but identifier tiers become explicit

- Status: Accepted
- Context: schema/parser/runtime/generator layers were already using a mostly stable identity protocol in practice, but the contract was implicit and spread across types, parser normalization, query/runtime helpers, semantic IR builders, and generator/source-check logic. That made it too easy to treat `symbolKey`, `signatureHash`, `resolvedOverloadKey`, and synthetic runtime IDs as ad-hoc conventions instead of one documented protocol family.
- Decision:
  - document separate canonical identity domains for schema 4.0:
    - `symbolId`
    - `refId`
    - `bindingId`
    - `typeRefId`
    - `scopeId`
  - keep `signatureHash` as the canonical callable-overload identity in schema 4.0 instead of renaming it during this tranche
  - keep `resolvedOverloadKey` as the reference-side mirror of the resolved callable symbol's `signatureHash`
  - keep `overloadGroupId` as grouping metadata only, not the canonical overload identifier
  - demote `symbolKey` to a secondary derived stable lookup key rather than treating it as hidden canonical relational identity
  - classify `sym:include-target:*`, `include-target:*`, `field:${symbolId}`, and `use:${refId}` as runtime-only synthetic namespaces, while keeping `bind:${symbolId}` as the persisted + runtime binding identifier pattern
  - keep this pass spec-first only: no schema bump, no field rename, no generated wire-shape migration
- Consequences:
  - follow-up hardening work can tighten types, validators, and source checks against one explicit protocol instead of re-deriving intent from scattered runtime code
  - current schema-4.0 generator/runtime compatibility stays intact
  - any later rename or schema-migration proposal now has to justify churn beyond the documented current contract

## 2026-03-12 - Two-worker runtime keeps separate responsibilities but shares narrow control-plane helper rules

- Status: Accepted
- Context: after `ls-worker.ts` modularization and the parser/preprocess helper pass, the remaining structural duplication was no longer the full worker shape but a narrow set of control-plane helpers repeated in both `document-store-controller.ts` and `precise-analysis-worker.ts`. The overlap was limited to highlight-analysis progress publication/tracking plus document normalization/language/include/version-gate rules, and leaving that duplicated would make the next worker-facing change easier to drift silently.
- Decision:
  - keep the current two-worker architecture intact:
    - `ls-worker.ts` remains the Monaco-facing interactive worker entrypoint
    - `precise-analysis-worker.ts` remains the dedicated precise snapshot compute worker
  - add one shared `src/scripts/shader-viewer-v2/worker/highlight-analysis-progress.ts` helper for reporter creation, throttled publish/tracking, final flush, and `PrecisePreprocessProgressReporter` adaptation
  - add one shared `src/scripts/shader-viewer-v2/worker/worker-document-shared.ts` helper for CRLF normalization, include-graph lookup, language fallback, and stale-version ignore rules
  - keep diagnostics scheduling, interactive routing, persisted precise snapshot orchestration, and precise compute logic out of those shared helpers
  - require both source checks and a dedicated precise-worker synthetic harness to validate the narrowed shared-helper ownership
- Consequences:
  - progress/document-sync rules now have one implementation path across both workers without re-merging their broader responsibilities
  - future worker changes can still target the interactive and precise entrypoints separately, but small control-plane rule edits no longer need duplicate patches
  - the next safer structural target shifts away from worker internals and back to the larger data-heavy UI resource files

## 2026-03-11 - Interactive LS worker keeps one entrypoint but splits internal ownership by router/document/diagnostics

- Status: Accepted
- Context: after the two-worker navigation split, `src/scripts/shader-viewer-v2/worker/ls-worker.ts` still mixed protocol routing, cancel bookkeeping, document parse/materialization, precise snapshot apply, diagnostics queueing, and notification publishing in one file. The Monaco-facing worker contract was still correct, but review cost and regression risk were rising because every interactive feature touched the same scope.
- Decision:
  - keep `src/scripts/shader-viewer-v2/worker/ls-worker.ts` as the Monaco-facing interactive worker entrypoint and composition root
  - move request dispatch, response/error helpers, cancel bookkeeping, and snapshot-first interactive wrapper logic into `src/scripts/shader-viewer-v2/worker/ls-worker-router.ts`
  - move document parse/materialization, shared open/update upsert, reparse-all flows, refresh, and `applyPrecisePreprocessSnapshot` into `src/scripts/shader-viewer-v2/worker/document-store-controller.ts`
  - move diagnostics cache state, queued drain scheduling, publish notifications, and inactive-branch range queries into `src/scripts/shader-viewer-v2/worker/diagnostics-controller.ts`
  - keep `precise-analysis-worker.ts` on its own smaller duplicated document-upsert path for now instead of forcing a cross-worker abstraction during this tranche
  - require both source checks and a small synthetic harness to validate the extracted ownership split
- Consequences:
  - Monaco-facing worker protocol, message shapes, and precise-navigation behavior remain unchanged
  - future interactive worker changes can target narrower modules instead of reopening one orchestration file
  - the next safer structural target shifts to parser/preprocess internals rather than another worker-router cleanup pass

## 2026-03-11 - Model lifecycle becomes its own runtime slice and static payload fallback becomes explicit

- Status: Accepted
- Context: the earlier model-registry hardening removed the worst `.shader` navigation regression, but live Monaco snapshot capture, static payload fallback, editor model listeners, and low-level URI/fileId repair were still blurred together across `editor-document-controller.ts`, `model-registry.ts`, and several downstream controllers. That made it too easy for later work to reintroduce raw map access or to treat live Monaco reads and unopened-file payload fallback as one ambiguous contract.
- Decision:
  - keep `src/scripts/shader-viewer-v2/bootstrap/model-registry.ts` as the low-level repair helper only
  - add `src/scripts/shader-viewer-v2/bootstrap/document-source-controller.ts` for payload loading and static snapshot fallback
  - add `src/scripts/shader-viewer-v2/bootstrap/model-lifecycle-controller.ts` for model creation, live snapshot capture, editor model listeners, and live-version bookkeeping
  - move runtime model maps under `RuntimeState.modelState = { byFileId, fileIdByUri, versionByFileId }` and treat that slice as internal to runtime-state/model-registry/model-lifecycle
  - require Monaco-interactive LS requests to use live Monaco snapshots only; static payload fallback remains only for unopened/dependent-file sync paths
- Consequences:
  - editor/document orchestration is now thinner and easier to reason about because it no longer hides both live and static document-source behavior behind one snapshot method
  - model repair cases now have an explicit synthetic regression harness instead of only source-level assertions
  - future runtime work should extend the dedicated lifecycle/source controllers rather than putting payload/model listener logic back into `editor-document-controller.ts`

## 2026-03-11 - Bootstrap startup sequencing and tranche-3 controller follow-up stay behind thin orchestrators

- Status: Accepted
- Context: after tranche 4, `bootstrap.ts` was much smaller but still directly encoded the post-controller startup flow, and the extracted tranche-3 controller files (`workbench-pages-controller.ts`, `workspace-runtime-controller.ts`) were large enough to become replacement monoliths. The goal of the next cleanup wave was to preserve runtime behavior while making ownership boundaries explicit before further feature work landed on those files.
- Decision:
  - move post-controller startup sequencing out of `bootstrap.ts` into `src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts`
  - keep `mountSingle()` as a composition root that resolves routing/settings/assets, creates runtime/controllers, and hands off startup execution
  - keep `createWorkbenchPagesController()` and `createWorkspaceRuntimeController()` as the bootstrap-facing surfaces, but split their internal ownership into adjacent helper modules
  - keep cross-link wiring between page/workspace helpers centralized in `workbench-controller.ts` instead of letting the new helpers own each other directly
- Consequences:
  - startup order is now easier to audit and source-check without reopening Monaco/provider/document-lifecycle code
  - workbench/workspace follow-up work can target smaller helper files instead of growing new controller monoliths
  - the remaining post-wave work shifts from extraction to trace-policy validation, spec refresh, and later foundation/runtime-state tightening

## 2026-03-11 - Project symbol hydration uses targeted cache eviction plus session-scoped chunk checkpoints

- Status: Accepted
- Context: project-symbol hydration was already cache-backed, but the previous contract only covered stale same-build chunk fallback on fetch failure. It did not explicitly evict incompatible cached payloads, did not checkpoint partial chunk progress across refresh, and could still attempt to merge chunk/index payloads from inconsistent build windows while generated assets were being rewritten.
- Decision:
  - validate cached schema-4.0 index/chunk payload identity before reuse
  - evict incompatible cached payloads immediately and re-download them from the network instead of trusting stale cache entries
  - persist a session-scoped checkpoint of completed chunk cache keys during project-symbol hydration so refresh/retry can resume from cached completed chunks after an unexpected abort
  - abort hydration before project-state configure if the loaded domain/type/binding indexes disagree on build version
- Consequences:
  - interrupted hydration becomes resumable without widening bootstrap ownership beyond the loader
  - stale or mismatched cache entries stop poisoning later retries because they are deleted before reuse
  - partial generator churn can no longer silently merge cross-build symbol datasets into one runtime state

## 2026-03-11 - Localized home routes use a dedicated landing shell instead of the docs layout

- Status: Accepted
- Context: the root and localized home routes had already been repositioned as the site's visible `/ide` explanation surface, but they still rendered inside `DocsLayout.astro`. That kept the docs sidebar, site counter block, and docs-shell hierarchy competing with the primary product CTA on first paint, which limited how strongly the homepage could sell `/ide` as the main surface.
- Decision:
  - move `/`, `/en/`, `/zh/`, and `/ja/` onto a dedicated `HomeLayout.astro`
  - keep `DocsLayout.astro` docs-only again
  - make the home first fold product-led, with `/ide` as the dominant CTA and a styled IDE mockup proving the workflow visually
  - keep docs, roadmap, graph, and workspaces available as supporting routes rather than first-screen competitors
- Consequences:
  - home-route SEO/indexability still follows the shared route policy, but layout ownership is now separate from authored-doc routes
  - `DocsLayout.astro` no longer needs home-route visual/state branches
  - future homepage changes can evolve as product landing work without reopening docs-shell behavior

## 2026-03-11 - Local Astro toolchain supports Node 24.12.0 again after direct repo revalidation

- Status: Accepted
- Context: the earlier Node 22-only support decision was made while the investigation still appeared to point at a Windows Node 24 / Astro toolchain failure. Direct repo revalidation on 2026-03-11 showed a different result on this machine: `node tools/generate-shader-viewer-index-v2.mjs --unity-project-root .`, `astro build`, and Astro dev boot all succeed on Node `24.12.0`, while the remaining `pnpm check` failures come from existing repo TypeScript issues rather than a Node 24 boot/runtime block.
- Decision:
  - keep Node `22.12.0` pinned in `.nvmrc` and `.node-version` as the default local target
  - widen the supported Astro-facing runtime contract to Node `>=22.12.0 <23` or Node `>=24.12.0 <25`
  - keep the shared `tools/ensure-supported-astro-runtime.mjs` preflight, but use it only to reject versions outside those two validated ranges
- Consequences:
  - current Node `24.12.0` users can run `pnpm dev`, `pnpm build`, and `pnpm preview` without switching runtimes just to clear the repo guard
  - repo docs and runbooks must distinguish the pinned default toolchain from the additionally supported Node 24.12.0 runtime
  - any future widening beyond the validated Node `24.12.0+` range should be treated as a new compatibility decision, not implied automatically

## 2026-03-11 - Local Astro validation is standardized on Node 22 instead of absorbing the Windows Node 24 toolchain bug

- Status: Superseded by `2026-03-11 - Local Astro toolchain supports Node 24.12.0 again after direct repo revalidation`
- Context: `pnpm check` and standalone `astro check` were failing on this Windows machine inside `astro sync` with `GenerateContentTypesError: spawn EPERM`. Investigation narrowed the problem to environment-level Node child-process spawning on the Vite Windows realpath optimization path (`optimizeSafeRealPathSync` -> `exec("net use")`), not to a project content/config regression. Attempting repo-side Vite workarounds such as `preserveSymlinks` did not restore `astro check` and also risked destabilizing normal builds.
- Decision:
  - treat the issue as a supported-local-toolchain contract problem, not as a repo-side Windows/Vite compatibility patch target
  - pin the local Astro-facing runtime to Node `22.12.0` with the allowed range `>=22.12.0 <23`
  - enforce that contract through `.nvmrc`, `.node-version`, `package.json` `engines.node`, and a shared `tools/ensure-supported-astro-runtime.mjs` preflight
  - apply the preflight to `pnpm dev`, `pnpm build`, `pnpm check`, and `pnpm preview` so unsupported runtimes fail fast with an actionable message before Astro/Vite boot
  - leave Node 24 compatibility as a separate future choice instead of folding it into the main runtime contract now
- Consequences:
  - `pnpm check` is no longer tracked as an open repo bug on this machine; the supported path is to use Node 22 for Astro-facing commands
  - unsupported runtimes now fail clearly instead of surfacing a misleading content/sync stack
  - if Node 24 compatibility is desired later, it should return as an explicit compatibility tranche rather than an incidental workaround

## 2026-03-11 - Monaco model identity must be derived from canonical URI lookup, not raw runtime-state maps

- Status: Accepted
- Context: the precise `.shader` definition-navigation regression took longer to isolate because the runtime was split across multiple extracted bootstrap controllers, but live-document truth still depended on ad-hoc direct reads of `state.modelByFileId` / `state.modelFileIdByUri`. In practice Monaco could already hold the correct `inmemory://shader-v2/<fileId>` model while one controller still believed no model existed, which made precise warm-up and navigation flow harder to reason about.
- Decision:
  - add one shared `src/scripts/shader-viewer-v2/bootstrap/model-registry.ts` helper as the only supported place for live-model lookup, URI-to-file reconciliation, tracked-model repair, and runtime model disposal
  - treat `state.modelByFileId` / `state.modelFileIdByUri` as repairable caches only; the authoritative runtime identity is the Monaco model addressed by canonical `inmemory://shader-v2/<encoded fileId>` URI
  - route extracted bootstrap controllers through the shared helper instead of allowing new direct map lookups
  - keep runtime tracing at the flow/anomaly level by logging registry repair/fallback events, not every low-level snapshot capture or map lookup
- Consequences:
  - precise warm-up, inactive-range refresh, workbench/share/export flows, workspace sync, and Monaco provider paths now consult one consistent live-model source
  - future refactors should hide or narrow direct access to the raw model maps rather than proliferating them across new controllers
  - the remaining follow-up is structural: decide later whether the model registry should become its own dedicated runtime-state slice instead of staying as a shared bootstrap helper

## 2026-03-11 - Runtime flow tracing is centralized behind one wrapped helper

- Status: Accepted
- Context: after the bootstrap extraction wave, live runtime bugs now cross `bootstrap.ts`, multiple bootstrap controllers, and two LS clients/workers. Ad-hoc `console.log(...)` patches would quickly scatter across files and become cleanup debt, while the current bug-hunting pass needs immediate flow visibility without another enablement tranche.
- Decision:
  - add one shared `src/scripts/shader-viewer-v2/runtime-trace.ts` helper as the only supported console-trace surface for the modularized IDE runtime
  - route bootstrap startup, worker init, LS request/notification lifecycles, highlight preprocess orchestration, editor/document flow, workbench/workspace actions, and Monaco interactive entrypoints through that wrapper instead of adding raw `console.log(...)` calls
  - keep the helper centrally controllable through `svv2Trace` query-param override and `shader-viewer-v2.debug.runtimeTrace.v1` persisted override support
  - keep the current bug-hunting default `on` for now, and revisit the steady-state default later without changing the logging call sites
- Consequences:
  - debugging can observe the major runtime flow in one consistent console format
  - later cleanup can turn tracing down from one place instead of searching every touched controller
  - the next follow-up is no longer “add tracing”, but “decide the steady-state trace policy after the current investigation”

## 2026-03-11 - Wrapped runtime tracing returns to default-off after localhost validation

- Status: Accepted
- Context: wrapped runtime tracing was left default-on during the post-split bug hunt so `/ide*` browser sessions could show flow logs immediately. The follow-up localhost validation closed the directly blocking regressions (`F12` cancellation, same-host workbench/share navigation, and workspace ZIP export), and the remaining default-on behavior mostly produced routine log noise in normal browser sessions and `pnpm check:intellisense-v2`.
- Decision:
  - set `src/scripts/shader-viewer-v2/runtime-trace.ts` `DEFAULT_RUNTIME_TRACE_ENABLED` back to `false`
  - keep the existing single-switch debug contract unchanged:
    - `svv2Trace` query-param override
    - `shader-viewer-v2.debug.runtimeTrace.v1` persisted override
  - keep the wrapped trace surface high-signal and flow-oriented; routine per-file/per-snapshot noise stays out unless it represents an anomaly
  - use explicit trace opt-in during local validation runs such as `http://localhost:4321/ide/?svv2Trace=1`
- Consequences:
  - normal `/ide*` sessions and `pnpm check:intellisense-v2` are quiet again unless the override is explicitly enabled
  - future browser debugging still has one stable enablement path instead of scattered debug flags
  - a future UI trace toggle remains optional convenience work, not a required runtime contract change

## 2026-03-11 - Bootstrap tranche 4 splits editor/document lifecycle from Monaco registration

- Status: Accepted
- Context: after tranche 3, `bootstrap.ts` still directly owned file payload/model loading, document snapshot/update fan-out, diagnostics and semantic-token refresh, navigation history, Monaco provider registration, editor command wiring, model listeners, and editor zoom/metrics listeners. That kept the main composition root coupled to the entire editor runtime even after workbench/workspace extraction.
- Decision:
  - keep `bootstrap.ts` as the composition root and extract the remaining editor-facing runtime into two adjacent helpers under `src/scripts/shader-viewer-v2/bootstrap/**`
  - move model/payload loading, document snapshot/update fan-out, diagnostics/token refresh, file-open sequencing, navigation history, and model listeners into `editor-document-controller.ts`
  - move Monaco provider registration, interactive-read bridging, definition-navigation command bridge, editor commands, and zoom/metrics listener registration into `monaco-registration-controller.ts`
  - keep runtime contracts unchanged while highlight/workbench controllers consume the new editor-document surface through dependency injection
- Consequences:
  - `bootstrap.ts` now reads more like boot wiring plus startup sequencing instead of the implementation home for the editor runtime
  - future startup-flow cleanup and controller re-splitting can proceed without reopening provider/document-lifecycle code inside the composition root
  - the extracted editor/document surface becomes the main dependency seam for future tracing and `ls-worker` modularization work

## 2026-03-10 - `bootstrap.ts` should be reduced through staged extraction, not a big-bang rewrite

- Status: Accepted
- Context: `src/scripts/shader-viewer-v2/bootstrap.ts` has grown to roughly 6.4k lines and now mixes boot/runtime construction, worker orchestration, workspace/files/docs/index controllers, highlight/preprocess flows, Monaco registration, navigation history, and page-mount sequencing. That makes it the dominant change-risk surface for almost every new IDE feature.
- Decision:
  - treat `bootstrap.ts` as a composition-root/orchestration target, not a permanent home for feature logic
  - refactor it in behavior-neutral tranches instead of attempting a broad rewrite
  - sequence extraction by dependency density:
    - boot/runtime foundation first
    - highlight/preprocess orchestration second
    - workspace/files/docs/index controllers third
    - editor/provider/command registration last
  - validate every tranche with `pnpm check:intellisense-v2` and `pnpm build` before continuing
- Consequences:
  - future modularization work has an explicit safety rule: prefer extraction and composition over redesigning the runtime all at once
  - `mountSingle()` should get thinner over time, while controller logic moves into dedicated modules
  - other refactor candidates can wait until the main orchestration hotspot is no longer the single biggest review and regression risk

## 2026-03-11 - Bootstrap tranche 3 splits workbench/page UI from workspace runtime mutation

- Status: Accepted
- Context: after tranche 1 and tranche 2, `bootstrap.ts` still directly owned workbench page routing, quick-start/tab/files/docs/index/graph UI orchestration, workspace share/import/export flows, and virtual-workspace mutation/runtime sync. That left the bootstrap root coupled to both page rendering and workspace mutation logic even though the natural boundaries were already visible.
- Decision:
  - keep `bootstrap.ts` as a composition root and extract tranche 3 into three adjacent helpers under `src/scripts/shader-viewer-v2/bootstrap/**`
  - use `workbench-controller.ts` as the single bootstrap-facing surface for this tranche
  - keep page/workbench UI orchestration in `workbench-pages-controller.ts`
  - keep virtual-workspace mutation, share/import/export, and runtime sync in `workspace-runtime-controller.ts`
  - preserve existing runtime contracts, URL/query semantics, storage keys, and worker protocol while moving implementation bodies out of `bootstrap.ts`
- Consequences:
  - `bootstrap.ts` now depends on one controller surface instead of directly importing most workbench/page/workspace helpers
  - future tranche 4 work can focus on editor/document lifecycle and Monaco registration without reopening the extracted workbench/workspace codepaths
  - the workbench/workspace split is now an explicit architectural boundary that later docs and tracing work should follow

## 2026-03-10 - Bootstrap tranche 1 uses dedicated foundation helpers before controller extraction

- Status: Accepted
- Context: the first safe reduction step for `src/scripts/shader-viewer-v2/bootstrap.ts` was the boot/runtime foundation path, not feature-controller logic. That path already had clear seams around constants, persisted settings, route/help/deep-link resolution, runtime-state construction, and initial worker creation/sync.
- Decision:
  - extract the first bootstrap tranche into dedicated modules under `src/scripts/shader-viewer-v2/bootstrap/**`
  - keep the tranche limited to:
    - `constants.ts`
    - `settings.ts`
    - `routing.ts`
    - `runtime-state.ts`
    - `worker-clients.ts`
  - leave highlight/workbench/editor/provider logic in `bootstrap.ts` for later controller-focused tranches
  - update source-level runtime checks so they validate the split foundation modules instead of hard-coding every invariant to `bootstrap.ts` only
- Consequences:
  - `mountSingle()` is now a clearer composition root for boot-time wiring
  - later controller extraction can target narrower feature blocks without reopening the boot/runtime construction path
  - source-contract checks must treat `bootstrap/**` as the new foundation surface, not only the monolithic root file

## 2026-03-10 - Precise navigation uses snapshot-carrying interactive reads plus a separate precise-analysis worker

- Status: Accepted
- Context: interactive definition/hover/completion requests were previously sharing one worker with the heavy include-aware precise warm-up path, and the main thread synchronously waited on include preload plus `updateDocument` flush work before dispatching interactive reads. That made `F12` feel stalled and let background precise work contend with user-triggered navigation.
- Decision:
  - keep the Monaco-facing interactive worker as the single source of truth for visible document state, diagnostics, and provider queries
  - move heavy precise include-aware preprocess computation into a dedicated `precise-analysis-worker`
  - send `documentSnapshot { source, version }` with interactive reads so current-buffer hover/completion/definition/reference can run without synchronously flushing the full document-update path first
  - represent per-file precise readiness explicitly (`fast-ready`, `precise-pending`, `precise-ready`, `stale`)
  - in precise mode, let `F12` / Find References wait briefly for an accurate precise snapshot when the file is not `precise-ready`, instead of knowingly navigating with stale fast-local truth
  - expose automatic active-file warm-up through a default-on `background precise preparation` toggle in Highlight settings
- Consequences:
  - hover/completion/signature help and file-open responsiveness no longer queue behind the old single-worker precise warm-up path
  - precise definition/reference navigation keeps accuracy as the higher-order constraint, but only blocks when the active file actually still needs the precise snapshot
  - worker responsibilities are clearer: one worker answers Monaco, the other computes precise preprocess state
  - true mid-compute preemption is still a separate future concern if traces show the dedicated precise worker itself must become interruptible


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

## 2026-03-10 - Authored docs and `/ide/docs` help use Astro content collections as the canonical markdown runtime

- Status: Accepted
- Context: public authored docs were rendered through a repo-local `fs + gray-matter + MarkdownIt` pipeline while `/ide/docs` used a separate raw-import markdown renderer. That duplicated behavior, made doc-link/localization changes drift, and diverged from Astro's standard content flow.
- Decision:
  - Keep authored docs physically under `book/**` and locale overrides under `book/i18n/**`, but expose both through Astro content collections in `src/content.config.ts`.
  - Render public docs pages through `astro:content` `render()` and keep only a small shared Astro remark/rehype layer for project-specific transforms such as leading-body `h1` normalization, locale-aware internal doc-link rewriting, and mermaid/code/table presentation.
  - Source `/ide/docs` from the `ideHelpDocs` collection with frontmatter-driven metadata and preload compiled HTML into `IdeLayout.astro`; retire the browser-side markdown renderer fallback.
- Consequences:
  - Public route shape and `ViewerHelpCatalog` wire shape remain stable while the backing content pipeline becomes more Astro-standard.
  - Project-specific markdown behavior is now centralized in shared Astro plugins instead of separate custom renderers for public docs and IDE help.
  - Unused `markdown-it*` runtime dependencies can be removed, while `gray-matter` remains allowed only for manual tooling that still consumes it.

## 2026-03-10 - Google-facing indexability is narrowed to primary docs/home and IDE surfaces

- Status: Accepted
- Context: the deeper dist audit showed that broad sitemap inclusion and generic home metadata diluted the product thesis. Imported-note routes and thin localized home shells were buildable, but not strong enough to justify competing for crawl/index budget with the main docs and IDE surfaces.
- Decision:
  - Keep `/`, `/en/`, Korean authored docs, English docs with real localized content, and IDE code routes as the primary indexable/public discovery set.
  - Keep `book/imported/**`, `/zh/`, `/ja/`, and locale-fallback docs buildable for navigation, but render them `noindex` and exclude them from sitemap output.
  - Require docs/home SEO metadata to follow the same shared route policy as sitemap filtering, and require structured data only on indexable home/docs routes.
  - Reframe home-route title/description/`h1` around `Unity Web Shader IDE` rather than broad docs-site branding.
- Consequences:
  - Sitemap output shrinks to primary search surfaces and no longer spends crawl budget on imported-note hubs or thin locale home shells.
  - Docs/home runtime and post-build SEO verification now share one route-policy source of truth.
  - Homepage visual renewal remains a separate follow-up; this tranche only fixes search-facing semantics and indexability.

## 2026-03-10 - Public generated markdown docs are retired; only viewer-v2 generated data remains supported

- Status: Accepted
- Context: historical `book/generated/**` markdown docs, viewer v1 runtime, and current IDE data flow had drifted together, which kept dead route contracts, obsolete tools, and mixed documentation ownership alive.
- Decision:
  - Public markdown routes under `/generated/**` are retired and removed from active docs/runtime/SEO flows.
  - The public product surface is authored docs plus `/ide*`.
  - `book/public/generated/<version>/viewer-v2/**` is the only supported public generated artifact tree.
  - Manual one-off generators are not part of the supported build/dev pipeline and should live under `tools/manual/**`.
- Consequences:
  - Docs/runtime/specs should not imply that generated markdown pages are navigable public surfaces.
  - Future generation changes only need to preserve the schema 4 `viewer-v2` contract, not historical markdown outputs.
  - Cleanup and validation can target one generated artifact family instead of multiple partially-overlapping ones.

## 2026-03-10 - IDE external macro controls use flat toggles and exact-match presets

- Status: Accepted
- Context: the new highlight-settings macro panel needed user-editable presets and per-macro overrides, but Unity keyword environments have many soft dependencies and hidden compiler-side interactions. Trying to infer or auto-enforce those dependencies in the UI would make the control surface harder to predict and harder to validate against the worker preprocessor state.
- Decision:
  - Treat the IDE macro panel as a flat external-macro toggle set with no implicit dependency resolution.
  - Built-in presets are exact named macro sets only; selecting a preset simply replaces the enabled set.
  - As soon as the user changes any macro and the enabled set no longer exactly matches a built-in preset, the UI state becomes `custom`.
  - Persist enabled macros and saved custom macros in `localStorage`, and inject the enabled set directly into worker preprocessor initial defines.
- Consequences:
  - The macro panel stays transparent and deterministic: every enabled keyword is explicitly visible in the UI.
  - Presets are useful learning bundles, not a full simulation of Unity compiler environments.
  - If future UX needs higher-level dependency bundles or compiler-environment emulation, that should be added as a separate layer on top of the current flat-toggle contract.

## 2026-03-10 - Reference graph and file metadata are IDE-oriented, not public-route-oriented

- Status: Accepted
- Context: schema 4 file entries still implied a dead public generated-code route through `routePath`, and reference graph navigation still carried a non-IDE-host fallback path that no longer matched the supported product surface.
- Decision:
  - Replace public-route-oriented file metadata with `displayPath`, which is a logical IDE/display path only.
  - Reference graph becomes IDE-host-only and always navigates selected files back into the canonical IDE code route with `?file=...`.
  - Active runtime/tooling may read legacy `routePath` only as migration fallback while regenerating current manifests, but it is no longer part of the supported contract.
- Consequences:
- Search/filter/display can still show stable file paths without implying a public generated markdown/code page.
- Reference graph behavior is simpler because there is one supported navigation target.
- Regenerated manifests and file payloads need to carry `displayPath` consistently.

## 2026-03-10 - Highlight macro catalog keeps compatibility keywords and curated helper mappings

- Status: Accepted
- Context: the IDE highlight macro panel started with a narrow external-keyword subset, but the URP 17.3.0 corpus and Unity 6 documentation still expose both current and compatibility keyword paths such as `_FORWARD_PLUS` and `_CLUSTER_LIGHT_LOOP`, while several variant keywords arrive through `#include_with_pragmas` helper files instead of being spelled directly in the host `.shader`.
- Decision:
  - Keep both current and compatibility-facing external macro names visible when they materially affect branch learning workflows, rather than trying to collapse them into one canonical alias.
  - Expand built-in groups/presets to cover missing URP forward/deferred, decal/DBuffer, reflection/lightmap, DOTS, motion-vector, and debug/editor keywords.
  - Treat known helper files such as `ProbeVolumeVariants.hlsl`, `RenderingLayers.hlsl`, `DOTS.hlsl`, `FoveatedRenderingKeywords.hlsl`, and forward-plus compatibility helpers as curated current-context keyword sources.
- Consequences:
- Learners can directly toggle the keyword names they actually see in current URP shader sources, including compatibility names that still appear in generated code.
- Current-context macro extraction no longer depends only on direct host pragmas/defines.
- The helper mapping remains explicit and reviewable; widening it further should happen intentionally as new helper keyword sources are adopted.

## 2026-03-10 - Highlight branch analysis uses include-aware composite preprocess, but keeps a conservative initial preset

- Status: Accepted
- Context: users need external macro presets to behave more like real URP learning scenarios, and branch dimming/highlighting must follow include-derived defines such as `MAIN_LIGHT_CALCULATE_SHADOWS`. At the same time, the initial IDE state should stay conservative, and slow recomputes should be visible instead of feeling frozen.
- Decision:
  - Keep `default-engine` as the initial macro preset, but redefine `lit-default` as a richer opaque URP Lit learning bundle rather than a minimal lighting-only set.
  - Evaluate highlight branch truth through an include-aware composite preprocess path that can carry active `#define/#undef` effects from worker-available/preloaded include sources back into the consumer file.
  - Preserve a pragmatic runtime model: stack-guarded composite evaluation plus bounded caches, not full compiler-grade SCC/fixed-point or numeric macro expansion.
  - Reuse the standard loading popup only for slower highlight-analysis syncs, while disabling highlight-settings controls during that in-flight work.
- Consequences:
- Include-derived macro chains can now drive downstream `#if/#elif defined(...)` truth and inactive-branch highlighting more accurately.
- Precision still depends on the relevant include sources being loaded/preloaded into the worker.
- The shipped default remains conservative, while richer presets stay opt-in learning bundles.

## 2026-03-10 - Precise preprocess tracking is separate from inactive-branch dimming

- Status: Accepted
- Context: once include-aware composite preprocess and busy popup support were added, the old single dimming toggle was doing two jobs at once: selecting the expensive branch-truth path and controlling the purely visual darkening of inactive tokens. That blurred the UX and made the default feel heavier than intended.
- Decision:
  - split highlight settings into two controls:
    - `전처리 정밀 추적` selects fast local vs precise include-aware preprocess truth
    - `비활성 브랜치 흐리게 표시` remains a visual-only dimming preference
  - default precision mode is `off`, so the shipped baseline keeps the fast local preprocess path and immediate highlight refresh
  - dimming is only interactive/effective when precision mode is on, but the user's dimming preference is persisted separately and restored when precision mode is re-enabled
  - slow highlight-analysis popup/progress reporting only belongs to precision-mode operations, not to the fast local path
- Consequences:
  - responsiveness-first default behavior is restored without discarding the more precise include-aware branch-truth path
  - users can opt into more accurate branch tracking explicitly instead of paying that cost implicitly when they only wanted a visual dim toggle
  - highlight-analysis progress UI, recursive visit counting, and the shared loading spinner are now scoped to precise-mode recomputes

## 2026-03-10 - Shared IDE loading popup uses an owner-scoped card stack, not singleton ownership

- Status: Accepted
- Context: project-symbol hydration and highlight-analysis both needed to use the same loading surface, but the singleton popup implementation created two problems: highlight-analysis could fail to open from a hidden state, and overlapping flows could overwrite or dismiss each other's popup content out of order.
- Decision:
  - Keep one shared visual loading surface, but implement it as a stack of owner-scoped cards instead of a singleton popup.
  - Supported owners currently include `project-symbols` and `highlight-analysis`.
  - Each owner may have at most one card; updates are `upsert`, dismissal removes only that owner's card, and cards are sorted by most-recent update.
  - The surface remains shared in style and placement, but ownership is isolated so overlapping async flows can coexist.
- Consequences:
  - Highlight-analysis can always surface a loading card even when no other popup is visible.
  - Project-symbol hydration and highlight-analysis no longer race to hide or overwrite a singleton popup.
  - Future loading flows should join the same stack model explicitly rather than reintroducing global popup ownership.
  - This owner-scoped model was later generalized by the accepted 2026-03-13 decision that moved the stack to a preset-backed task pool while keeping the same shared visual surface.

## 2026-03-10 - Persist only exact-fingerprint precise preprocess snapshots, and keep them separate from HTTP symbol caching

- Status: Accepted
- Context: precise include-aware preprocess is now the expensive reload-time hot path, but its result shape is structured computation state rather than an HTTP resource. The existing symbol index cache already maps cleanly onto `Cache API` because it stores generated JSON fetch responses, while preprocess truth needs exact invalidation against source/include/macro inputs and safe corruption fallback.
- Decision:
  - Persist only precise composite preprocess snapshots, not diagnostics, semantic tokens, hover/completion payloads, or fast/local preprocess results.
  - Limit persisted scope to generated/read-only viewer file ids; `virtual:` workspace/edit files are excluded.
  - Store persisted preprocess snapshots in `IndexedDB`, not `Cache API`.
  - Require exact fingerprint invalidation using:
    - `fileId`
    - current file `sourceHash`
    - `reachableSourceFingerprint`
    - external macro fingerprint
    - precision mode
    - preprocess snapshot schema version
  - Keep persistence outside `hlsl-preprocessor.ts`; evaluator remains pure and synchronous while worker orchestration owns restore/write/evict behavior.
- Consequences:
  - Reloads can skip expensive precise preprocess recomputation for stable generated files without weakening correctness for workspace/edit flows.
  - Symbol caching and preprocess caching intentionally use different storage mechanisms because their invalidation and data shapes differ.
  - Corrupt, stale, or partial persisted preprocess snapshots are easy to discard because restore is exact-match only and falls back to fresh compute.

## 2026-03-10 - Docs pipeline is Astro-native content/MDX plus expressive-code and public-only Pagefind

- Status: Accepted
- Context: the repo had already moved public docs and `/ide/docs` help onto Astro content collections, but code-block rendering, docs/help markdown features, and search indexing were still partially custom and inconsistent. Public docs also needed a standard path for future richer authoring without dragging IDE/runtime semantics into the same migration.
- Decision:
  - Keep the docs pipeline Astro-native:
    - public authored docs accept `.md` and optional `.mdx`
    - `/ide/docs` help remains markdown-only in this tranche
  - Use `astro-expressive-code` as the fenced-code renderer for public docs and IDE help instead of reviving the retired repo-local `highlight.js` wrapper contract.
  - Standardize shared markdown authoring features through shared Astro remark/rehype plugins:
    - directives/admonitions
    - math via KaTeX
    - external-link normalization
  - Generate `pagefind` search indexes only for indexable public docs/home routes; `/ide*` and current `noindex` support surfaces remain excluded.
  - Keep `sanitize-html` limited to the real string-HTML boundary for `/ide/docs` compiled help HTML instead of wrapping the public Astro `<Content />` path in post-render sanitization.
- Consequences:
  - Public docs authoring can grow into MDX without changing route shape or dragging IDE/runtime contracts into the same surface.
  - Docs/help code-block output is now standardized around expressive-code rather than a local highlight wrapper that required bespoke CSS/DOM maintenance.
  - Search indexing is available as build output now (`dist/pagefind/**`), while search UI can stay a later tranche.
  - Sanitization responsibility stays narrow and explicit, which reduces the chance of mixing AST-based rendering concerns with string-HTML mount concerns.
## 2026-03-14 - Build owns fresh viewer-v2 generation; preview is dist-only

- Context:
  - The IDE runtime reads generated `viewer-v2` payloads from static files copied into `dist/generated/**`.
  - The previous script contract regenerated `book/public/generated/**` in `prepreview`, but `astro preview` still served the already built `dist/**` tree.
  - That allowed `book/public/generated/**` and `dist/generated/**` to drift, which could leave preview serving stale or missing IDE data after a build that did not refresh generated artifacts first.
- Decision:
  - `pnpm build` now refreshes `viewer-v2` generated payloads before Astro build output is produced.
  - `pnpm preview` no longer regenerates source-side viewer data and is treated as a pure static `dist/**` preview step.
- Rationale:
  - The build artifact must already contain the exact generated payloads the preview server will expose.
  - Regenerating source artifacts after the build cannot help `astro preview`, and it makes the source tree look newer than the served `dist/**` tree.
- Consequences:
  - Local `build -> preview` now uses one coherent generated snapshot.
  - If a user wants newer IDE data in preview, the correct refresh step is rerunning `pnpm build`, not `pnpm preview` alone.

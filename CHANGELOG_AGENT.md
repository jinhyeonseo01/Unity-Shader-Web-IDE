# CHANGELOG_AGENT

Historical completed-work log entries were cleared by user request.
Record future cycle results here from this point onward.

## 2026-03-10

- Refactored preprocess truth for external macro branch precision:
  - conditional directive line state is now recorded post-evaluation, so taken `#elif` / `#else` lines agree with the branch body on active/inactive truth
  - preprocess state now keeps an active-define descriptor table alongside the compatibility `defines` set, preserving source/kind/line/guard/replacement metadata for the selected active variant
  - nested derived defines and selected conditional macro variants such as `MAIN_LIGHT_CALCULATE_SHADOWS`, `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR`, `SAMPLE_SHADOWMASK`, and `CALCULATE_BAKED_SHADOWS` now feed the same truth model used by semantic highlighting and diagnostics
  - added `tools/check-intellisense-preprocess.mjs` runtime regressions and wired them into `pnpm check:intellisense-v2`
  - verified the tranche with `pnpm check:intellisense-v2` and `pnpm build`
- Changed the macro preset baseline from `None` to an explicit engine-default preset:
  - added a `Default` preset for the viewer's baseline engine/platform macros (`SHADER_API_D3D11`, `UNITY_UV_STARTS_AT_TOP`, `UNITY_REVERSED_Z`)
  - kept `None` as an explicit opt-out preset instead of the initial default state
  - aligned initial `localStorage` fallback and the preset dropdown's loading HTML to start from `Default`
  - bumped the persisted macro-settings schema so legacy empty-state storage now migrates to `Default` while explicit new-version `None` remains preserved
- Expanded the IDE highlight macro catalog and helper-source coverage:
  - added missing Unity/URP external keywords such as `_FORWARD_PLUS`, decal/DBuffer variants, reflection/lightmap variants, DOTS instancing, motion-vector, and debug/editor flags to the built-in macro catalog
  - added new preset bundles for deferred decals, reflection probes, DOTS instancing, and motion vectors while keeping `_FORWARD_PLUS` and `_CLUSTER_LIGHT_LOOP` visible together for compatibility-learning workflows
  - taught current-context extraction to include macros supplied through known `#include_with_pragmas` helper files such as `ProbeVolumeVariants`, `RenderingLayers`, `DOTS`, `FoveatedRenderingKeywords`, and the forward-plus compatibility helper
  - extended `tools/check-intellisense-v2.mjs` so the expanded built-in, preset, and helper contract is guarded by source-level assertions
- Reviewed the current highlight macro catalog against Unity/URP keyword sources and deferred a follow-up expansion pass:
  - confirmed the current built-in list is still the initial four-group `Core + Platform` subset
  - confirmed current-context extraction only sees direct host `.shader` pragmas/defines and misses `#include_with_pragmas` helper keyword sources
  - added a backlog item to expand built-in groups/presets and cover omitted external keywords such as `_FORWARD_PLUS`, decal/DBuffer variants, reflection/debug/LOD keywords, deferred/render-pass keywords, and DOTS/motion-vector-adjacent controls
- Reviewed the new external-macro-driven inactive-branch path and deferred a follow-up precision fix:
  - external macros are already injected into preprocessing correctly
  - the remaining mismatch appears to come from conditional directive-line state being recorded before `#elif` / `#else` update the active frame
  - added a new backlog item to tighten directive-line branch-state precision and add a focused regression for `defined(...)` tokens on taken conditional lines
  - expanded that backlog item to also cover nested conditional `#define` propagation and selected macro-variant tracking cases such as `MAIN_LIGHT_CALCULATE_SHADOWS`, `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR`, `SAMPLE_SHADOWMASK`, and `CALCULATE_BAKED_SHADOWS`
- Expanded the IDE highlight-settings popover into a real external-macro control surface:
  - added built-in preset bundles, JSON export/import, saved custom macros, and current shader-context sections
  - persisted macro state through `localStorage` and wired toolbar UI rendering through shared macro metadata
- Added worker-side external macro support:
  - new internal LS requests `setExternalMacros` and `getMacroControlCatalog`
  - `parseDocument` / preprocessor now accept `externalDefines`, and open documents are reparsed when macro state changes
  - diagnostics, conditional macro highlight, and inactive branch dimming now observe the same external-macro state
- Extended validation source checks for the new macro-control contract and verified the tranche with `pnpm build` and `pnpm check:intellisense-v2`
- Refined highlight-settings dismissal behavior:
  - added a close button in the popover header
  - removed outside-click/body-wheel auto-dismiss so hover/click/scroll inside the popover keeps focus on the popover itself
  - tab/file/navigation actions still close the popover explicitly when the active workbench context changes
- Exposed inactive-branch semantic dimming in the IDE UI:
  - added a toolbar highlight-settings button and popover in the left workbench toolbar group
  - wired a persisted default-off toggle for inactive-branch dimming through `localStorage` and the existing `dimInactiveSemanticTokens` theme path
  - reserved a lower macro-controls section in the popover for a later tranche
- Polished the dimming control path:
  - avoided redundant Monaco theme re-registration when the toggle value does not actually change
  - made keyboard-driven workbench actions dismiss the popover
  - added explicit root dataset defaulting plus popover `aria-controls`/focus handoff for better UI consistency
- Deferred the next related follow-up:
  - per-macro controls inside the new highlight-settings popover are tracked as a separate backlog item
- Added two new pending backlog items after a deeper review of the built output and homepage implementation:
  - a dist-based SEO/indexability audit backlog item focused on sitemap quality, homepage/search metadata strength, structured-data coverage, and route eligibility policy
  - a homepage renewal planning backlog item focused on replacing the current docs-shell gateway presentation with a stronger product landing for the Unity Web Shader IDE
- Completed the SEO/indexability hardening tranche:
  - moved sitemap and runtime robots/structured-data behavior onto one shared route policy
  - narrowed indexability to primary docs/home + IDE code surfaces, while imported docs and thin locale home shells now render `noindex` and stay out of sitemap output
  - reframed `/` and `/en/` home metadata/`h1` around `Unity Web Shader IDE`
  - strengthened `pnpm check:seo-indexability`, which now passes on the new `dist/**` output (`80 sitemap URLs checked`)
- Discovered and deferred a separate validation issue:
  - `pnpm check` / `pnpm exec astro check` currently fail during `astro sync` on this Windows environment with `GenerateContentTypesError: spawn EPERM`

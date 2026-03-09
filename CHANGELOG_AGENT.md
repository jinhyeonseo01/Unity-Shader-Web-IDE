# CHANGELOG_AGENT

Historical completed-work log entries were cleared by user request.
Record future cycle results here from this point onward.

## 2026-03-10

- Expanded the IDE highlight-settings popover into a real external-macro control surface:
  - added built-in preset bundles, JSON export/import, saved custom macros, and current shader-context sections
  - persisted macro state through `localStorage` and wired toolbar UI rendering through shared macro metadata
- Added worker-side external macro support:
  - new internal LS requests `setExternalMacros` and `getMacroControlCatalog`
  - `parseDocument` / preprocessor now accept `externalDefines`, and open documents are reparsed when macro state changes
  - diagnostics, conditional macro highlight, and inactive branch dimming now observe the same external-macro state
- Extended validation source checks for the new macro-control contract and verified the tranche with `pnpm build` and `pnpm check:intellisense-v2`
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

---
title: Reference Graph Implementation Spec
description: Canonical runtime contract for Shader Reference Graph modules.
updated: 2026-03-14
spec_version: 6
---

# Reference Graph Implementation

Scope: `src/scripts/reference-graph/**` runtime behavior.

## 1. Purpose

- Visualize include relationships from viewer manifest as an interactive graph.
- Support root-centric exploration (depth, direction, filtering, navigation).

## 2. Canonical Data Source

- Canonical source: `book/public/generated/<version>/viewer-v2/manifest.json`
  - `files[]`
  - `includeGraph[]`
- Does not use symbol chunk indexes.

## 3. Module Ownership

- `types.ts`: minimal graph runtime types.
- `reference-graph-core.ts`: pure graph model/traversal/layout scoring.
- `reference-graph-force.ts`: pure force simulation and geometry update helpers.
- `i18n.ts`: graph locale/text catalog and formatting helpers (`ko/en/zh/ja`).
- `url-state.ts`: URL option parsing for layout/traversal/representative modes.
- `reference-graph-runtime-types.ts`: runtime-only graph UI state, viewport/pointer types, render callback contracts, and graph runtime constants.
- `reference-graph-layout.ts`: root markup mount/query, control icon mount, and error rendering.
- `reference-graph-controls.ts`: control/search/status/settings/history UI sync, root-selection/history actions, overlay open-close/reset, and search-result rendering.
- `reference-graph-scene.ts`: SVG node/edge scene assembly plus node-level event wiring for hover, root selection, link actions, and transient-node actions.
- `reference-graph-render.ts`: traversal/layout-driven render orchestration, geometry refresh, viewport helpers, simulation motion, and drag/pan/touch runtime behavior.
- `reference-graph-interactions.ts`: UI event registration and interaction-to-runtime wiring only; delegates control actions to `reference-graph-controls.ts` and motion handling to `reference-graph-render.ts`.
- `reference-graph-persisted-state.ts`: host-facing persisted graph root/settings dataset contract plus normalization/parse helpers.
- `reference-graph.ts`: thin bootstrap facade only:
  - manifest load
  - initial root resolution
  - runtime-state creation
  - helper composition
  - mount error boundary
- `../shared/http/fetch-json.ts`: shared no-store JSON fetch helper.
- `../shader-viewer-v2/graph/events.ts`: shared host/runtime event contract (`set-root`).

## 4. Runtime Pipeline

1. Load manifest.
2. Build graph model (nodes/edges/indexes).
3. Resolve initial root (`query > dataset > fallback`).
4. Traverse from root (direction/depth/filter aware).
5. Compute base layout (radial/topology-aware).
6. Run constrained force simulation.
7. Render/refresh SVG geometry.

## 5. Interaction Contract

- Pan/zoom/drag on graph canvas.
- Root switching from node/search/history.
- Graph root selection and settings overlay values persist through the host graph root dataset:
  - `data-file-id` stores the last selected root file
  - `data-rg-overlay-settings` stores normalized settings-overlay state
  - runtime mutations must keep that dataset synced so host recent-history persistence and later graph bootstrap read the same state
- In the embedded IDE mobile layout, collapsing the top `Files` panel must not shrink the graph canvas row; the graph workbench continues consuming the remaining vertical space.
- Node file-link action always navigates to the canonical IDE code route (`/ide`, `/en/ide`, `/zh/ide`, `/ja/ide`) with `?file=<fileId>`.
- Host workbench export remains intentionally disabled while the graph page is active; graph exploration state is shareable through page URL/history, but it does not participate in file/ZIP export flows.
- Manifest file metadata uses `displayPath` for search/filter/display text only; it is not a public-route contract.
- Graph control/search button labels and aria texts are locale-aware (`ko/en/zh/ja`) and resolve from host locale (`data-svv2-locale` first, then `document.documentElement.lang`).
- Graph overlay controls (search/settings/history panels and buttons) use Noto Sans UI typography and compact density tuned for readability in both desktop and mobile viewports.
- Search/settings overlay panels should follow the same restrained VS-dark panel grammar as IDE detailed settings:
  - accent top rule
  - compact title/description head
  - rounded grouped sections for inputs/results/tuning blocks
  - pill-style tabs that match the IDE settings tone instead of a separate bespoke graph-only popup language
- Temporary node exclusion in session state only.
- URL sync for root/depth/direction/view options.
- Visible graph-scene commits should keep render ownership split by concern:
  - controls/history/search/status live in `reference-graph-controls.ts`
  - SVG scene assembly lives in `reference-graph-scene.ts`
  - geometry/motion/view transforms live in `reference-graph-render.ts`
  - event registration lives in `reference-graph-interactions.ts`

## 6. Layout/Scoring Policy (Minimal)

- Topology-first layout with force-based stabilization.
- Representative edge selection supports:
  - primary
  - auxiliary-primary (near tie)
  - non-primary reference edges
- Root relevance scores are neighborhood-based and used for node emphasis.
- File search should use prebuilt file-type buckets (`all/shader/hlsl/compute`) and prefix-narrowing query cache to reduce repeated full-list scoring on incremental typing.

## 7. Invariants

1. Must not mutate source manifest.
2. Rendering should degrade gracefully for dense graphs (no hard failure).
3. Root/history transitions must preserve consistent graph state.
4. Persisted graph root/settings restore must not depend on the current editor file; graph page memory is independent from ordinary IDE file-open flow.
5. IDE host embedding depends on fixed workbench row ownership; graph runtime must assume the main row is `toolbar/tabs/workbench/footer` with non-code tab-row collapse handled by host page mode.
6. No non-IDE-host navigation contract remains.

## 8. Validation Commands

- `pnpm check:ide-layout`
- The layout checks `check:refgraph-layout`/`check:refgraph-primary` read the removed v2 manifest and were deleted with it (2026-11-25); they could be rebuilt on the Index v5 include graph.

Details are operational and kept in workflow docs (`docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`).

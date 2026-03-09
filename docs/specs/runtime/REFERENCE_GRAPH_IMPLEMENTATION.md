---
title: Reference Graph Implementation Spec
description: Canonical runtime contract for Shader Reference Graph modules.
updated: 2026-03-10
spec_version: 3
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
- `reference-graph.ts`: UI orchestration, event wiring, URL sync, rendering loop.
- `../shared/http/fetch-json.ts`: shared no-store JSON fetch helper.
- `../shader-viewer-v2/graph/events.ts`: shared host/runtime event contract (`set-root`).

Compatibility pointer:
- `src/scripts/shader-viewer/REFERENCE_GRAPH_IMPLEMENTATION.md` remains pointer-only.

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
- In IDE-embedded graph host (`.shader-viewer-v2-graph-root`), node file-link action navigates to the canonical IDE code route (`/ide`, `/en/ide`, `/zh/ide`, `/ja/ide`) with `?file=<fileId>`.
- In non-IDE hosts, node file-link action keeps using manifest `routePath` navigation.
- Graph control/search button labels and aria texts are locale-aware (`ko/en/zh/ja`) and resolve from host locale (`data-svv2-locale` first, then `document.documentElement.lang`).
- Graph overlay controls (search/settings/history panels and buttons) use Noto Sans UI typography and compact density tuned for readability in both desktop and mobile viewports.
- Temporary node exclusion in session state only.
- URL sync for root/depth/direction/view options.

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
4. IDE host embedding depends on fixed workbench row ownership; graph runtime must assume the main row is `toolbar/tabs/workbench/footer` with non-code tab-row collapse handled by host page mode.

## 8. Validation Commands

- `pnpm check:ide-layout`
- `pnpm check:refgraph-layout`
- `pnpm check:refgraph-primary`

Details are operational and kept in workflow docs (`docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`).

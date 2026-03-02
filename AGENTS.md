# AI Spec Index

This file is the single entry point for AI/code agents to find project specs quickly.

## Read Order

1. `PROJECT_STRUCTURE.md`
2. `README.md`
3. Domain specs listed below

## Domain Specs

1. `src/scripts/shader-viewer/BOOTSTRAP_SPEC.md`
   - Canonical runtime spec for Shader Code Viewer bootstrap flow, data contracts, and cache policy.
2. `src/scripts/shader-viewer/INTELLISENSE_V2_SPEC.md`
   - Canonical runtime spec for Shader Viewer V2 Worker LS architecture, data contracts, and routing semantics.
3. `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`
   - Canonical runtime/interaction spec for Reference Graph Viewer.
4. `tools/GENERATION_SCRIPTS_SPEC.md`
   - Source-of-truth behavior spec for generation scripts (`tools/*.mjs`).
5. `tools/PACKAGE_FALLBACK_POLICY.md`
   - Required package resolution/copy policy when root `Packages/` is incomplete.
6. `tools/SITE_COUNTER_SPEC.md`
   - Cloudflare Pages + D1 site counter API/data/cache policy.

## Compatibility Note

1. `src/scripts/shader-viewer/REFERENCE_GRAPH_IMPLEMENTATION.md` is a compatibility pointer only.
2. Use `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md` as the canonical graph spec.

## Generated vs Source-of-Truth

1. Generated content (`book/generated/**`, `book/public/generated/**`, `dist/**`) is not canonical source.
2. Runtime and tooling behavior must be updated in source files/specs first, then regenerated if needed.

## Maintenance Rule

When a new spec is added or an existing spec is renamed, update this file and the README "AI Spec Index" section in the same change.

## Agent Working Rules

1. Leave lightweight code comments as feature/intent hints where behavior is not obvious.
2. For each behavior-changing task, update the relevant spec in the same change.
3. Before implementation or investigation, scan the specs in the Read Order first.
4. After reading specs, scan the code paths referenced by those specs before editing.

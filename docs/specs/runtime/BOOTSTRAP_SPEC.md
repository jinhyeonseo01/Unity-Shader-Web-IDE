---
title: Shader Viewer v1 Bootstrap Spec (Retired)
description: Retirement note for the removed v1 bootstrap/runtime path.
updated: 2026-03-10
spec_version: 4
---

# Shader Viewer v1 Bootstrap Spec (Retired)

The v1 bootstrap/runtime path formerly rooted at `src/scripts/shader-viewer/bootstrap.ts` was retired on 2026-03-10.

## Status

- `src/scripts/shader-viewer/**` is removed from the active codebase.
- `data-shader-viewer-root` is a regression marker and must not reappear in active runtime code.
- `/generated/<version>/viewer/**` is not a supported public/runtime contract.

## Replacement

- Canonical runtime contract: `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Canonical reference graph contract: `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`
- Canonical generation contract: `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`

## Maintenance Rule

- Do not add new imports, shims, or tooling that revive the retired v1 bootstrap path.
- If historical context is needed, use git history rather than reintroducing runtime/spec content here.

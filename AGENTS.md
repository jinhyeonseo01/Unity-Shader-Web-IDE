---
title: AI Spec Index
description: Entry point for agents to understand project structure and canonical specs.
updated: 2026-03-04
doc_type: agent-index
---

# AI Spec Index

This is the single entry point for AI/code agents.

## Read Order

1. `PROJECT_STRUCTURE.md`
2. `README.md` (AI Spec Index section)
3. Domain specs below (only when needed)

## Domain Specs (Canonical)

1. `src/scripts/shader-viewer/BOOTSTRAP_SPEC.md`
2. `src/scripts/shader-viewer/INTELLISENSE_V2_SPEC.md`
3. `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`
4. `tools/GENERATION_SCRIPTS_SPEC.md`
5. `tools/PACKAGE_FALLBACK_POLICY.md`
6. `tools/SITE_COUNTER_SPEC.md`

## Workflow Skills (Optional Runbooks)

1. `docs/skills/SHADER_VIEWER_WORKFLOWS.md`
   - Task-oriented checklists and operation flows extracted from core specs.
   - Not canonical for runtime contracts.

## Compatibility Note

1. `src/scripts/shader-viewer/REFERENCE_GRAPH_IMPLEMENTATION.md` is a pointer-only file.
2. Canonical graph spec is `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`.

## Source Of Truth Rule

1. Generated outputs (`book/generated/**`, `book/public/generated/**`, `dist/**`) are artifacts.
2. Change behavior in source/spec first, then regenerate.

## Maintenance Rule

When adding/renaming specs, update this file and README `AI Spec Index` in the same change.

## Agent Working Rules

1. Read this index before investigation or implementation.
2. Leave lightweight intent comments where behavior is non-obvious.
3. For behavior changes, update relevant canonical specs in the same change.
4. Scan referenced code paths after reading the spec and before editing.

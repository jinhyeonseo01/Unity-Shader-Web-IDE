---
title: Spec Index
description: Canonical map of specs, runbooks, compatibility pointers, and non-canonical docs.
updated: 2026-03-12
spec_version: 3
---

# Spec Index

## 1. Purpose

- This is the single lookup table for canonical specs in the repository.
- It distinguishes source-of-truth documents from runbooks, compatibility pointers, and generated artifacts.

## 2. Documentation Taxonomy

### 2.1 Canonical Specs

- Live in `docs/specs/**`.
- Define behavior, ownership, invariants, boundaries, and file-location contracts.

### 2.2 Runbooks

- Live in `docs/runbooks/**`.
- Capture task-oriented recipes, regeneration steps, checklists, and operational flows.
- Must not contradict canonical specs.

### 2.3 Compatibility Pointers

- Live at historical paths under root, `tools/**`, and `src/scripts/**`.
- Stay short and point to the canonical document.
- Should not carry independent contract content.

### 2.4 Non-Canonical Docs

- Generated artifacts:
  - `book/public/generated/**`
  - `dist/**`
- Imported/source notes:
  - `book/imported/**`
- Temporary reports:
  - `tools/reports/**/*.tmp.md`

These are not maintained as contract documents.

## 3. Canonical Spec Map

- Repository structure and documentation layout:
  - `docs/specs/PROJECT_STRUCTURE.md`
- Shader Viewer v2 runtime and schema contract:
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Shader Viewer v2 preprocess truth, branch analysis, and inactive-branch visual flow:
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Public docs/help content, markdown rendering, code blocks, and search indexing:
  - `docs/specs/platform/DOCS_PIPELINE_SPEC.md`
- Reference graph runtime:
  - `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`
- Generation pipeline and shared config:
  - `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
- Package fallback policy:
  - `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`
- Cloudflare Pages + D1 site counter:
  - `docs/specs/platform/SITE_COUNTER_SPEC.md`
- Operational workflow runbook:
  - `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`

Retired runtime:

- `docs/specs/runtime/BOOTSTRAP_SPEC.md` exists only as a short retirement note for the removed v1 bootstrap path.

## 4. Reorganization Rules

- Keep:
  - canonical specs in `docs/specs/**`
  - runbooks in `docs/runbooks/**`
  - agent continuity files at root
- Demote:
  - historical spec copies under `tools/**` and `src/scripts/**` to pointer docs
  - manual one-off maintenance helpers under `tools/manual/**`
- Exclude:
  - generated outputs and temporary reports from spec-maintenance targets

## 5. Update Policy

1. When behavior changes, update the canonical spec in the same change whenever practical.
2. If a historical path is already in use, keep a pointer doc there instead of maintaining a second contract copy.
3. New canonical specs should default to `docs/specs/**`.
4. New operational checklists should default to `docs/runbooks/**`.
5. If a document no longer describes an active system, delete it or replace it with a concise pointer/deprecation note.

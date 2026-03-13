---
title: Spec Index
description: Canonical map of specs, reader paths, and source-of-truth boundaries.
updated: 2026-03-13
spec_version: 4
---

# Spec Index

## 1. Purpose

- This is the single lookup table for canonical specs in the repository.
- It distinguishes source-of-truth documents from runbooks, compatibility pointers, and generated artifacts.
- It should also answer two questions quickly:
  - which document should be read first for a given task
  - which document owns the final contract for a given subsystem

## 2. Recommended Reading Routes

### 2.1 Shader Viewer / Runtime Reader Path

Read in this order when the task is about `/ide*`, worker behavior, highlight analysis, navigation, or runtime architecture:

1. `docs/specs/PROJECT_STRUCTURE.md`
   - overall repository map
   - runtime surfaces
   - where each canonical spec lives
2. `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md`
   - startup, file-open, update, presentation, and interactive request flow
   - use this first when the goal is to understand how the runtime behaves
3. `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
   - stable ownership, route surface, schema, RPC, highlighting, and runtime invariants
4. `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
   - include-aware branch truth, precision modes, active defines, caches, and downstream preprocess consumers
5. `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`
   - `/ide/graph` only

### 2.2 Generation / Data Pipeline Reader Path

Read in this order when the task is about generation, emitted JSON, or package-source policy:

1. `docs/specs/PROJECT_STRUCTURE.md`
2. `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
3. `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`

### 2.3 Docs / Site Pipeline Reader Path

Read in this order when the task is about authored docs, markdown rendering, help docs, or search/indexability:

1. `docs/specs/PROJECT_STRUCTURE.md`
2. `docs/specs/platform/DOCS_PIPELINE_SPEC.md`
3. `docs/specs/platform/SITE_COUNTER_SPEC.md` if the task touches the topbar counter/API path

## 3. Question-Based Spec Map

- Where is the repository/module map?
  - `docs/specs/PROJECT_STRUCTURE.md`
- Where is the reader-oriented runtime flow?
  - `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md`
- Where is the top-level Shader Viewer v2 runtime contract?
  - `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Where is preprocess truth / branch analysis / cache behavior?
  - `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- Where is `/ide/graph` ownership and behavior?
  - `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`
- Where is public docs/help rendering and search behavior?
  - `docs/specs/platform/DOCS_PIPELINE_SPEC.md`
- Where is generation/orchestration behavior?
  - `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
- Where is package fallback policy?
  - `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`
- Where is the topbar counter/platform API contract?
  - `docs/specs/platform/SITE_COUNTER_SPEC.md`
- Where is the operational/localhost workflow?
  - `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`

Retired runtime note:

- `docs/specs/runtime/BOOTSTRAP_SPEC.md` exists only as a short retirement note for the removed v1 bootstrap path.

## 4. Documentation Taxonomy

### 4.1 Canonical Specs

- Live in `docs/specs/**`.
- Define behavior, ownership, invariants, boundaries, and file-location contracts.

### 4.2 Runbooks

- Live in `docs/runbooks/**`.
- Capture task-oriented recipes, regeneration steps, checklists, and operational flows.
- Must not contradict canonical specs.

### 4.3 Compatibility Pointers

- Live at historical paths under root, `tools/**`, and `src/scripts/**`.
- Stay short and point to the canonical document.
- Should not carry independent contract content.

### 4.4 Non-Canonical Docs

- Generated artifacts:
  - `book/public/generated/**`
  - `dist/**`
- Imported/source notes:
  - `book/imported/**`
- Temporary reports:
  - `tools/reports/**/*.tmp.md`

These are not maintained as contract documents.

## 5. Update Policy

1. When behavior changes, update the canonical spec in the same change whenever practical.
2. If a historical path is already in use, keep a pointer doc there instead of maintaining a second contract copy.
3. New canonical specs should default to `docs/specs/**`.
4. New operational checklists should default to `docs/runbooks/**`.
5. If a document no longer describes an active system, delete it or replace it with a concise pointer/deprecation note.

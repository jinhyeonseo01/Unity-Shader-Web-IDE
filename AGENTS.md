---
name: learning-modern-unity-shaders-agent-entrypoint
version: 1.1.0
description: Fast-start entrypoint for agents. Detailed working rules live in AGENT_RULES.md.
---

# Agent Entrypoint

This file is the short project index. Detailed implementation and review rules live in `AGENT_RULES.md`.

## 1. Required Read Order

1. `AGENT_RULES.md`
2. `CURRENT_PLAN.md`
3. `TODOS.md`
4. `CHANGELOG_AGENT.md`
5. `DECISIONS.md`
6. `docs/specs/SPEC_INDEX.md`
7. The relevant canonical spec under `docs/specs/**`
8. The matching runbook under `docs/runbooks/**` if the task is operational

## 2. Canonical Locations

- Root agent entry/state files:
  - `AGENTS.md`
  - `AGENT_RULES.md`
  - `CURRENT_PLAN.md`
  - `TODOS.md`
  - `CHANGELOG_AGENT.md`
  - `DECISIONS.md`
- Canonical specs: `docs/specs/**`
- Operational runbooks: `docs/runbooks/**`
- Compatibility pointers only:
  - root `PROJECT_STRUCTURE.md`
  - spec stubs under `tools/**`
  - spec stubs under `src/scripts/**`
- Not source of truth:
  - `book/public/generated/**`
  - `dist/**`
  - temporary reports under `tools/reports/**`

## 3. Spec Map

- `docs/specs/SPEC_INDEX.md`
- `docs/specs/PROJECT_STRUCTURE.md`
- `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md`
- `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md`
- `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`
- `docs/specs/platform/DOCS_PIPELINE_SPEC.md`
- `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
- `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`
- `docs/specs/platform/SITE_COUNTER_SPEC.md`
- `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`

## 4. Working Expectations

- Behavior, ownership, or file-location changes should update the canonical spec in the same change whenever practical.
- Edit canonical specs first and keep compatibility-pointer docs short.
- Record deferred follow-up work in `TODOS.md`.
- Record meaningful project-level decisions in `DECISIONS.md`.
- Keep `CURRENT_PLAN.md` aligned with the next safe execution point.

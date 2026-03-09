# DECISIONS

## 2026-03-09 - Canonical documentation layout

- Status: Accepted
- Context: project specs were distributed across root, `tools/`, `src/scripts/`, and `docs/skills/`, so there was no single predictable place to look for source-of-truth contracts.
- Decision: keep canonical specs in `docs/specs/**`, keep operational runbooks in `docs/runbooks/**`, reserve the root for agent entry/state files, and leave legacy paths as pointer documents only.
- Consequences: lookup becomes predictable, compatibility is preserved for existing references, and future behavior/path changes must update the canonical docs first.

## 2026-03-10 - Interactive LS cancellation model

- Status: Accepted
- Context: interactive IntelliSense reads were all posted to the worker with no cancel path, so rapid typing/navigation could keep obsolete completion/hover/definition work alive and let stale responses race with newer cursor state.
- Decision: use `stale-drop + protocol cancel` for interactive read features only in tranche 1. Main thread tracks per-`feature:fileId` request generations and Monaco cancellation tokens; worker receives `cancelRequest` and supports cooperative partial preemption via `RequestControl` checkpoints in query-engine/resolver stages.
- Consequences: perceived responsiveness improves without redesigning diagnostics scheduling yet, canceled requests stop warning paths, and a later tranche can reuse the same cancellation primitives for diagnostics/background work if needed.

# DECISIONS

## 2026-03-09 - Canonical documentation layout

- Status: Accepted
- Context: project specs were distributed across root, `tools/`, `src/scripts/`, and `docs/skills/`, so there was no single predictable place to look for source-of-truth contracts.
- Decision: keep canonical specs in `docs/specs/**`, keep operational runbooks in `docs/runbooks/**`, reserve the root for agent entry/state files, and leave legacy paths as pointer documents only.
- Consequences: lookup becomes predictable, compatibility is preserved for existing references, and future behavior/path changes must update the canonical docs first.

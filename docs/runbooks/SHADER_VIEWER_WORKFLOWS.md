---
title: Shader Viewer Workflows
description: Task-oriented runbooks extracted from canonical specs.
updated: 2026-03-10
doc_type: workflow-skill
---

# Shader Viewer Workflows

This document is an operational runbook ("skill-style" guide).  
Canonical runtime contracts remain in spec files.

## 1. Regenerate Viewer Data

### Full pipeline

```bash
pnpm gen:all
```

### Viewer v2 only

```bash
pnpm gen:shader-viewer-index-v2
pnpm check:shader-viewer-index-v2
```

## 2. IDE Page Shows Empty File List

1. Verify `viewer-v2/manifest.json` exists under target version.
2. Verify `manifest.schemaVersion` is `"4.0"`.
3. Verify `domainIndexPaths`, `typeTablePaths`, `bindingTablePaths` are present.
4. Re-run v2 generation + verify command.
5. Hard refresh browser to invalidate stale runtime cache.

## 3. IntelliSense Looks Incomplete

1. Confirm symbols are fully loaded (UI loading badge disappears).
2. Check include graph and file id validity in manifest.
3. Re-run generation scripts for the same version directory.
4. Validate v2 chunks with `pnpm check:shader-viewer-index-v2`.

## 4. Package Source Missing

If root `Packages/` is incomplete:

1. Follow `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`.
2. Copy required packages from `PackageLoader`.
3. Re-run generation.

## 5. Pre-Deploy Checklist

1. `pnpm check`
2. `pnpm check:shader-viewer-index-v2`
3. `pnpm check:seo-indexability`
4. `pnpm build`
5. Spot-check routes:
   - `/ide/`
   - `/ide/workspaces/`
   - `/ide/docs/`
   - `/en/ide/`

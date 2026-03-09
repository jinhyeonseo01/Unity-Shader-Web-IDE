---
title: Shader Viewer Workflows
description: Task-oriented runbooks extracted from canonical specs.
updated: 2026-03-10
doc_type: workflow-skill
---

# Shader Viewer Workflows

This document is an operational runbook.  
Canonical runtime contracts remain in spec files.

## 1. Regenerate IDE Data

### Supported pipeline

```bash
pnpm gen:all
```

`pnpm gen:all` is a thin wrapper around:

```bash
pnpm gen:shader-viewer-index-v2
pnpm check:shader-viewer-index-v2
```

### Manual helpers

- One-off maintenance helpers live under `tools/manual/**`.
- They are intentionally not part of the default build/dev flow.

## 2. IDE Page Shows Empty File List

1. Verify `viewer-v2/manifest.json` exists under the target version.
2. Verify `manifest.schemaVersion` is `"4.0"`.
3. Verify `domainIndexPaths`, `typeTablePaths`, and `bindingTablePaths` are present.
4. Re-run v2 generation + verify.
5. Hard refresh the browser to invalidate stale runtime cache.

## 3. IntelliSense Looks Incomplete

1. Confirm symbols are fully loaded (UI loading badge disappears).
2. Check include graph and file id validity in `manifest.json`.
3. Re-run generation scripts for the same version directory.
4. Validate v2 chunks with `pnpm check:shader-viewer-index-v2`.

## 4. Package Source Missing

If root `Packages/` is incomplete:

1. Follow `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`.
2. Copy required packages from `PackageLoader`.
3. Re-run generation.

## 5. Pre-Deploy Checklist

1. `pnpm check`
2. `pnpm check:intellisense-v2`
3. `pnpm check:seo-indexability`
4. `pnpm build`
5. Spot-check routes:
   - `/ide/`
   - `/ide/workspaces/`
   - `/ide/index/`
   - `/ide/graph/`
   - `/ide/docs/`
   - `/en/ide/`

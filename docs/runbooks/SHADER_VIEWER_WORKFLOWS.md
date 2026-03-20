---
title: Shader Viewer Workflows
description: Task-oriented runbooks extracted from canonical specs.
updated: 2026-03-14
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
3. Verify `manifest.files.length > 0`.
4. Verify `domainIndexPaths`, `typeTablePaths`, and `bindingTablePaths` are present.
5. Verify the first `manifest.files[*].filePath` actually exists under `viewer-v2/builds/<encoded-buildVersion>/...`.
6. If `manifest.json` returns `200` but `files.length === 0`, treat that as a generation failure, not a browser/runtime fetch issue:
   - current generator input ownership is flat-root bootstrap payloads under `viewer-v2/files`, `domains`, `types`, and `bindings`
   - `viewer-v2/builds/**` is publish output, not a clean-deploy prerequisite
   - an empty manifest publish is a contract violation and should fail generation/build
7. Re-run v2 generation + verify.
8. Run `pnpm check:intellisense-v2` to exercise the synthetic clean-deploy regeneration guard.
9. Hard refresh the browser to invalidate stale runtime cache.

## 3. IntelliSense Looks Incomplete

1. Confirm symbols are fully loaded (UI loading badge disappears).
2. Check include graph and file id validity in `manifest.json`.
3. Refresh once before regenerating:
   - symbol hydration now evicts incompatible cached chunk/index entries automatically
   - interrupted chunk hydration should resume from the session checkpoint and already cached completed chunks after refresh/retry
4. Re-run generation scripts for the same version directory if the dev server still returns persistent generated-asset 404s after refresh.
5. Validate v2 chunks with `pnpm check:shader-viewer-index-v2`.

## 4. Package Source Missing

If root `Packages/` is incomplete:

1. Follow `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`.
2. Copy required packages from `PackageLoader`.
3. Re-run generation.

## 5. Pre-Deploy Checklist

Run the Astro-facing commands on a supported local runtime first.

- default pinned target: Node `22.12.0`
- additionally supported runtime: Node `24.12.0+`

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

## 6. Local Runtime Verification

Use the normal local command flow:

```bash
pnpm dev
pnpm build
pnpm preview
```

- `pnpm build` now refreshes `viewer-v2` generated data before Astro emits `dist/**`.
- `pnpm preview` serves the existing built `dist/**` tree and is not a regeneration step.
- `pnpm check:intellisense-v2` now includes a synthetic clean-deploy generator check that removes `viewer-v2/builds/**` from a temp tree and verifies regeneration still emits a non-empty manifest plus non-zero domain/type/binding indexes.

Local Astro commands are supported on:

- Node `22.12.0` or another Node `22.x` runtime that satisfies `>=22.12.0 <23`
- Node `24.12.0` or another Node `24.x` runtime that satisfies `>=24.12.0 <25`

`.nvmrc` and `.node-version` still pin Node `22.12.0` as the default local target.

- Pinned toolchain files:
  - `.nvmrc`
  - `.node-version`
- Guarded commands:
  - `pnpm dev`
  - `pnpm build`
  - `pnpm check`
  - `pnpm preview`
- Unsupported runtime behavior:
  - the repo now fails fast with a short toolchain message before Astro/Vite starts

Manual browser verification for this project should use `localhost`, not `127.0.0.1`, in the current Windows environment.

- Good:
  - `http://localhost:4321/`
  - `http://localhost:4321/ide/`
  - `http://localhost:4321/ide/?svv2Trace=1`
- Not reliable on this environment:
  - `http://127.0.0.1:4321/`
  - `http://127.0.0.1:4321/ide/`

Recommended smoke pass for the current `/ide*` runtime:

1. Run `pnpm check:intellisense-v2` first and treat unexpected failures as blockers before browser work.
2. Run `pnpm build`, then serve the built app on `http://localhost:4321`.
3. Start with `http://localhost:4321/ide/?svv2Trace=1` and confirm the IDE boots with Quick Start visible.
4. Open `<URP>/Shaders/Lit.shader` and confirm the editor is usable before precise warm-up finishes.
5. Enable precise tracking and verify `F12` reaches `<URP>/Shaders/LitForwardPass.hlsl`.
6. From the viewer, localize into Workspaces and confirm the runtime switches to `Assets/Localized/...` on the same host, keeps the localized file active, `Copy Link` restores the same workspace/file context, code-page `Export` downloads the current file, and Workspaces `ZIP Export` downloads the workspace archive.
   - On the Workspaces page, use the Files-panel workspace selector and compact workspace menu to create, switch, rename, and delete named workspaces, then confirm the active workspace persists across reload.
7. Smoke-check `http://localhost:4321/ide/index/`, `http://localhost:4321/ide/graph/`, `http://localhost:4321/ide/docs/`, and `http://localhost:4321/en/ide/`.
8. After runtime-trace default is back to `off`, verify a normal `http://localhost:4321/ide/` session stays trace-quiet unless `svv2Trace` or the persisted override is explicitly enabled.

Operational phase checkpoints for the current modularized bootstrap runtime:

1. Startup checkpoint:
   - With `?svv2Trace=1`, expect the startup flow to reach `workers-ready`, route/share/session restoration, `include-graph-built`, `worker-listeners-registered`, `registrations-complete`, and `mount-complete`.
   - Quick Start is the expected visible fallback when there is no initial file target on the `code` page.
2. Initial open checkpoint:
   - Opening `<URP>/Shaders/Lit.shader` should produce a readable Monaco model immediately.
   - Treat this as open-first verification: the file must become readable before any longer precise warm-up finishes.
3. Precise warm-up and navigation checkpoint:
   - After enabling precise tracking, `F12` should either navigate immediately or briefly show the accuracy popup while `ensureNavigationReady(...)` waits for a fresh precise snapshot.
   - The successful path should end at `<URP>/Shaders/LitForwardPass.hlsl` without knowingly using stale fast-local truth.
4. Workspace/share/export checkpoint:
   - Localize from viewer to Workspaces, confirm the runtime stays on the current `localhost` origin, and verify the localized `Assets/Localized/...` file remains active.
   - `Copy Link` must restore the same workspace/file context, code-page `Export` must download the active file, and Workspaces `ZIP Export` must download the workspace archive.
5. Route smoke checkpoint:
   - `/ide/index/`, `/ide/graph/`, `/ide/docs/`, and `/en/ide/` should boot without requiring a prior code-page visit.

Local preview note:

- `pnpm preview` / static local verification currently returns `404 /api/site-counter`; treat that as preview-only noise, not as an `/ide*` runtime blocker.

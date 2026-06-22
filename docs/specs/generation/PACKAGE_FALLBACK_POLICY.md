---
title: Unity Package Fallback Policy (AI-Friendly)
description: If required packages are missing under root Packages, resolve from PackageLoader and copy into root Packages.
updated: 2026-03-09
---

# Unity Package Fallback Policy (AI-Friendly)

## Goal

Generation scripts in this repository expect required Unity package sources under root `Packages/`.

If a required package is missing in root `Packages/`, use `PackageLoader/` as fallback source and copy the package into root `Packages/` before running generation/build tasks.

## Scope

- Repository: `Learning-Modern-Unity-Shaders`
- Applies to required pipeline packages (default):
  - `com.unity.render-pipelines.universal`
  - `com.unity.render-pipelines.core`
- Source of required package names:
  - `tools/generated-pipeline.config.json` (`packages[].packageName`, especially `required: true`)
- Canonical generation contract:
  - `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`

## Resolution Order

For each required package `<pkg>`:

1. Check root embedded path:
   - `Packages/<pkg>`
2. If missing, check PackageLoader embedded path:
   - `PackageLoader/Packages/<pkg>`
3. If still missing, check PackageLoader cache path:
   - `PackageLoader/Library/PackageCache/<pkg>@*`
   - If multiple matches exist, use highest version.

## Required Action

If root `Packages/<pkg>` is missing and fallback source exists, copy fallback source to root:

- Target:
  - `Packages/<pkg>`
- Copy source priority:
  - `PackageLoader/Packages/<pkg>` first
  - then `PackageLoader/Library/PackageCache/<pkg>@*`

## Verification Rules

After copy:

1. `Packages/<pkg>/package.json` must exist.
2. `package.json.name` should match `<pkg>`.
3. If version pinning matters, ensure version is the intended one (for this repo, URP/Core `17.5.0` is typical).

## PowerShell Example (Manual Procedure)

```powershell
$required = @(
  "com.unity.render-pipelines.universal",
  "com.unity.render-pipelines.core"
)

foreach ($pkg in $required) {
  $target = Join-Path "Packages" $pkg
  if (Test-Path $target) { continue }

  $embeddedFallback = Join-Path "PackageLoader/Packages" $pkg
  if (Test-Path $embeddedFallback) {
    Copy-Item -Recurse -Force $embeddedFallback $target
    continue
  }

  $cacheRoot = "PackageLoader/Library/PackageCache"
  $candidate = Get-ChildItem -Path $cacheRoot -Directory -Filter "$pkg@*" -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending |
    Select-Object -First 1

  if ($candidate) {
    Copy-Item -Recurse -Force $candidate.FullName $target
  }
}
```

## Notes

- `PackageLoader/` is a local loader project and is currently ignored by git.
- Root `Packages/` is the expected source for this repository’s generators and is version-controlled.
- This policy is operational/documented behavior for AI/agents. Existing `ps1` generator scripts do not auto-copy from `PackageLoader` by themselves.
- Keep this document aligned with `tools/generated-pipeline.config.json` and generation scripts when package expectations change.


---
title: PowerShell Script Spec (AI-Friendly)
description: Machine-readable behavior spec for all tools/*.ps1 scripts in this repository.
updated: 2026-02-19
spec_version: 1
---

# PowerShell Script Spec (AI-Friendly)

This file is the source-of-truth for what each `*.ps1` script does, what it reads/writes, and how scripts depend on each other.

## Path Tokens

- `<repoRoot>`: repository root (`Learning-Modern-Unity-Shaders`)
- `<projectRoot>`: value of `-UnityProjectRoot` after resolve
- `<versionDir>`: version directory (default pattern: `urp-<version>`)

## Inventory

| path | role | type |
|---|---|---|
| `tools/generate-all.ps1` | full pipeline orchestration | entrypoint |
| `tools/generate-urp-hlsl-code-pages.ps1` | per-file code viewer docs generation | entrypoint |
| `tools/generate-urp-hlsl-symbol-index.ps1` | function/struct/macro/include index generation | entrypoint |
| `tools/generate-urp-hlsl-xref.ps1` | key symbol definition/reference xref generation | entrypoint |
| `tools/generate-urp-lit-map.ps1` | Lit.shader include/pass map generation | entrypoint |
| `tools/_lib/GeneratedCodeNav.ps1` | alias/path/anchor helper functions | library |
| `tools/_lib/GeneratedPipelineConfig.ps1` | pipeline config/context helper functions | library |
| `tools/_lib/UnityPackageResolve.ps1` | Unity package path resolver | library |

## Call Graph

- `tools/generate-all.ps1`
  - `tools/generate-urp-hlsl-code-pages.ps1`
  - `tools/generate-urp-lit-map.ps1` (twice: stable + versioned)
  - `tools/generate-urp-hlsl-symbol-index.ps1`
  - `tools/generate-urp-hlsl-xref.ps1`
  - `node tools/generate-shader-viewer-index.mjs`
- `tools/generate-urp-hlsl-code-pages.ps1`
  - `tools/_lib/UnityPackageResolve.ps1`
  - `tools/_lib/GeneratedPipelineConfig.ps1`
  - `tools/_lib/GeneratedCodeNav.ps1`
- `tools/generate-urp-hlsl-symbol-index.ps1`
  - `tools/_lib/UnityPackageResolve.ps1`
  - `tools/_lib/GeneratedPipelineConfig.ps1`
  - `tools/_lib/GeneratedCodeNav.ps1`
- `tools/generate-urp-hlsl-xref.ps1`
  - `tools/_lib/UnityPackageResolve.ps1`
  - `tools/_lib/GeneratedCodeNav.ps1`
- `tools/generate-urp-lit-map.ps1`
  - `tools/_lib/UnityPackageResolve.ps1` (if available)
  - `tools/_lib/GeneratedCodeNav.ps1`
- `tools/_lib/GeneratedPipelineConfig.ps1`
  - `tools/_lib/UnityPackageResolve.ps1`

## PS1 vs Node Boundary (Important)

- `tools/generate-urp-hlsl-symbol-index.ps1`
1. Generates markdown docs under `book/generated/<versionDir>/symbols/*.md`.
2. Does not write `book/public/generated/<versionDir>/viewer/symbols/symbol-index.json`.
3. Does not update `buildVersion`.
- `tools/generate-shader-viewer-index.mjs` (Node)
1. Generates runtime viewer JSON under `book/public/generated/<versionDir>/viewer/**`.
2. Writes `viewer/symbols/symbol-index.json` and sets `buildVersion`.
- `tools/generate-all.ps1`
1. Calls both PS1 generators and the Node generator.
2. Therefore updates markdown symbol docs and `buildVersion` together.

## Specs

### `tools/generate-all.ps1`

```yaml
path: tools/generate-all.ps1
kind: entrypoint
purpose: Run full URP/Core generation pipeline and refresh generated README summary.
parameters:
  - name: UnityProjectRoot
    type: string
    default: "."
required_runtime:
  - powershell
  - node
required_functions:
  - Resolve-EmbeddedOrCachePackagePath
  - Get-GeneratedPipelineConfig
  - Resolve-GeneratedPipelineContext
  - Get-GeneratedPipelinePackage
preconditions:
  - URP package must resolve
  - Core package must resolve
reads:
  - <repoRoot>/tools/generated-pipeline.config.json (optional override)
  - package sources under <projectRoot>/Packages/* or <projectRoot>/Library/PackageCache/*
writes:
  - <repoRoot>/<generatedRoot>/urp-lit-map.md
  - <repoRoot>/<generatedRoot>/<versionDir>/urp-lit-map.md
  - <repoRoot>/<generatedRoot>/<versionDir>/symbols/*
  - <repoRoot>/<generatedRoot>/<versionDir>/xref/lit-key-symbols.md
  - <repoRoot>/<generatedRoot>/<versionDir>/code/*
  - <repoRoot>/book/i18n/en/generated/graph-view/index.md
  - <repoRoot>/<generatedRoot>/README.md
  - <repoRoot>/<publicGeneratedRoot>/<versionDir>/viewer/* (via Node script)
invokes:
  - tools/generate-urp-hlsl-code-pages.ps1
  - tools/generate-urp-lit-map.ps1
  - tools/generate-urp-hlsl-symbol-index.ps1
  - tools/generate-urp-hlsl-xref.ps1
  - node tools/generate-shader-viewer-index.mjs
failure_mode:
  - throws when helper libs/functions are missing
  - throws when URP/Core package roots are missing
idempotency:
  - deterministic overwrite of generated files for same input sources
```

### `tools/generate-urp-hlsl-code-pages.ps1`

```yaml
path: tools/generate-urp-hlsl-code-pages.ps1
kind: entrypoint
purpose: Generate per-file Shader Code Viewer markdown pages and code index.
parameters:
  - name: UnityProjectRoot
    type: string
    default: "."
  - name: OutputDir
    type: string
    default: "<repoRoot>/<generatedRoot>/<versionDir>/code"
required_functions:
  - Resolve-EmbeddedOrCachePackagePath
  - Get-GeneratedPipelineConfig
  - Resolve-GeneratedPipelineContext
  - Get-GeneratedPipelinePackage
  - Convert-AliasToCodeDocRelativePath
reads:
  - URP package sourceSubdirs (default: ShaderLibrary, Shaders)
  - Core package sourceSubdirs if available
  - existing markdown under OutputDir (for stale page rewrite check)
writes:
  - <repoRoot>/<generatedRoot>/<versionDir>/code/**.md
  - <OutputDir>/index.md
behavior_notes:
  - extracts symbols: functions, structs, macros, includes
  - inserts viewer mount div with data-viewer-version/data-file-id/data-route-path
  - rewrites stale old code docs to fallback pages to avoid stale content
warning_mode:
  - if Core package is missing, continues in URP-only mode with warning
failure_mode:
  - throws when URP package is missing
  - throws when required helper libs are missing
important_constraint:
  - per-file pages are written under <versionDir>/code path computed from pipeline context.
  - OutputDir should match that code root for consistent layout.
```

### `tools/generate-urp-hlsl-symbol-index.ps1`

```yaml
path: tools/generate-urp-hlsl-symbol-index.ps1
kind: entrypoint
purpose: Generate markdown symbol indices for URP/Core HLSL and shader files.
parameters:
  - name: UnityProjectRoot
    type: string
    default: "."
  - name: OutputDir
    type: string
    default: "<repoRoot>/<generatedRoot>/<versionDir>/symbols"
required_functions:
  - Resolve-EmbeddedOrCachePackagePath
  - Get-GeneratedPipelineConfig
  - Resolve-GeneratedPipelineContext
  - Get-GeneratedPipelinePackage
  - Convert-AliasToCodeDocAbsolutePath
reads:
  - URP + Core package sourceSubdirs from pipeline config
writes:
  - <OutputDir>/functions.md
  - <OutputDir>/structs.md
  - <OutputDir>/macros.md
  - <OutputDir>/includes.md
  - <OutputDir>/files.md
  - <OutputDir>/shader-files.md
behavior_notes:
  - parses only embedded HLSL regions in .shader files (HLSLPROGRAM/CGPROGRAM blocks)
  - classifies macros as FunctionLike/ObjectLike
  - generates deep links to code docs and symbol anchors
  - does not update viewer runtime json or buildVersion (handled by generate-shader-viewer-index.mjs)
failure_mode:
  - throws when URP/Core package roots are missing
  - throws when required helper libs are missing
```

### `tools/generate-urp-hlsl-xref.ps1`

```yaml
path: tools/generate-urp-hlsl-xref.ps1
kind: entrypoint
purpose: Generate cross-reference markdown for key symbols (definitions + representative references).
parameters:
  - name: UnityProjectRoot
    type: string
    default: "."
  - name: Symbols
    type: string[]
    default:
      - TransformObjectToHClip
      - GetVertexPositionInputs
      - GetVertexNormalInputs
      - LitPassVertex
      - LitPassFragment
      - InitializeInputData
      - InitializeStandardLitSurfaceData
      - UniversalFragmentPBR
      - GetMainLight
      - GetAdditionalLight
      - GetAdditionalLightsCount
      - USE_CLUSTER_LIGHT_LOOP
      - LIGHT_LOOP_BEGIN
      - LIGHT_LOOP_END
      - _CLUSTER_LIGHT_LOOP
  - name: MaxRefsPerSymbol
    type: int
    default: 30
  - name: OutputPath
    type: string
    default: "<repoRoot>/book/generated/urp-<urpVersion>/xref/lit-key-symbols.md"
required_functions:
  - Resolve-EmbeddedOrCachePackagePath
  - Convert-AliasToCodeDocAbsolutePath
reads:
  - URP ShaderLibrary + Shaders
  - Core ShaderLibrary
writes:
  - <OutputPath>
behavior_notes:
  - prefers ripgrep (rg) for text search; falls back to Select-String
  - separates definition hits from reference hits
failure_mode:
  - throws when URP/Core package roots are missing
  - throws when helper libs are missing
configuration_note:
  - default output path is hardcoded to book/generated/urp-<version>/xref and does not read generated-pipeline.config.json.
```

### `tools/generate-urp-lit-map.ps1`

```yaml
path: tools/generate-urp-lit-map.ps1
kind: entrypoint
purpose: Generate Lit.shader include map, pass/lightmode summary, and key symbol definition map.
parameters:
  - name: UnityProjectRoot
    type: string
    default: "."
  - name: OutputPath
    type: string
    default: "book/generated/urp-lit-map.md"
required_functions:
  - Convert-AliasToCodeDocAbsolutePath
optional_functions:
  - Resolve-EmbeddedOrCachePackagePath
reads:
  - <URP>/Shaders/Lit.shader (required)
  - URP ShaderLibrary + Shaders for symbol lookup
  - Core ShaderLibrary if available
writes:
  - <OutputPath>
behavior_notes:
  - extracts global includes and per-pass includes
  - extracts pass Name and LightMode
  - resolves include links to generated code docs when possible
warning_mode:
  - if Core package is missing, continues without Core scan
failure_mode:
  - throws when URP package is missing
  - throws when Lit.shader is missing
  - throws when code-nav helper functions are missing
configuration_note:
  - default OutputPath is fixed and does not use generated-pipeline.config.json.
```

### `tools/_lib/GeneratedCodeNav.ps1`

```yaml
path: tools/_lib/GeneratedCodeNav.ps1
kind: library
purpose: Shared alias/path/anchor utilities for generated markdown cross-links.
exports:
  - Convert-SourcePathToAlias(Path, UrpRoot?, CoreRoot?)
  - Convert-AliasToCodeDocRelativePath(AliasPath)
  - Convert-AliasToCodeDocAbsolutePath(AliasPath, VersionRoot)
  - Get-RelativePathForMarkdownLink(FromFile, ToFile)
  - New-SymbolAnchorId(Kind, Name, Line)
reads: []
writes: []
side_effects: none
```

### `tools/_lib/GeneratedPipelineConfig.ps1`

```yaml
path: tools/_lib/GeneratedPipelineConfig.ps1
kind: library
purpose: Load pipeline config and resolve package/version context for generators.
exports:
  - Read-PackageJsonVersion(PackageRoot)
  - Get-GeneratedPipelineConfig(RepoRoot)
  - Get-GeneratedPipelineVersionDirName(Config, Version?)
  - Resolve-GeneratedPipelineContext(ProjectRoot, RepoRoot, Config)
  - Get-GeneratedPipelinePackage(Packages, Scope)
default_config:
  generatedRoot: book/generated
  publicGeneratedRoot: book/public/generated
  versionPrefix: urp-
  versionDirPattern: ^urp-[^/]+$
  packages:
    - scope: URP
      packageName: com.unity.render-pipelines.universal
      required: true
      sourceSubdirs: [ShaderLibrary, Shaders]
      isPrimary: true
    - scope: CORE
      packageName: com.unity.render-pipelines.core
      required: false
      sourceSubdirs: [ShaderLibrary]
      isPrimary: false
reads:
  - <repoRoot>/tools/generated-pipeline.config.json (optional)
  - package.json inside resolved package roots
writes: []
failure_mode:
  - Resolve-GeneratedPipelineContext throws if package resolver function is unavailable
```

### `tools/_lib/UnityPackageResolve.ps1`

```yaml
path: tools/_lib/UnityPackageResolve.ps1
kind: library
purpose: Resolve package root from embedded Packages folder or Library/PackageCache.
exports:
  - Resolve-EmbeddedOrCachePackagePath(ProjectRoot, PackageName)
resolution_order:
  - <projectRoot>/Packages/<PackageName>
  - <projectRoot>/Library/PackageCache/<PackageName>@*
selection_rule:
  - if multiple cache candidates exist, choose highest parsed version, then name descending
reads:
  - package.json under cache candidates (for version sort)
writes: []
network_access: none
notes:
  - this script only resolves existing local package paths.
  - it does not download or install Unity packages.
```

## Expected Usage

- Full refresh (recommended):
  - `powershell -ExecutionPolicy Bypass -File tools/generate-all.ps1 -UnityProjectRoot .`
- Single-stage generation:
  - run a specific entrypoint script above with `-UnityProjectRoot`.


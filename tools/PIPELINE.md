# Generated Pipeline Configuration

This repository uses a single shared config file for generated shader artifacts:

- `tools/generated-pipeline.config.json`

The config is consumed by:

- `tools/generate-shader-viewer-index.mjs`
- `tools/generate-symbols-index-json.mjs`
- `tools/verify-shader-viewer-index.mjs`
- `tools/generate-urp-hlsl-code-pages.ps1`
- `tools/generate-urp-hlsl-symbol-index.ps1`
- `tools/generate-all.ps1`

## Why

To make version changes and project migration easier, package metadata and output roots are centralized.

## Main fields

- `generatedRoot`: markdown output root (default: `book/generated`)
- `publicGeneratedRoot`: JSON/static output root (default: `book/public/generated`)
- `versionPrefix`: generated version directory prefix (default: `urp-`)
- `versionDirPattern`: version directory match regex for index/verify scripts
- `packages`: package definitions used for source scanning and alias mapping
  - `scope`: code scope directory name (e.g. `URP`, `CORE`)
  - `alias`: canonical alias token (e.g. `<URP>`, `<CORE>`)
  - `packageName`: Unity package name
  - `required`: whether missing package should fail generation
  - `sourceSubdirs`: folders scanned for shader sources
  - `isPrimary`: package used for version directory naming
- `featuredShaderAliases`: featured entries in generated code index page

## Migration notes

1. Copy `tools/generated-pipeline.config.json` to the target project.
2. Update `packages` definitions (scope/alias/packageName/sourceSubdirs).
3. Adjust `versionPrefix` / `versionDirPattern` if your version dir naming differs.
4. Run:
   - `powershell -ExecutionPolicy Bypass -File tools/generate-all.ps1 -UnityProjectRoot "<UNITY_PROJECT_ROOT>"`
5. Validate:
   - `node tools/verify-shader-viewer-index.mjs`


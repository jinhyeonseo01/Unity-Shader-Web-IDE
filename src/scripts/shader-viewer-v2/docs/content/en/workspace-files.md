---
title: Virtual Workspace Guide
summary: Assets editing, Localize flow, ZIP/share operations
section: workspace
order: 10
---

# Workspaces (Virtual Assets) Guide

Workspaces creates a browser-based virtual `Assets/` project tree so you can experiment safely.  
You can iterate on includes, definitions, and diagnostics without touching a real Unity project.

## Where does it save?

- Workspace folders/files/content are persisted to browser storage (LocalStorage).
- UI state like open tabs and cursor positions is persisted as a session snapshot (SessionStorage).
- Clearing site data removes both. Export ZIP, Copy Link, or Copy Embed for important states.

## Quick Start

1. Open **Workspaces** from the top navigation.
2. Create folders/files from the Files panel (`New Folder` / `New File`).
3. Ensure editor mode is `Edit` before modifying content.
4. Export ZIP, Copy Link, or Copy Embed when you need to persist/share results.

## Supported file extensions

Workspaces only stores/imports the following extensions:

- `.hlsl`, `.hlsli`, `.cginc`
- `.shader`, `.urtshader`
- `.compute`
- `.txt`

## New-file templates

When you create a file, the dialog now lets you choose a starter template first.
The selected template decides both the extension and the initial source.

- `.shader`
  - `.shader (URP forward starter)`
  - Unity 6.5 / URP 17.5 forward-only pass baseline:
    - `UniversalForwardOnly`, `ShadowCaster`, `DepthOnly`, `DepthNormalsOnly`, `Meta`
  - Uses `_CLUSTER_LIGHT_LOOP` and the built-in helper passes so common URP pass-contract issues are avoided from the start.
  - Keeps `UniversalGBuffer`, `MotionVectors`, `XRMotionVectors`, and `Universal2D` as opt-in follow-up passes instead of forcing them into the default starter.
  - `.shader (uGUI Image / Canvas UI)`
  - Uses the UI-oriented ShaderLab contract needed by `Image` / `CanvasRenderer`, including:
    - stencil properties for `Mask`
    - `UNITY_UI_CLIP_RECT` handling for `RectMask2D`
    - `UNITY_UI_ALPHACLIP`
    - `ZTest [unity_GUIZTestMode]`
  - `.shader (URP Fullscreen Blit / PostFX)`
  - Starts as a full-screen blit shader for URP full-screen effects.
  - Uses `_BlitTexture`, `_BlitScaleBias`, and a full-screen triangle path so it fits `Full Screen Pass Renderer Feature` or `AddBlitPass`-driven workflows.
  - `.shader (URP Particles Unlit)`
  - Mirrors the package `ParticlesUnlit.shader` structure:
    - particle blend/state properties
    - `ParticlesUnlitInput.hlsl`
    - `ParticlesUnlitForwardPass.hlsl`
    - depth/depth-normals passes
- `.urtshader`
  - Starts as a Unity 6.5 / URP 17.5 Unified RT wrapper:
    - `#pragma only_renderers`
    - `UNIFIED_RT_GROUP_SIZE_*`
    - `UNIFIED_RT_RAYGEN_FUNC`
    - sibling `.hlsl` include
- `.hlsl (URP helper include)`
  - Starts from `Core.hlsl` + `Lighting.hlsl` with a current Unity 6.5 / URP 17.5 main-light helper.
- `.hlsl (Shader Graph Custom Function)`
  - Starts as a Unity 6.5 Shader Graph File-mode custom-function template.
  - Includes:
    - `SHADERGRAPH_PREVIEW`
    - `{Name}_float`
    - `{Name}_half`
  - The file comments explain how Shader Graph `Name` should match the function base name.
- `.hlsli`
  - Include-guarded shared helper skeleton for reusable surface structs and small lighting helpers.
- `.cginc`
  - Include-guarded legacy-friendly helper skeleton using `fixed`/`fixed3` style utilities.
- `.compute`
  - Minimal but practical `CSMain` RWTexture kernel sample.
- `.txt`
  - Starts empty.

## Working with the Files tree (mouse/keyboard)

Select a file/folder in the Files panel:

- `F2`: Rename
- `Delete` / `Backspace`: Delete (with confirmation)
- `Ctrl/Cmd+C`: Copy
- `Ctrl/Cmd+X`: Cut
- `Ctrl/Cmd+V`: Paste
- `Ctrl/Cmd+D`: Duplicate
- `Ctrl/Cmd+Shift+C`: Copy relative path (copies `Assets/...` in Workspaces)

Mouse:

- Drag-and-drop to move files/folders
- Right-click to open the context menu

Notes:

- The root folder `Assets` cannot be renamed or deleted.
- Multi-select with `Ctrl/Cmd` (toggle) and `Shift` (range) is supported, and the selection count is shown as a badge.
  - Context menu and keyboard actions apply to the current primary (anchor) selection.

## Editing built-in files: Localize To Workspace

Built-in Shader Viewer files are read-only. To edit them:

1. Right-click a file tab (or a file entry in the Files list) on the Code page.
2. Select `Localize To Workspace`.
3. The file is copied under `Assets/Localized/...` and you are taken to Workspaces.

Example:

- `<URP>/Shaders/Lit.shader` -> `Assets/Localized/URP/Shaders/Lit.shader`

Tip:

- Localize is a safety mechanism: keep the original read-only file intact and experiment on a copy.

## Includes: avoid path mistakes

For stable include behavior in Workspaces, use the exact paths shown in the tree.

- In Workspaces, right-click a file -> `Copy relative path`
  - Copies `Assets/Shaders/MyCommon.hlsl`.
  - Paste it as `#include "Assets/Shaders/MyCommon.hlsl"` to avoid typos/case issues.
- Relative includes between workspace files are supported.
  - Example: from `Assets/Shaders/A/Foo.hlsl` include `Assets/Shaders/Common.hlsl`:  
    `#include "../Common.hlsl"`.

Keeping include style consistent across your workspace helps completion/definition accuracy.

## Export ZIP

Use this to archive or move your workspace.

- Button: `Export ZIP` (or top `Export`)
- Shortcut: `Ctrl/Cmd+Shift+S` (while on Workspaces)

Behavior:

- Downloads all workspace files as a ZIP.
- ZIP paths strip the `Assets/` prefix.
  - `Assets/Shaders/Foo.hlsl` -> `Shaders/Foo.hlsl`

Filename:

- `<viewer-version>-workspace-YYYY-MM-DD-HH-MM-SS.zip`

## Load ZIP

1. Click `Load ZIP` and pick a ZIP file.
2. You will be prompted to choose which extensions to import.
   - Enter `all` or a comma list like `hlsl,hlsli`.
3. Only selected extensions are created/updated in Workspaces.

Important:

- Only supported extensions are imported.
- Existing files at the same path are overwritten.
- ZIP entries are normalized under `Assets/` automatically (legacy `workspace/` root is also recognized).

## Copy Link / Copy Embed: share a reproducible state

`Copy Link` copies a URL that reproduces the current view.

- `Copy Embed` copies a paste-ready `<iframe>` snippet for the code area only.
- On Workspaces, both actions can include the same compressed workspace snapshot.
- The copied embed defaults to `embed=code&embedMode=readonly`.
- If the editor has a non-empty selection, `Copy Embed` also includes `startLine` / `endLine` so only that selected line span is shown.
- The iframe height is computed from that selected span or the active file line count, then capped so larger snippets scroll inside the iframe.
- `embedMode=editable` is supported only on `/ide/workspaces/`; `/ide/` stays read-only even if that override is added manually.
- Very large workspaces can create URLs or iframe snippets that get truncated by messengers/browsers.
  - If that happens, ZIP export/import is the safer transfer.

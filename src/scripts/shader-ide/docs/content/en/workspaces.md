---
title: Workspaces
summary: Write and change shaders in a virtual Assets folder inside the browser
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

**Workspaces** gives you a virtual `Assets/` folder in the browser to write shaders in. Include the package shaders and go to definition, hover, completion and keyword analysis work just like on the Shaders page. Nothing touches a real Unity project.

[![Editing a shader in Workspaces](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## Getting started

1. Open **Workspaces** from the top menu.
2. Use the buttons in the Files panel header to **Create folder** and **Create file**. Creating a file asks for a starting template.
3. With the toolbar mode on **Edit** you can change the file right away. **View** makes it read-only.
4. Changes are saved in the browser as you type. `Ctrl(Cmd)+S` saves the current state at once.

## Several workspaces

Switch workspaces with the list above the Files panel. The `⋮` menu next to it creates, renames and deletes them. At least one workspace always stays.

## File templates

| Template | Starts with |
|---|---|
| `.shader` (URP Unlit) | The default for `.shader`. An unlit shader shaped like URP Unlit.shader: texture, color, alpha clip, fog, and DepthOnly and DepthNormalsOnly passes |
| `.shader` (URP Simple Lit, Blinn-Phong) | A lit shader with shadows, additional lights and probe GI, plus ShadowCaster, DepthOnly, DepthNormalsOnly and Meta passes |
| `.shader` (uGUI Image / Canvas UI) | A UI shader that handles the Mask stencil, `UNITY_UI_CLIP_RECT` and `UNITY_UI_ALPHACLIP` |
| `.shader` (URP Fullscreen Blit / PostFX) | A fullscreen effect on Core `Blit.hlsl` (`Vert`, `_BlitTexture`) |
| `.shader` (URP Particles Unlit) | A particle shader written out in the file: vertex color, blend mode, fog and soft particles |
| `.urtshader` (Unified RT wrapper) | A Unified Ray Tracing entry point and an `.hlsl` include next to it |
| `.hlsl` (URP helper include) | A main light helper using `Core.hlsl` and `Lighting.hlsl` |
| `.hlsl` (Shader Graph Custom Function) | A Shader Graph File-mode custom function (`_float` and `_half`) |
| `.hlsli` / `.cginc` | A shared helper with an include guard |
| `.compute` (RWTexture kernel) | A `CSMain` kernel example |
| `.txt` | An empty file |

You can save `.shader`, `.urtshader`, `.hlsl`, `.hlsli`, `.cginc`, `.compute` and `.txt` files.

## Working with the file tree

With focus in the Files panel:

- `F2` renames, `Delete` or `Backspace` deletes (after a confirmation).
- `Ctrl(Cmd)+C` / `X` / `V` copy, cut and paste; `Ctrl(Cmd)+D` duplicates.
- `Ctrl(Cmd)+Shift+C` copies the relative path (`Assets/...`).
- Drag and drop to move. The context menu has New File, New Folder, Duplicate, Rename, Delete, Collapse All and Expand All.
- `Ctrl(Cmd)` and `Shift` select several entries. Shortcuts and menu commands apply to the last one you selected.

The `Assets` root cannot be renamed or deleted.

## Changing a package file — Localize To Workspace

Files on the Shaders page are read-only. Right-click a tab or a file in the list → **Localize To Workspace** copies it under `Assets/Localized/...` and switches to Workspaces. `<URP>/Shaders/Lit.shader`, for example, becomes `Assets/Localized/URP/Shaders/Lit.shader`. The original stays as it is, and you experiment on the copy.

## Include paths

- Include package files with the same path as in Unity: `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`.
- Between workspace files, use a relative path (`#include "ToonLighting.hlsl"`, `"../Common.hlsl"`) or an `Assets/...` path. **Copy Relative Path** in the tree gives you the exact path.

## Exporting and loading a ZIP

- **Export ZIP** (or the toolbar export, `Ctrl(Cmd)+Shift+S`): downloads the whole workspace as a ZIP. Paths in the ZIP leave out `Assets/`.
- **Load ZIP**: pick a ZIP, then the file types to import. Files at the same path are overwritten.

## Sharing with a link or an embed

In Workspaces, **Copy link** and **Copy embed** compress the workspace files into the address, so whoever opens it gets the same files. An embed is read-only by default; add `embedMode=editable` to the address to make a Workspaces embed editable. A big workspace makes a long address that chat apps may cut off, so send a ZIP instead.

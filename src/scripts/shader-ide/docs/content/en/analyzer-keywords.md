---
title: Analyzer and keywords
summary: Host shader and pass, rendering environment, presets and individual keywords, and dimmed code
section: analysis
order: 10
updated: 2026-12-09
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

A Unity shader compiles differently for each combination of keywords. Whether a keyword declared like `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` is on decides which `#if` blocks go in and which drop out. The IDE evaluates `#if` with the keywords you picked and **dims the blocks that do not compile**. Go to definition and hover follow the branch that is on, too.

[![#if blocks that do not compile with the current keywords are dimmed](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

The **Analyzer** is where you pick those keywords.

## Opening the analyzer

- The **Analyzer** button (a magnifier) on the left rail. It opens in the side panel; click it again to collapse it. On narrow screens the button sits at the left end of the editor toolbar and the analyzer opens as a drawer over the editor.
- The **Dim inactive code** switch at the top of the panel is the same setting as in [Display settings](?doc=display-settings), so you can turn it on and off while you change keywords.

[![Analyzer panel](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## Host .shader and pass

An `.hlsl` header does not know its keywords on its own: the shader pass that includes it declares them.

- **Host .shader**: the shader that uses this header. It starts as the one the index analyzes the header in. `LitForwardPass.hlsl`, for example, gets `Lit.shader`.
- **Pass**: the passes of that shader that include this file, by name and LightMode tag. **Auto** is the pass the index uses: a Forward pass first, else the one with the fewest files (`Auto: ForwardLit (UniversalForward)`). Pick another pass to analyze the file in it instead.
- The blue box below sums up the context the file is analyzed in right now.
- A `.shader` file has its own passes, so it needs no host.
- A header no shader pass includes, and a workspace file, is analyzed on its own and has no host.

## Rendering environment

Under **Rendering Environment** on the **Presets · Rendering Environment** tab of the **Macro Connection** box, you pick settings the way the URP Asset inspector in Unity does. The IDE analyzes with the URP keywords and platform defines those settings turn on.

- **Platform**: the graphics API you build for (D3D11, Vulkan Android, Metal iOS…). Each platform changes the defines Unity adds (`SHADER_API_*`, `UNITY_NO_DXT5nm` and so on). Platforms that could not be measured directly are marked **inferred**.
- **Environment preset**: **PC Forward+** (the URP template's PC_RPAsset), the same asset on another rendering path (**PC Forward**, **PC Deferred**, **PC Deferred+**), **Mobile Forward** (Mobile_RPAsset) and **Off** (no URP keywords). Change any value below and it becomes **Custom**. The scene assumptions, the platform and the Player · Graphics settings stay as they are.
- **Rendering / Lighting / Shadows / Renderer Features / Other**: settings of the URP Asset and the renderer: rendering path (Forward, Forward+, Deferred, Deferred+), additional lights, shadow cascades, SSAO, decals and more.
- **Player · Graphics**: engine settings that are not keywords, such as color space and normal map encoding.
- **Scene assumptions**: what the settings alone do not decide: whether the main light casts shadows, whether a light has a cookie, the lighting mode of mixed lights, fog and so on.

The summary below lists the keywords this environment turns on in the Forward pass. Hover a keyword to see which settings turned it on. Other passes such as GBuffer and DepthNormals are analyzed with the keywords that fit them (Deferred turns on `_RENDER_PASS_ENABLED` only in the GBuffer pass, for example).

Turn a keyword the environment decides on or off in the **Individual Macros** tab and it stays as an **override**; the summary lists the overridden keywords. **Clear overrides** goes back to the environment's values. The rendering environment is saved in this browser and is part of the macro settings export.

## Material & shader presets

The **Material & Shader** preset at the top of the same tab picks the keywords the material and the object turn on. It leaves the rendering environment alone, so any preset goes with any environment preset.

| Preset | Pass | What it turns on |
|---|---|---|
| None | — | No material keywords |
| Lit | Lit ForwardLit | GPU instancing, normal, metallic, occlusion and emission maps |
| ComplexLit | ComplexLit ForwardLit | Lit plus clear coat (`_CLEARCOAT`) |
| Terrain Lit | TerrainLit ForwardLit | Lightmaps, normal and mask maps, height blend, per-pixel terrain normals |
| Lit + Lightmaps | Lit ForwardLit | Lit on a lightmapped object (`LIGHTMAP_ON`, directional lightmaps). For Shadowmask, set **Mixed light lighting mode** in the scene assumptions |
| Lit + DOTS Instancing | Lit ForwardLit | DOTS instancing (Entities Graphics) instead of GPU instancing |
| Lit + Motion Vectors | Lit MotionVectors | GPU instancing, LOD cross-fade, precomputed velocity |
| Lit + XR Single Pass | Lit ForwardLit | Lit plus XR Single Pass Instanced (`STEREO_INSTANCING_ON`) |
| Unlit | Unlit Unlit | GPU instancing |
| SimpleLit | SimpleLit ForwardLit | GPU instancing, normal, specular and emission maps |
| BakedLit | BakedLit BakedLit | GPU instancing, normal map, lightmaps (`LIGHTMAP_ON`, directional lightmaps) |
| Particles Unlit | ParticlesUnlit ForwardLit | Transparent surface, soft particles |
| Particles Lit | ParticlesLit ForwardLit | Transparent surface, normal map, soft particles |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU instancing, best wind quality, normal map, hue variation |

Other setups are an environment preset plus a setting: Deferred and Deferred+ are environment presets, decals are under **Renderer Features**, reflection probe rotation under **Other**, Adaptive Probe Volumes under **Lighting**, and a cookie light is a scene assumption.

Change a keyword after picking a preset and the preset name turns into **Custom**. **Export macro settings** and **Import macro settings** (at the top of the **Macro Connection** box) save the current keyword combination and rendering environment (platform, settings, scene assumptions, overrides) to a file and load them back. Importing an older file without an environment keeps the current environment; keywords that differ from it become overrides.

## Individual keywords

[![Individual macro list](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

The **Individual Macros** tab turns keywords on and off one at a time. Click a row to toggle it; hover the row for its description. The search box at the top stays in place as you scroll the list.

- Click a section title to fold or unfold it; the number beside it counts the section's entries. Only **Current Shader Context** starts unfolded, and a search unfolds the sections that have a match.
- **Current Shader Context** lists keywords by `#pragma` line (keyword group). A group with one keyword (`multi_compile _ _FOG`) is a switch; a group with several is a list to pick one from (**Off** or **None** turns the whole group off). Hover a group to see where it is declared. A keyword the rendering environment turned on shows **Enabled by** under it (the settings, scene assumptions or platform that turned it on).

| Section | What it holds |
|---|---|
| Current Shader Context | Every keyword the passes analyzing this file declare with `#pragma`. Keywords that are also in a section below say which one |
| URP Asset / Renderer | Main and additional lights, shadows and soft shadows, light layers and cookies, the rendering path (cluster light loop, native render pass, G-buffer normals), rendering layers, LOD cross-fade, alpha output |
| GI / Probes | Probe volumes, SH evaluation, reflection probe blending, box projection and atlas, bicubic lightmap sampling, shadowmask and subtractive mixing |
| Renderer Features | Keywords a Renderer Feature turns on: screen-space ambient occlusion and irradiance, screen-space shadows, DBuffer decals, screen-space reflection |
| Object / engine state | Keywords the engine sets per draw: lightmaps on the object, instancing, fog mode, XR stereo, the punctual shadow pass, debug views |
| Material | Keywords the material inspector sets (Lit, SimpleLit, ComplexLit, Terrain, Particles), such as `_NORMALMAP` and `_EMISSION` |
| Shader Graph | Defines Shader Graph writes into the shaders it generates: `SHADERGRAPH_PREVIEW` (every preview in the graph editor) and `SHADERGRAPH_PREVIEW_MAIN` (the main preview). Turn them on to read a Custom Function file the way a preview compiles it. Like the Unity settings, they are defined even without a declaration |
| Unity Player settings | Defines Unity sets from the Player settings, not keywords (color space, lightmap and normal map encoding, shader precision, virtual texturing, Vulkan pre-transform). Turned on, they are defined as 1 even without a declaration |
| Post-processing | Keywords of the post-processing, final blit, HDR output, upscaling and lens flare passes |
| 2D / Nature / Utility | Keywords of 2D lights and sprites, SpeedTree, deferred lighting, SSAO, screen-space reflection, copy and blit passes |
| Saved Custom | Names that are not in the lists, added by you (**Add Macro**). Saved in this browser |

> Only one keyword of a group (`multi_compile _ A B C`) is ever on at a time. The Current Shader Context list keeps to that rule. Turning on several keywords of the same group in the sections below gives a combination Unity never compiles.

## Going back

- **Reset Bridge** in the analyzer: puts the host and pass of the current file back to auto.
- Only the overridden keywords back to the environment's values: **Clear overrides** under **Rendering Environment** on the **Presets · Rendering Environment** tab.
- Everything, keywords, presets and the rendering environment included, back to the start: **Reset All** in [Display settings](?doc=display-settings).

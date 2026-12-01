---
title: Analyzer and keywords
summary: Host shader and pass, presets and individual keywords, and dimmed code
section: analysis
order: 10
updated: 2026-12-01
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

A Unity shader compiles differently for each combination of keywords. Whether a keyword declared like `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` is on decides which `#if` blocks go in and which drop out. The IDE evaluates `#if` with the keywords you picked and **dims the blocks that do not compile**. Go to definition and hover follow the branch that is on, too.

[![#if blocks that do not compile with the current keywords are dimmed](/images/ide-help/en/inactive-code.webp)](/images/ide-help/en/inactive-code.webp)

The **Analyzer** is where you pick those keywords.

## Opening the analyzer

- The **Analyzer** button (a magnifier) on the left rail. It opens in the side panel; click it again to collapse it. On narrow screens the button sits at the left end of the editor toolbar and the analyzer opens as a drawer over the editor.
- **Detailed Settings** in the editor toolbar → the **Analyzer** tab. While the dialog is open, the side panel says it is open in the settings dialog, and it comes back when you close the dialog.

[![Analyzer panel](/images/ide-help/en/analyzer.webp)](/images/ide-help/en/analyzer.webp)

## Host .shader and pass

An `.hlsl` header does not know its keywords on its own: the shader pass that includes it declares them.

- **Host .shader**: the shader that uses this header. It is picked when you open the file. `LitForwardPass.hlsl`, for example, gets `Lit.shader`.
- **Pass / Program Scope**: **Auto infer** by default, which finds the pass that includes this file (`Auto inferred: HLSLPROGRAM 113-190`). Pick another block from the list to analyze the file in that pass instead.
- The blue box below sums up the context the file is analyzed in right now.
- A `.shader` file has its own passes, so it needs no host.

## Presets

On the **Presets** tab of the **Direct Macro Link** box, pick a typical setup in one go.

| Preset | Pass | What it turns on |
|---|---|---|
| None | — | No keywords at all |
| Lit | Lit ForwardLit | Cascaded soft shadows, per-pixel additional lights and shadows, GPU instancing, normal, metallic, occlusion and emission maps |
| ComplexLit | ComplexLit ForwardLit | Lit plus clear coat (`_CLEARCOAT`) |
| Terrain Lit | TerrainLit ForwardLit | Lightmaps, normal and mask maps, height blend, per-pixel terrain normals |
| Lit + Lightmaps | Lit ForwardLit | Lit plus baked lighting in Shadowmask mode |
| Lit + Forward+ | Lit ForwardLit | The cluster light loop instead of the additional-light keywords, light layers, cookies, SSAO |
| Lit + Deferred Decals | Lit GBuffer | Deferred GBuffer, octahedron normals, DBuffer decals (MRT3), rendering layers |
| Lit + Reflection Probes | Lit ForwardLit | Reflection probe blending, box projection, probe rotation |
| Lit + DOTS Instancing | Lit ForwardLit | DOTS instancing (Entities Graphics) instead of GPU instancing |
| Lit + Motion Vectors | Lit MotionVectors | GPU instancing, LOD cross-fade, precomputed velocity |
| Lit + Probe L1 / L2 | Lit ForwardLit | Probe volume lighting, L1 or L2 |

Change a keyword after picking a preset and the preset name turns into **Custom**. **Export JSON** and **Import JSON** save the current combination to a file and load it back.

## Individual keywords

[![Individual macro list](/images/ide-help/en/keywords.webp)](/images/ide-help/en/keywords.webp)

The **Individual Macros** tab turns keywords on and off one at a time. Click a row to toggle it; hover the row for its description. The search box at the top stays in place as you scroll the list.

- Click a section title to fold or unfold it; the number beside it counts the section's entries. Only **Current Shader Context** starts unfolded, and a search unfolds the sections that have a match.
- **Current Shader Context** lists keywords by `#pragma` line (keyword group). A group with one keyword (`multi_compile _ _FOG`) is a switch; a group with several is a list to pick one from (**Off** or **None** turns the whole group off). Hover a group to see where it is declared.

| Section | What it holds |
|---|---|
| Current Shader Context | Every keyword the passes analyzing this file declare with `#pragma`. Keywords that are also in a section below say which one |
| URP Lighting | Main and additional lights, shadows, forward and deferred, decals, the cluster light loop |
| GI / Probe / Screen | Lightmaps, probe volumes, reflection probes, screen-space lighting |
| Material / Surface | Lit, ComplexLit and Terrain material features such as `_NORMALMAP` and `_EMISSION` |
| Engine / Platform | Keywords the engine and pipeline turn on: instancing, XR, fog, LOD, debug display |
| Unity settings and device | Unity setting and device defines that are not keywords (color space, normal map encoding, shader precision…). Turned on, they are defined as 1 even without a declaration |
| Post-processing | Keywords of the post-processing, final blit, HDR output and upscaling passes |
| 2D / Nature / Utility | Keywords of 2D lights, SpeedTree, deferred lighting, copy and blit passes |
| Saved Custom | Names that are not in the lists, added by you (**Add Macro**). Saved in this browser |

> Only one keyword of a group (`multi_compile _ A B C`) is ever on at a time. The Current Shader Context list keeps to that rule. Turning on several keywords of the same group in the sections below gives a combination Unity never compiles.

## Going back

- **Reset Bridge** in the analyzer: puts the host and pass of the current file back to auto.
- Everything, keywords and presets included, back to the start: **Reset Settings** in [Display settings](?doc=display-settings).

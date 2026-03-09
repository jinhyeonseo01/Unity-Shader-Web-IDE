---
title: "00. Quick Start"
description: "A starting routine to study by directly checking with the RenderGraph Viewer and ready-made features in the Unity 6.3 (6000.3) + URP + RenderGraph environment."
---

# 00. Quick Start: Study “by yourself” with URP/RenderGraph

To avoid just “reading the book,” this document provides minimal routines that can be seen in practice in a **Unity 6.3 (6000.3) + URP + RenderGraph** environment.

> Goals: (1) Visually view the pipeline with RenderGraph Viewer, (2) Add a Fullscreen Pass/Renderer Feature, and (3) Open the URP shader library directly and follow along.

## 0.1 Version/Settings Check Checklist

1. **Check Unity version**: Unity 6.3 is usually written as `6000.3.*`. (e.g. 6000.3.6f1)  
2. **Verify URP installation**: Install Universal RP from Package Manager
3. **Specify URP Asset**: Project Settings > Graphics > Scriptable Render Pipeline Settings
4. **Check RenderGraph usage**: Make sure Compatibility Mode (Render Graph Disabled) is turned off in Project Settings > Graphics (or URP-related settings)  
   - Compatibility Mode is helpful for learning purposes, but the Unity documentation also recommends the RenderGraph route.

## 0.2 Open Render Graph Viewer (required)

The quickest way to study RenderGraph is to see what passes URP actually made.

- Menu: **Window > Analysis > Render Graph Viewer**

What to check in the Viewer:

- When are color/depth/normal textures created?
- When passes such as Copy Color are used
- Where my custom path is located on the graph

## 0.3 Getting a sense of URP’s Frame Data (UniversalResourceData)

In the RenderGraph path, textures like “Camera Color/Depth/GBuffers” are imported from `ContextContainer`.
```csharp
public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameContext)
{
    var resources = frameContext.Get<UniversalResourceData>();
    TextureHandle color = resources.activeColorTexture;
}
```
Key:

- `TextureHandle` is “valid only in this frame/this graph.”
- Which textures exist depends on the **Injection Point** and URP settings.

## 0.4 Easiest Exercise 1: Full Screen Pass Renderer Feature

URP provides “off-the-shelf Renderer Feature (Full Screen Pass)” for full screen effects.

Practice sequence:

1. Prepare a simple full-screen shader (e.g. color inversion/grayscale)
2. Add Full Screen Pass Renderer Feature to Renderer
3. Check the path location in RenderGraph Viewer by changing the injection point.
4. Change Requirements (Depth/Normal/Color/Motion) to see what texture is created.

Just through this process, you can get a sense of “what textures are created, when, and where they are consumed.”

## 0.5 Easiest exercise 2: Template-based custom post (Volume supported)

URP has Volume-enabled custom post templates.

- Menu: **Assets > Create > Rendering > URP Post-processing Effect (Renderer Feature with Volume)**

This template:

- Both the RenderGraph path and the Compatibility Mode path are included, so it is good for comparison.
- Shows at once the structure of passing Volume parameters to the shader.

## 0.6 Follow URP HLSL source (recommended routine)

It is important to have the habit of “checking with the source” what you “understand from the document.”

1. Open package source: `Packages/com.unity.render-pipelines.universal`
2. Follow the include in the base shader (e.g. Lit)
3. Jump to the definition of the function you are curious about (e.g. `TransformObjectToHClip`, `GetMainLight`)

## 0.7 (Optional) Regenerate IDE data and follow it (recommended)

If you are not used to following the URP source directly, regenerate the `viewer-v2` data first and use the IDE surfaces for include/signature/xref lookup.

- One click: `tools/generate-all.mjs`
- Generated data: `book/public/generated/<version>/viewer-v2/`
- Main IDE entry points:
  - include graph: `/ide/graph/`
  - symbol/definition lookup: `/ide/index/`
  - usage docs: `/ide/docs/`

Run (example):
```powershell
node tools/generate-all.mjs --unity-project-root "<YOUR_UNITY_PROJECT_ROOT>"
```
## Read next (inside the book)

- RenderGraph Core: [04. RenderGraph](04-render-graph-fundamentals.md)
- Texture/ID/Handle: [05. 텍스처/ID/핸들](05-texture-resource-and-ids.md)
- URP HLSL map: [08. URP HLSL 라이브러리 지도](08-urp-hlsl-library-map.md)

## Reference link (official)

- Analysis with RenderGraph Viewer: https://docs.unity3d.com/Manual/urp/render-graph-view.html
- Import Frame Data: https://docs.unity3d.com/kr/6000.3/Manual/urp/accessing-frame-data.html
- Full Screen Pass Renderer Feature: https://docs.unity3d.com/Manual/urp/renderer-features/renderer-feature-full-screen-pass.html
- Volume support custom post: https://docs.unity3d.com/Manual/urp/post-processing/custom-post-processing-with-volume.html




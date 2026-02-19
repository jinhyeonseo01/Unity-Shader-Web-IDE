---
title: "15. Glossary"
description: "Organizes key terms needed for SRP/URP/RenderGraph/Shader learning with one-sentence definitions and cross-references."
---

# 15. Glossary

This document organizes terms that appear repeatedly in the text into “one-sentence definition + where to see more.”

## Render pipeline/architecture

- **SRP (Scriptable Render Pipeline)**: Unity rendering architecture that allows you to define rendering loop/pass configurations in C#.  
  - Related: [01](01-introduction.md), [02](02-srp-frame-loop-and-dataflow.md)
- **URP (Universal Render Pipeline)**: SRP-based universal pipeline. Widely used from mobile to PC.  
  - Related: [03](03-urp-architecture.md)
- **HDRP**: High-quality/high-end target pipeline (this book focuses on URP).
- **RenderGraph**: A system that manages lifespan/execution order by declaring the read/write dependencies of paths and resources as a graph.  
  - Related: [04](04-render-graph-fundamentals.md)
- **Compatibility Mode**: Legacy path that does not use RenderGraph (mainly based on `Execute()`).  
  - Related: [03](03-urp-architecture.md)

## C# Extension Points

- **Renderer**: Object that configures camera rendering (`ScriptableRenderer`).  
  - Related: [03](03-urp-architecture.md)
- **Renderer Feature**: Extension point (`ScriptableRendererFeature`) that attaches features to the renderer.  
  - Related: [03](03-urp-architecture.md), [11](11-renderer-feature-patterns.md)
- **Render Pass (ScriptableRenderPass)**: A “render step” inserted into the URP pipeline.  
  - Related: [03](03-urp-architecture.md), [04](04-render-graph-fundamentals.md)
- **RenderPassEvent**: An event that specifies the approximate execution timing of the pass (before/after opaque, etc.).  
  - Related: [03](03-urp-architecture.md)

## Resources/Textures

- **RenderTexture**: Texture resource that can be used as a render target.
- **RTHandle**: Render target handle system that takes dynamic resolution/scale into account.  
  - Related: [05](05-texture-resource-and-ids.md)
- **TextureHandle**: A handle that references a texture resource within RenderGraph.  
  - Related: [04](04-render-graph-fundamentals.md), [05](05-texture-resource-and-ids.md)
- **Shader Property ID**: “Global slot key (integer)” obtained with `Shader.PropertyToID`.  
  - Related: [05](05-texture-resource-and-ids.md)

## Shader/Pass/Keyword

- **ShaderLab Pass**: Pass blocks defined in shaders (ForwardLit/ShadowCaster, etc.). URP selects `LightMode`.  
  - Related: [09](09-writing-urp-compatible-shaders.md)
- **LightMode**: Tag that determines which ShaderLab Pass the URP will use.  
  - Related: [09](09-writing-urp-compatible-shaders.md)
- **Keyword / Variant**: A system for building feature-specific shader variants with `#pragma multi_compile` etc.  
  - Related: [09](09-writing-urp-compatible-shaders.md)
- **CBUFFER / UnityPerMaterial**: Material constant buffer. The key to SRP Batcher compatibility.  
  - Related: [09](09-writing-urp-compatible-shaders.md)
- **SRP Batcher**: SRP optimization to reduce material constant upload costs.  
  - Related: [09](09-writing-urp-compatible-shaders.md)

## Lighting (Forward/Forward+)

- **Main Light**: Usually one directional light is treated as main (depending on URP settings).  
  - Related: [07](07-forward-forwardplus-and-lights.md)
- **Additional Lights**: Lights other than the main (point/spot, etc.).  
  - Related: [07](07-forward-forwardplus-and-lights.md)
- **Forward Rendering**: The traditional path for accumulating light in pixels.
- **Forward+**: Path that loops “only the influencing lights” on a cluster/tile basis (useful when there are many lights).  
  - Related: [07](07-forward-forwardplus-and-lights.md)
- **_CLUSTER_LIGHT_LOOP**: Representative keyword for Forward+ loop path.  
  - Related: [07](07-forward-forwardplus-and-lights.md)

## Data Structure

- **NativeArray**: Native array container without GC (compatible with job system/burst).  
  - Related: [02](02-srp-frame-loop-and-dataflow.md)## RenderGraph / Compute

- **Compute Pass**: Pass type that runs compute shaders in RenderGraph. It is usually recorded as `AddComputePass`.  
  - Related: [17](17-rendergraph-compute-uav-patterns.md)
- **ComputeGraphContext**: Execution context of the RenderGraph Compute pass. Record the compute command as `ctx.cmd`.  
  - Related: [17](17-rendergraph-compute-uav-patterns.md)
- **UAV(RandomWrite)**: The path that compute uses to “write” the texture/buffer. `enableRandomWrite` is required when creating a texture.  
  - Related: [17](17-rendergraph-compute-uav-patterns.md)
- **GraphicsBuffer**: GPU buffer (Structured/Raw/Indirect, etc.). Often used for compute output/input.  
  - Related: [17](17-rendergraph-compute-uav-patterns.md)

---
title: "Shader Viewer - <URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 164
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLES_GBUFFER_SIMPLE_LIT_PASS_INCLUDED` | 2 | [go](#mc-universal-particles-gbuffer-simple-lit-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Particles.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-particles-hlsl-l6) |
| Function | `InitializeInputData` | 8 | [go](#fn-initializeinputdata-l8) |
| Function | `InitializeParticleSimpleLitSurfaceData` | 63 | [go](#fn-initializeparticlesimplelitsurfacedata-l63) |
| Function | `ParticlesLitGBufferVertex` | 95 | [go](#fn-particleslitgbuffervertex-l95) |
| Function | `ParticlesLitGBufferFragment` | 145 | [go](#fn-particleslitgbufferfragment-l145) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-particles-gbuffer-simple-lit-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-particles-hlsl-l6"></a>
<a id="fn-initializeinputdata-l8"></a>
<a id="fn-initializeparticlesimplelitsurfacedata-l63"></a>
<a id="fn-particleslitgbuffervertex-l95"></a>
<a id="fn-particleslitgbufferfragment-l145"></a>
</div>

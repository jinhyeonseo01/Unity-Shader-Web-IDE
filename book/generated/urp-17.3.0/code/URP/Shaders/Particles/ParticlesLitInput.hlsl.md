---
title: "Shader Viewer - <URP>/Shaders/Particles/ParticlesLitInput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Particles/ParticlesLitInput.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 166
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
| Macro | `UNIVERSAL_PARTICLES_LIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-particles-lit-input-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesInput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesinput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Particles.hlsl` | 25 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-particles-hlsl-l25) |
| Macro | `SOFT_PARTICLE_NEAR_FADE` | 29 | [go](#mc-soft-particle-near-fade-l29) |
| Macro | `SOFT_PARTICLE_INV_FADE_DISTANCE` | 30 | [go](#mc-soft-particle-inv-fade-distance-l30) |
| Macro | `CAMERA_NEAR_FADE` | 32 | [go](#mc-camera-near-fade-l32) |
| Macro | `CAMERA_INV_FADE_DISTANCE` | 33 | [go](#mc-camera-inv-fade-distance-l33) |
| Macro | `ALBEDO_MUL` | 37 | [go](#mc-albedo-mul-l37) |
| Macro | `ALBEDO_MUL` | 39 | [go](#mc-albedo-mul-l39) |
| Function | `SampleAlbedo` | 42 | [go](#fn-samplealbedo-l42) |
| Function | `SampleAlbedo` | 66 | [go](#fn-samplealbedo-l66) |
| Function | `InitializeParticleLitSurfaceData` | 90 | [go](#fn-initializeparticlelitsurfacedata-l90) |
| Function | `InitializeParticleLitSurfaceData` | 128 | [go](#fn-initializeparticlelitsurfacedata-l128) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Particles/ParticlesLitInput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Particles/ParticlesLitInput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-particles-lit-input-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesinput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-particles-hlsl-l25"></a>
<a id="mc-soft-particle-near-fade-l29"></a>
<a id="mc-soft-particle-inv-fade-distance-l30"></a>
<a id="mc-camera-near-fade-l32"></a>
<a id="mc-camera-inv-fade-distance-l33"></a>
<a id="mc-albedo-mul-l37"></a>
<a id="mc-albedo-mul-l39"></a>
<a id="fn-samplealbedo-l42"></a>
<a id="fn-samplealbedo-l66"></a>
<a id="fn-initializeparticlelitsurfacedata-l90"></a>
<a id="fn-initializeparticlelitsurfacedata-l128"></a>
</div>

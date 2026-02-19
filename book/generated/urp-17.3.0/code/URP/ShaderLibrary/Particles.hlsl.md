---
title: "Shader Viewer - <URP>/ShaderLibrary/Particles.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Particles.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 239
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLES_INCLUDED` | 2 | [go](#mc-universal-particles-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 3 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l3) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declareopaquetexture-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ParticlesInstancing.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-particlesinstancing-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRendering.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l10) |
| Struct | `ParticleParams` | 13 | [go](#st-particleparams-l13) |
| Function | `InitParticleParams` | 23 | [go](#fn-initparticleparams-l23) |
| Macro | `ALBEDO_MUL` | 49 | [go](#mc-albedo-mul-l49) |
| Macro | `ALBEDO_MUL` | 51 | [go](#mc-albedo-mul-l51) |
| Macro | `SOFT_PARTICLE_MUL_ALBEDO` | 55 | [go](#mc-soft-particle-mul-albedo-l55) |
| Macro | `SOFT_PARTICLE_MUL_ALBEDO` | 57 | [go](#mc-soft-particle-mul-albedo-l57) |
| Macro | `SOFT_PARTICLE_MUL_ALBEDO` | 59 | [go](#mc-soft-particle-mul-albedo-l59) |
| Function | `MixParticleColor` | 63 | [go](#fn-mixparticlecolor-l63) |
| Function | `SoftParticles` | 87 | [go](#fn-softparticles-l87) |
| Function | `SoftParticles` | 104 | [go](#fn-softparticles-l104) |
| Function | `CameraFade` | 121 | [go](#fn-camerafade-l121) |
| Function | `AlphaModulateAndPremultiply` | 127 | [go](#fn-alphamodulateandpremultiply-l127) |
| Function | `Distortion` | 138 | [go](#fn-distortion-l138) |
| Function | `BlendTexture` | 147 | [go](#fn-blendtexture-l147) |
| Function | `SampleNormalTS` | 158 | [go](#fn-samplenormalts-l158) |
| Function | `GetParticleColor` | 172 | [go](#fn-getparticlecolor-l172) |
| Function | `GetParticleTexcoords` | 184 | [go](#fn-getparticletexcoords-l184) |
| Function | `GetParticleTexcoords` | 232 | [go](#fn-getparticletexcoords-l232) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Particles.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Particles.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-particles-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l3"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declareopaquetexture-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-particlesinstancing-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l10"></a>
<a id="st-particleparams-l13"></a>
<a id="fn-initparticleparams-l23"></a>
<a id="mc-albedo-mul-l49"></a>
<a id="mc-albedo-mul-l51"></a>
<a id="mc-soft-particle-mul-albedo-l55"></a>
<a id="mc-soft-particle-mul-albedo-l57"></a>
<a id="mc-soft-particle-mul-albedo-l59"></a>
<a id="fn-mixparticlecolor-l63"></a>
<a id="fn-softparticles-l87"></a>
<a id="fn-softparticles-l104"></a>
<a id="fn-camerafade-l121"></a>
<a id="fn-alphamodulateandpremultiply-l127"></a>
<a id="fn-distortion-l138"></a>
<a id="fn-blendtexture-l147"></a>
<a id="fn-samplenormalts-l158"></a>
<a id="fn-getparticlecolor-l172"></a>
<a id="fn-getparticletexcoords-l184"></a>
<a id="fn-getparticletexcoords-l232"></a>
</div>

---
title: "Shader Viewer - <URP>/Shaders/Particles/ParticlesLit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Particles/ParticlesLit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 449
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
| Function | `_BaseMap` | 7 | [go](#fn-basemap-l7) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 148 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l148) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 149 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l149) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 150 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l150) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 158 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l158) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitInput.hlsl` | 162 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l162) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitForwardPass.hlsl` | 163 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitforwardpass-hlsl-l163) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 231 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l231) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitInput.hlsl` | 235 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l235) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitGbufferPass.hlsl` | 236 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitgbufferpass-hlsl-l236) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 274 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l274) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitInput.hlsl` | 278 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l278) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthOnlyPass.hlsl` | 279 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthonlypass-hlsl-l279) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 315 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l315) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitInput.hlsl` | 319 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l319) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthNormalsPass.hlsl` | 320 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthnormalspass-hlsl-l320) |
| Macro | `PARTICLES_EDITOR_META_PASS` | 341 | [go](#mc-particles-editor-meta-pass-l341) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 358 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l358) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitInput.hlsl` | 362 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l362) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl` | 363 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l363) |
| Macro | `PARTICLES_EDITOR_META_PASS` | 386 | [go](#mc-particles-editor-meta-pass-l386) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 403 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l403) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitInput.hlsl` | 407 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l407) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl` | 408 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l408) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesLitInput.hlsl` | 441 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l441) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl` | 442 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l442) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Particles/ParticlesLit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Particles/ParticlesLit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l7"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l148"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l149"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l150"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l158"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l162"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitforwardpass-hlsl-l163"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l231"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l235"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitgbufferpass-hlsl-l236"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l274"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l278"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthonlypass-hlsl-l279"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l315"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l319"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthnormalspass-hlsl-l320"></a>
<a id="mc-particles-editor-meta-pass-l341"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l358"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l362"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l363"></a>
<a id="mc-particles-editor-meta-pass-l386"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l403"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l407"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l408"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleslitinput-hlsl-l441"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l442"></a>
</div>

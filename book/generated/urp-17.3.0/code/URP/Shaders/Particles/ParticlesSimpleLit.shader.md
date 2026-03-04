---
title: "Shader Viewer - <URP>/Shaders/Particles/ParticlesSimpleLit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Particles/ParticlesSimpleLit.shader`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 458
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
| Function | `_BaseMap` | 9 | [go](#fn-basemap-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 148 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l148) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 149 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l149) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 150 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l150) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 158 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l158) |
| Macro | `BUMP_SCALE_NOT_SUPPORTED` | 162 | [go](#mc-bump-scale-not-supported-l162) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitInput.hlsl` | 166 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l166) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl` | 167 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitforwardpass-hlsl-l167) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 227 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l227) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 234 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l234) |
| Macro | `BUMP_SCALE_NOT_SUPPORTED` | 238 | [go](#mc-bump-scale-not-supported-l238) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitInput.hlsl` | 242 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l242) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl` | 243 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitgbufferpass-hlsl-l243) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 281 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l281) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitInput.hlsl` | 285 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l285) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthOnlyPass.hlsl` | 286 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthonlypass-hlsl-l286) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 322 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l322) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitInput.hlsl` | 326 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l326) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthNormalsPass.hlsl` | 327 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthnormalspass-hlsl-l327) |
| Macro | `PARTICLES_EDITOR_META_PASS` | 348 | [go](#mc-particles-editor-meta-pass-l348) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 365 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l365) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitInput.hlsl` | 369 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l369) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl` | 370 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l370) |
| Macro | `PARTICLES_EDITOR_META_PASS` | 393 | [go](#mc-particles-editor-meta-pass-l393) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 410 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l410) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitInput.hlsl` | 414 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l414) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl` | 415 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l415) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesSimpleLitInput.hlsl` | 449 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l449) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl` | 450 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l450) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Particles/ParticlesSimpleLit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Particles/ParticlesSimpleLit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l148"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l149"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l150"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l158"></a>
<a id="mc-bump-scale-not-supported-l162"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l166"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitforwardpass-hlsl-l167"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l227"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l234"></a>
<a id="mc-bump-scale-not-supported-l238"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l242"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitgbufferpass-hlsl-l243"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l281"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l285"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthonlypass-hlsl-l286"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l322"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l326"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthnormalspass-hlsl-l327"></a>
<a id="mc-particles-editor-meta-pass-l348"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l365"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l369"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l370"></a>
<a id="mc-particles-editor-meta-pass-l393"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l410"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l414"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l415"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlessimplelitinput-hlsl-l449"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l450"></a>
</div>

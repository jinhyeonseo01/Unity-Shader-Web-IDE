---
title: "Shader Viewer - <URP>/Shaders/Particles/ParticlesUnlit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Particles/ParticlesUnlit.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 311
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
| Function | `_BaseMap` | 5 | [go](#fn-basemap-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 116 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l116) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 117 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l117) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 118 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l118) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl` | 124 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l124) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitForwardPass.hlsl` | 125 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitforwardpass-hlsl-l125) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 164 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l164) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl` | 168 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l168) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthOnlyPass.hlsl` | 169 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthonlypass-hlsl-l169) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 208 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l208) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl` | 212 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l212) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthNormalsPass.hlsl` | 213 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthnormalspass-hlsl-l213) |
| Macro | `PARTICLES_EDITOR_META_PASS` | 235 | [go](#mc-particles-editor-meta-pass-l235) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 252 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l252) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl` | 256 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l256) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl` | 257 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l257) |
| Macro | `PARTICLES_EDITOR_META_PASS` | 280 | [go](#mc-particles-editor-meta-pass-l280) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 297 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l297) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl` | 301 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l301) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl` | 302 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l302) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Particles/ParticlesUnlit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Particles/ParticlesUnlit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l116"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l117"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l118"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l124"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitforwardpass-hlsl-l125"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l164"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l168"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthonlypass-hlsl-l169"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l208"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l212"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesdepthnormalspass-hlsl-l213"></a>
<a id="mc-particles-editor-meta-pass-l235"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l252"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l256"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l257"></a>
<a id="mc-particles-editor-meta-pass-l280"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l297"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particlesunlitinput-hlsl-l301"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-particles-particleseditorpass-hlsl-l302"></a>
</div>

---
title: "Shader Viewer - <URP>/ShaderLibrary/AmbientOcclusion.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/AmbientOcclusion.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 69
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
| Macro | `AMBIENT_OCCLUSION_INCLUDED` | 2 | [go](#mc-ambient-occlusion-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l5) |
| Macro | `sampler_ScreenSpaceOcclusionTexture` | 11 | [go](#mc-sampler-screenspaceocclusiontexture-l11) |
| Struct | `AmbientOcclusionFactor` | 13 | [go](#st-ambientocclusionfactor-l13) |
| Function | `SampleAmbientOcclusion` | 19 | [go](#fn-sampleambientocclusion-l19) |
| Function | `GetScreenSpaceAmbientOcclusion` | 25 | [go](#fn-getscreenspaceambientocclusion-l25) |
| Function | `CreateAmbientOcclusionFactor` | 55 | [go](#fn-createambientocclusionfactor-l55) |
| Function | `CreateAmbientOcclusionFactor` | 63 | [go](#fn-createambientocclusionfactor-l63) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/AmbientOcclusion.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/AmbientOcclusion.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-ambient-occlusion-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l5"></a>
<a id="mc-sampler-screenspaceocclusiontexture-l11"></a>
<a id="st-ambientocclusionfactor-l13"></a>
<a id="fn-sampleambientocclusion-l19"></a>
<a id="fn-getscreenspaceambientocclusion-l25"></a>
<a id="fn-createambientocclusionfactor-l55"></a>
<a id="fn-createambientocclusionfactor-l63"></a>
</div>

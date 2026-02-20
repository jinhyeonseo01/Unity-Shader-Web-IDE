---
title: "Shader Viewer - <CORE>/ShaderLibrary/Sampling/Sampling.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 329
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
| Macro | `UNITY_SAMPLING_INCLUDED` | 2 | [go](#mc-unity-sampling-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/Fibonacci.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-fibonacci-hlsl-l12) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/Hammersley.hlsl` | 13 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-hammersley-hlsl-l13) |
| Function | `SphericalToCartesian` | 20 | [go](#fn-sphericaltocartesian-l20) |
| Function | `SphericalToCartesian` | 27 | [go](#fn-sphericaltocartesian-l27) |
| Function | `TransformGLtoDX` | 38 | [go](#fn-transformgltodx-l38) |
| Function | `ConvertEquiarealToCubemap` | 44 | [go](#fn-convertequiarealtocubemap-l44) |
| Function | `CubemapTexelToNVC` | 53 | [go](#fn-cubemaptexeltonvc-l53) |
| Function | `CubemapTexelToDirection` | 100 | [go](#fn-cubemaptexeltodirection-l100) |
| Function | `SampleDiskUniform` | 116 | [go](#fn-samplediskuniform-l116) |
| Function | `SampleDiskCubic` | 128 | [go](#fn-samplediskcubic-l128) |
| Function | `SampleConeUniform` | 139 | [go](#fn-sampleconeuniform-l139) |
| Function | `SampleSphereUniform` | 147 | [go](#fn-samplesphereuniform-l147) |
| Function | `SampleHemisphereCosine` | 156 | [go](#fn-samplehemispherecosine-l156) |
| Function | `SampleHemisphereCosine` | 172 | [go](#fn-samplehemispherecosine-l172) |
| Function | `SampleHemisphereUniform` | 181 | [go](#fn-samplehemisphereuniform-l181) |
| Function | `SampleSphere` | 189 | [go](#fn-samplesphere-l189) |
| Function | `SampleHemisphere` | 208 | [go](#fn-samplehemisphere-l208) |
| Function | `SampleCylinder` | 231 | [go](#fn-samplecylinder-l231) |
| Function | `SampleRectangle` | 260 | [go](#fn-samplerectangle-l260) |
| Function | `SampleDisk` | 280 | [go](#fn-sampledisk-l280) |
| Function | `SampleCone` | 301 | [go](#fn-samplecone-l301) |
| Function | `SampleConeStrata` | 314 | [go](#fn-sampleconestrata-l314) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Sampling/Sampling.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Sampling/Sampling.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-sampling-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-fibonacci-hlsl-l12"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-hammersley-hlsl-l13"></a>
<a id="fn-sphericaltocartesian-l20"></a>
<a id="fn-sphericaltocartesian-l27"></a>
<a id="fn-transformgltodx-l38"></a>
<a id="fn-convertequiarealtocubemap-l44"></a>
<a id="fn-cubemaptexeltonvc-l53"></a>
<a id="fn-cubemaptexeltodirection-l100"></a>
<a id="fn-samplediskuniform-l116"></a>
<a id="fn-samplediskcubic-l128"></a>
<a id="fn-sampleconeuniform-l139"></a>
<a id="fn-samplesphereuniform-l147"></a>
<a id="fn-samplehemispherecosine-l156"></a>
<a id="fn-samplehemispherecosine-l172"></a>
<a id="fn-samplehemisphereuniform-l181"></a>
<a id="fn-samplesphere-l189"></a>
<a id="fn-samplehemisphere-l208"></a>
<a id="fn-samplecylinder-l231"></a>
<a id="fn-samplerectangle-l260"></a>
<a id="fn-sampledisk-l280"></a>
<a id="fn-samplecone-l301"></a>
<a id="fn-sampleconestrata-l314"></a>
</div>

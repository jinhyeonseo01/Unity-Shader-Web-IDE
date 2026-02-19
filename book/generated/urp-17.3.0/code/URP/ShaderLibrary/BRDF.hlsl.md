---
title: "Shader Viewer - <URP>/ShaderLibrary/BRDF.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/BRDF.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 253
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
| Macro | `UNIVERSAL_BRDF_INCLUDED` | 2 | [go](#mc-universal-brdf-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/BSDF.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-bsdf-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Deprecated.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-deprecated-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l7) |
| Macro | `kDielectricSpec` | 9 | [go](#mc-kdielectricspec-l9) |
| Struct | `BRDFData` | 11 | [go](#st-brdfdata-l11) |
| Function | `ReflectivitySpecular` | 28 | [go](#fn-reflectivityspecular-l28) |
| Function | `OneMinusReflectivityMetallic` | 33 | [go](#fn-oneminusreflectivitymetallic-l33) |
| Function | `MetallicFromReflectivity` | 44 | [go](#fn-metallicfromreflectivity-l44) |
| Function | `InitializeBRDFDataDirect` | 50 | [go](#fn-initializebrdfdatadirect-l50) |
| Function | `InitializeBRDFDataDirect` | 76 | [go](#fn-initializebrdfdatadirect-l76) |
| Function | `InitializeBRDFData` | 82 | [go](#fn-initializebrdfdata-l82) |
| Function | `InitializeBRDFData` | 99 | [go](#fn-initializebrdfdata-l99) |
| Function | `ConvertF0ForClearCoat15` | 104 | [go](#fn-convertf0forclearcoat15-l104) |
| Function | `InitializeBRDFDataClearCoat` | 109 | [go](#fn-initializebrdfdataclearcoat-l109) |
| Function | `CreateClearCoatBRDFData` | 144 | [go](#fn-createclearcoatbrdfdata-l144) |
| Function | `EnvironmentBRDFSpecular` | 157 | [go](#fn-environmentbrdfspecular-l157) |
| Function | `EnvironmentBRDF` | 163 | [go](#fn-environmentbrdf-l163) |
| Function | `EnvironmentBRDFClearCoat` | 171 | [go](#fn-environmentbrdfclearcoat-l171) |
| Function | `DirectBRDFSpecular` | 179 | [go](#fn-directbrdfspecular-l179) |
| Function | `DirectBDRF` | 223 | [go](#fn-directbdrf-l223) |
| Function | `if` | 227 | [go](#fn-if-l227) |
| Function | `DirectBRDF` | 243 | [go](#fn-directbrdf-l243) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/BRDF.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/BRDF.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-brdf-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-bsdf-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-deprecated-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l7"></a>
<a id="mc-kdielectricspec-l9"></a>
<a id="st-brdfdata-l11"></a>
<a id="fn-reflectivityspecular-l28"></a>
<a id="fn-oneminusreflectivitymetallic-l33"></a>
<a id="fn-metallicfromreflectivity-l44"></a>
<a id="fn-initializebrdfdatadirect-l50"></a>
<a id="fn-initializebrdfdatadirect-l76"></a>
<a id="fn-initializebrdfdata-l82"></a>
<a id="fn-initializebrdfdata-l99"></a>
<a id="fn-convertf0forclearcoat15-l104"></a>
<a id="fn-initializebrdfdataclearcoat-l109"></a>
<a id="fn-createclearcoatbrdfdata-l144"></a>
<a id="fn-environmentbrdfspecular-l157"></a>
<a id="fn-environmentbrdf-l163"></a>
<a id="fn-environmentbrdfclearcoat-l171"></a>
<a id="fn-directbrdfspecular-l179"></a>
<a id="fn-directbdrf-l223"></a>
<a id="fn-if-l227"></a>
<a id="fn-directbrdf-l243"></a>
</div>

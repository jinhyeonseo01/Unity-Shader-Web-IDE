---
title: "Shader Viewer - <URP>/ShaderLibrary/Lighting.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Lighting.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 525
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
| Macro | `UNIVERSAL_LIGHTING_INCLUDED` | 2 | [go](#mc-universal-lighting-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/BRDF.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/Debugging3D.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugging3d-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GlobalIllumination.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-globalillumination-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RealtimeLights.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/AmbientOcclusion.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ambientocclusion-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DBuffer.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dbuffer-hlsl-l9) |
| Macro | `DECLARE_LIGHTMAP_OR_SH` | 12 | [go](#mc-declare-lightmap-or-sh-l12) |
| Macro | `OUTPUT_LIGHTMAP_UV` | 13 | [go](#mc-output-lightmap-uv-l13) |
| Macro | `OUTPUT_SH4` | 14 | [go](#mc-output-sh4-l14) |
| Macro | `OUTPUT_SH` | 15 | [go](#mc-output-sh-l15) |
| Macro | `DECLARE_LIGHTMAP_OR_SH` | 17 | [go](#mc-declare-lightmap-or-sh-l17) |
| Macro | `OUTPUT_LIGHTMAP_UV` | 18 | [go](#mc-output-lightmap-uv-l18) |
| Macro | `OUTPUT_SH4` | 20 | [go](#mc-output-sh4-l20) |
| Macro | `OUTPUT_SH4` | 22 | [go](#mc-output-sh4-l22) |
| Macro | `OUTPUT_SH` | 26 | [go](#mc-output-sh-l26) |
| Function | `LightingLambert` | 32 | [go](#fn-lightinglambert-l32) |
| Function | `LightingSpecular` | 38 | [go](#fn-lightingspecular-l38) |
| Function | `LightingPhysicallyBased` | 48 | [go](#fn-lightingphysicallybased-l48) |
| Function | `if` | 58 | [go](#fn-if-l58) |
| Function | `LightingPhysicallyBased` | 83 | [go](#fn-lightingphysicallybased-l83) |
| Function | `LightingPhysicallyBased` | 89 | [go](#fn-lightingphysicallybased-l89) |
| Function | `LightingPhysicallyBased` | 100 | [go](#fn-lightingphysicallybased-l100) |
| Function | `LightingPhysicallyBased` | 110 | [go](#fn-lightingphysicallybased-l110) |
| Function | `LightingPhysicallyBased` | 116 | [go](#fn-lightingphysicallybased-l116) |
| Function | `VertexLighting` | 126 | [go](#fn-vertexlighting-l126) |
| Struct | `LightingData` | 151 | [go](#st-lightingdata-l151) |
| Function | `CalculateLightingColor` | 160 | [go](#fn-calculatelightingcolor-l160) |
| Function | `CalculateFinalColor` | 199 | [go](#fn-calculatefinalcolor-l199) |
| Function | `CalculateFinalColor` | 206 | [go](#fn-calculatefinalcolor-l206) |
| Function | `CreateLightingData` | 242 | [go](#fn-createlightingdata-l242) |
| Function | `CalculateBlinnPhong` | 255 | [go](#fn-calculateblinnphong-l255) |
| Function | `UniversalFragmentPBR` | 282 | [go](#fn-universalfragmentpbr-l282) |
| Function | `for` | 332 | [go](#fn-for-l332) |
| Function | `UniversalFragmentPBR` | 376 | [go](#fn-universalfragmentpbr-l376) |
| Function | `UniversalFragmentBlinnPhong` | 398 | [go](#fn-universalfragmentblinnphong-l398) |
| Function | `for` | 430 | [go](#fn-for-l430) |
| Function | `UniversalFragmentBlinnPhong` | 463 | [go](#fn-universalfragmentblinnphong-l463) |
| Function | `UniversalFragmentBakedLit` | 484 | [go](#fn-universalfragmentbakedlit-l484) |
| Function | `UniversalFragmentBakedLit` | 507 | [go](#fn-universalfragmentbakedlit-l507) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Lighting.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Lighting.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-lighting-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugging3d-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-globalillumination-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ambientocclusion-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dbuffer-hlsl-l9"></a>
<a id="mc-declare-lightmap-or-sh-l12"></a>
<a id="mc-output-lightmap-uv-l13"></a>
<a id="mc-output-sh4-l14"></a>
<a id="mc-output-sh-l15"></a>
<a id="mc-declare-lightmap-or-sh-l17"></a>
<a id="mc-output-lightmap-uv-l18"></a>
<a id="mc-output-sh4-l20"></a>
<a id="mc-output-sh4-l22"></a>
<a id="mc-output-sh-l26"></a>
<a id="fn-lightinglambert-l32"></a>
<a id="fn-lightingspecular-l38"></a>
<a id="fn-lightingphysicallybased-l48"></a>
<a id="fn-if-l58"></a>
<a id="fn-lightingphysicallybased-l83"></a>
<a id="fn-lightingphysicallybased-l89"></a>
<a id="fn-lightingphysicallybased-l100"></a>
<a id="fn-lightingphysicallybased-l110"></a>
<a id="fn-lightingphysicallybased-l116"></a>
<a id="fn-vertexlighting-l126"></a>
<a id="st-lightingdata-l151"></a>
<a id="fn-calculatelightingcolor-l160"></a>
<a id="fn-calculatefinalcolor-l199"></a>
<a id="fn-calculatefinalcolor-l206"></a>
<a id="fn-createlightingdata-l242"></a>
<a id="fn-calculateblinnphong-l255"></a>
<a id="fn-universalfragmentpbr-l282"></a>
<a id="fn-for-l332"></a>
<a id="fn-universalfragmentpbr-l376"></a>
<a id="fn-universalfragmentblinnphong-l398"></a>
<a id="fn-for-l430"></a>
<a id="fn-universalfragmentblinnphong-l463"></a>
<a id="fn-universalfragmentbakedlit-l484"></a>
<a id="fn-universalfragmentbakedlit-l507"></a>
</div>

---
title: "Shader Viewer - <CORE>/ShaderLibrary/SphericalHarmonics.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 213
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
| Macro | `UNITY_SPHERICAL_HARMONICS_INCLUDED` | 2 | [go](#mc-unity-spherical-harmonics-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l5) |
| Macro | `kSHBasis0` | 9 | [go](#mc-kshbasis0-l9) |
| Macro | `kSHBasis1` | 10 | [go](#mc-kshbasis1-l10) |
| Macro | `kSHBasis2` | 11 | [go](#mc-kshbasis2-l11) |
| Macro | `kSHBasis3` | 12 | [go](#mc-kshbasis3-l12) |
| Macro | `kSHBasis4` | 13 | [go](#mc-kshbasis4-l13) |
| Macro | `kClampedCosine0` | 19 | [go](#mc-kclampedcosine0-l19) |
| Macro | `kClampedCosine1` | 20 | [go](#mc-kclampedcosine1-l20) |
| Macro | `kClampedCosine2` | 21 | [go](#mc-kclampedcosine2-l21) |
| Macro | `kInvClampedCosine1` | 22 | [go](#mc-kinvclampedcosine1-l22) |
| Function | `SHEvalLinearL0L1` | 27 | [go](#fn-shevallinearl0l1-l27) |
| Function | `SHEvalLinearL1` | 40 | [go](#fn-shevallinearl1-l40) |
| Function | `SHEvalLinearL2` | 50 | [go](#fn-shevallinearl2-l50) |
| Function | `SampleSH9` | 67 | [go](#fn-samplesh9-l67) |
| Function | `SampleSH4_L1` | 90 | [go](#fn-samplesh4-l1-l90) |
| Function | `SampleSH9` | 107 | [go](#fn-samplesh9-l107) |
| Function | `SampleSH9` | 130 | [go](#fn-samplesh9-l130) |
| Function | `SampleSH4_L1` | 144 | [go](#fn-samplesh4-l1-l144) |
| Function | `GetCornetteShanksPhaseFunction` | 160 | [go](#fn-getcornetteshanksphasefunction-l160) |
| Function | `ConvolveZonal` | 169 | [go](#fn-convolvezonal-l169) |
| Function | `PackSH` | 193 | [go](#fn-packsh-l193) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/SphericalHarmonics.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/SphericalHarmonics.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-spherical-harmonics-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l5"></a>
<a id="mc-kshbasis0-l9"></a>
<a id="mc-kshbasis1-l10"></a>
<a id="mc-kshbasis2-l11"></a>
<a id="mc-kshbasis3-l12"></a>
<a id="mc-kshbasis4-l13"></a>
<a id="mc-kclampedcosine0-l19"></a>
<a id="mc-kclampedcosine1-l20"></a>
<a id="mc-kclampedcosine2-l21"></a>
<a id="mc-kinvclampedcosine1-l22"></a>
<a id="fn-shevallinearl0l1-l27"></a>
<a id="fn-shevallinearl1-l40"></a>
<a id="fn-shevallinearl2-l50"></a>
<a id="fn-samplesh9-l67"></a>
<a id="fn-samplesh4-l1-l90"></a>
<a id="fn-samplesh9-l107"></a>
<a id="fn-samplesh9-l130"></a>
<a id="fn-samplesh4-l1-l144"></a>
<a id="fn-getcornetteshanksphasefunction-l160"></a>
<a id="fn-convolvezonal-l169"></a>
<a id="fn-packsh-l193"></a>
</div>

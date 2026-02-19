---
title: "Shader Viewer - <CORE>/ShaderLibrary/Threading.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Threading.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 201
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
| Macro | `THREADING` | 2 | [go](#mc-threading-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 31 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l31) |
| Macro | `_THREADING_IS_HW_SUPPORTED` | 43 | [go](#mc-threading-is-hw-supported-l43) |
| Macro | `_THREADING_ENABLE_WAVE_EMULATION` | 44 | [go](#mc-threading-enable-wave-emulation-l44) |
| Macro | `_THREADING_GROUP_BALLOT_DWORDS` | 45 | [go](#mc-threading-group-ballot-dwords-l45) |
| Struct | `Wave` | 49 | [go](#st-wave-l49) |
| Macro | `DECLARE_API_FOR_TYPE` | 63 | [go](#mc-declare-api-for-type-l63) |
| Struct | `GroupBallot` | 95 | [go](#st-groupballot-l95) |
| Function | `CountBits` | 99 | [go](#fn-countbits-l99) |
| Struct | `Group` | 113 | [go](#st-group-l113) |
| Function | `GetWave` | 119 | [go](#fn-getwave-l119) |
| Function | `RemapLaneTo8x16` | 151 | [go](#fn-remaplaneto8x16-l151) |
| Macro | `DECLARE_API_FOR_TYPE_GROUP` | 160 | [go](#mc-declare-api-for-type-group-l160) |
| Include | `ThreadingEmuImpl.hlsl` | 195 | [go](#in-threadingemuimpl-hlsl-l195) |
| Include | `ThreadingSM6Impl.hlsl` | 197 | [go](#in-threadingsm6impl-hlsl-l197) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Threading.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Threading.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-threading-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l31"></a>
<a id="mc-threading-is-hw-supported-l43"></a>
<a id="mc-threading-enable-wave-emulation-l44"></a>
<a id="mc-threading-group-ballot-dwords-l45"></a>
<a id="st-wave-l49"></a>
<a id="mc-declare-api-for-type-l63"></a>
<a id="st-groupballot-l95"></a>
<a id="fn-countbits-l99"></a>
<a id="st-group-l113"></a>
<a id="fn-getwave-l119"></a>
<a id="fn-remaplaneto8x16-l151"></a>
<a id="mc-declare-api-for-type-group-l160"></a>
<a id="in-threadingemuimpl-hlsl-l195"></a>
<a id="in-threadingsm6impl-hlsl-l197"></a>
</div>

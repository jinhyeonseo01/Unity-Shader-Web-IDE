---
title: "Shader Viewer - <CORE>/ShaderLibrary/Hashes.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Hashes.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 228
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
| Function | `Hash_Tchou_2_1_uint` | 1 | [go](#fn-hash-tchou-2-1-uint-l1) |
| Function | `Hash_Tchou_2_1_float` | 12 | [go](#fn-hash-tchou-2-1-float-l12) |
| Function | `Hash_Tchou_2_1_half` | 20 | [go](#fn-hash-tchou-2-1-half-l20) |
| Function | `Hash_Tchou_2_3_uint` | 28 | [go](#fn-hash-tchou-2-3-uint-l28) |
| Function | `Hash_Tchou_2_3_float` | 43 | [go](#fn-hash-tchou-2-3-float-l43) |
| Function | `Hash_Tchou_2_3_half` | 51 | [go](#fn-hash-tchou-2-3-half-l51) |
| Function | `Hash_Tchou_2_2_uint` | 59 | [go](#fn-hash-tchou-2-2-uint-l59) |
| Function | `Hash_Tchou_2_2_float` | 71 | [go](#fn-hash-tchou-2-2-float-l71) |
| Function | `Hash_Tchou_2_2_half` | 79 | [go](#fn-hash-tchou-2-2-half-l79) |
| Function | `Hash_Tchou_3_1_uint` | 87 | [go](#fn-hash-tchou-3-1-uint-l87) |
| Function | `Hash_Tchou_3_1_float` | 100 | [go](#fn-hash-tchou-3-1-float-l100) |
| Function | `Hash_Tchou_3_1_half` | 108 | [go](#fn-hash-tchou-3-1-half-l108) |
| Function | `Hash_Tchou_3_3_uint` | 116 | [go](#fn-hash-tchou-3-3-uint-l116) |
| Function | `Hash_Tchou_3_3_float` | 131 | [go](#fn-hash-tchou-3-3-float-l131) |
| Function | `Hash_Tchou_3_3_half` | 138 | [go](#fn-hash-tchou-3-3-half-l138) |
| Function | `Hash_LegacySine_2_1_float` | 145 | [go](#fn-hash-legacysine-2-1-float-l145) |
| Function | `Hash_LegacySine_2_1_half` | 155 | [go](#fn-hash-legacysine-2-1-half-l155) |
| Function | `Hash_BetterSine_2_1_float` | 165 | [go](#fn-hash-bettersine-2-1-float-l165) |
| Function | `Hash_BetterSine_2_1_half` | 175 | [go](#fn-hash-bettersine-2-1-half-l175) |
| Function | `Hash_LegacySine_2_2_float` | 185 | [go](#fn-hash-legacysine-2-2-float-l185) |
| Function | `Hash_LegacySine_2_2_half` | 196 | [go](#fn-hash-legacysine-2-2-half-l196) |
| Function | `Hash_LegacyMod_2_1_float` | 207 | [go](#fn-hash-legacymod-2-1-float-l207) |
| Function | `Hash_LegacyMod_2_1_half` | 218 | [go](#fn-hash-legacymod-2-1-half-l218) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Hashes.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Hashes.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-hash-tchou-2-1-uint-l1"></a>
<a id="fn-hash-tchou-2-1-float-l12"></a>
<a id="fn-hash-tchou-2-1-half-l20"></a>
<a id="fn-hash-tchou-2-3-uint-l28"></a>
<a id="fn-hash-tchou-2-3-float-l43"></a>
<a id="fn-hash-tchou-2-3-half-l51"></a>
<a id="fn-hash-tchou-2-2-uint-l59"></a>
<a id="fn-hash-tchou-2-2-float-l71"></a>
<a id="fn-hash-tchou-2-2-half-l79"></a>
<a id="fn-hash-tchou-3-1-uint-l87"></a>
<a id="fn-hash-tchou-3-1-float-l100"></a>
<a id="fn-hash-tchou-3-1-half-l108"></a>
<a id="fn-hash-tchou-3-3-uint-l116"></a>
<a id="fn-hash-tchou-3-3-float-l131"></a>
<a id="fn-hash-tchou-3-3-half-l138"></a>
<a id="fn-hash-legacysine-2-1-float-l145"></a>
<a id="fn-hash-legacysine-2-1-half-l155"></a>
<a id="fn-hash-bettersine-2-1-float-l165"></a>
<a id="fn-hash-bettersine-2-1-half-l175"></a>
<a id="fn-hash-legacysine-2-2-float-l185"></a>
<a id="fn-hash-legacysine-2-2-half-l196"></a>
<a id="fn-hash-legacymod-2-1-float-l207"></a>
<a id="fn-hash-legacymod-2-1-half-l218"></a>
</div>

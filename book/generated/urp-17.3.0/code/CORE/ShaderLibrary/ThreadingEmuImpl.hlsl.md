---
title: "Shader Viewer - <CORE>/ShaderLibrary/ThreadingEmuImpl.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/ThreadingEmuImpl.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 289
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
| Macro | `THREADING_EMU_IMPL` | 2 | [go](#mc-threading-emu-impl-l2) |
| Macro | `THREADING_WAVE_SIZE` | 8 | [go](#mc-threading-wave-size-l8) |
| Macro | `EMULATED_WAVE_REDUCE` | 17 | [go](#mc-emulated-wave-reduce-l17) |
| Macro | `EMULATED_WAVE_REDUCE_CMP` | 30 | [go](#mc-emulated-wave-reduce-cmp-l30) |
| Macro | `EMULATED_WAVE_PREFIX` | 43 | [go](#mc-emulated-wave-prefix-l43) |
| Macro | `DEFINE_API_FOR_TYPE` | 79 | [go](#mc-define-api-for-type-l79) |
| Macro | `EMULATED_GROUP_REDUCE` | 167 | [go](#mc-emulated-group-reduce-l167) |
| Macro | `EMULATED_GROUP_REDUCE_CMP` | 180 | [go](#mc-emulated-group-reduce-cmp-l180) |
| Macro | `EMULATED_GROUP_PREFIX` | 193 | [go](#mc-emulated-group-prefix-l193) |
| Macro | `DEFINE_API_FOR_TYPE_GROUP` | 220 | [go](#mc-define-api-for-type-group-l220) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/ThreadingEmuImpl.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/ThreadingEmuImpl.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-threading-emu-impl-l2"></a>
<a id="mc-threading-wave-size-l8"></a>
<a id="mc-emulated-wave-reduce-l17"></a>
<a id="mc-emulated-wave-reduce-cmp-l30"></a>
<a id="mc-emulated-wave-prefix-l43"></a>
<a id="mc-define-api-for-type-l79"></a>
<a id="mc-emulated-group-reduce-l167"></a>
<a id="mc-emulated-group-reduce-cmp-l180"></a>
<a id="mc-emulated-group-prefix-l193"></a>
<a id="mc-define-api-for-type-group-l220"></a>
</div>

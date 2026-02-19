---
title: "Shader Viewer - <CORE>/ShaderLibrary/Random.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Random.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 111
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
| Macro | `UNITY_RANDOM_INCLUDED` | 2 | [go](#mc-unity-random-included-l2) |
| Function | `Hash` | 4 | [go](#fn-hash-l4) |
| Function | `JenkinsHash` | 16 | [go](#fn-jenkinshash-l16) |
| Function | `JenkinsHash` | 27 | [go](#fn-jenkinshash-l27) |
| Function | `JenkinsHash` | 32 | [go](#fn-jenkinshash-l32) |
| Function | `JenkinsHash` | 37 | [go](#fn-jenkinshash-l37) |
| Function | `ConstructFloat` | 44 | [go](#fn-constructfloat-l44) |
| Function | `ConstructFloat` | 55 | [go](#fn-constructfloat-l55) |
| Function | `GenerateHashedRandomFloat` | 62 | [go](#fn-generatehashedrandomfloat-l62) |
| Function | `GenerateHashedRandomFloat` | 67 | [go](#fn-generatehashedrandomfloat-l67) |
| Function | `GenerateHashedRandomFloat` | 72 | [go](#fn-generatehashedrandomfloat-l72) |
| Function | `GenerateHashedRandomFloat` | 77 | [go](#fn-generatehashedrandomfloat-l77) |
| Function | `InitRandom` | 82 | [go](#fn-initrandom-l82) |
| Function | `InterleavedGradientNoise` | 93 | [go](#fn-interleavedgradientnoise-l93) |
| Function | `XorShift` | 102 | [go](#fn-xorshift-l102) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Random.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Random.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-random-included-l2"></a>
<a id="fn-hash-l4"></a>
<a id="fn-jenkinshash-l16"></a>
<a id="fn-jenkinshash-l27"></a>
<a id="fn-jenkinshash-l32"></a>
<a id="fn-jenkinshash-l37"></a>
<a id="fn-constructfloat-l44"></a>
<a id="fn-constructfloat-l55"></a>
<a id="fn-generatehashedrandomfloat-l62"></a>
<a id="fn-generatehashedrandomfloat-l67"></a>
<a id="fn-generatehashedrandomfloat-l72"></a>
<a id="fn-generatehashedrandomfloat-l77"></a>
<a id="fn-initrandom-l82"></a>
<a id="fn-interleavedgradientnoise-l93"></a>
<a id="fn-xorshift-l102"></a>
</div>

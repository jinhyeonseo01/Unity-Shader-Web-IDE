---
title: "Shader Viewer - <URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 116
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SHADOW_PROJECT_VERTEX` | 2 | [go](#mc-shadow-project-vertex-l2) |
| Macro | `ToFloat` | 4 | [go](#mc-tofloat-l4) |
| Macro | `Deg2Rad` | 5 | [go](#mc-deg2rad-l5) |
| Macro | `MIN_SHADOW_Y` | 7 | [go](#mc-min-shadow-y-l7) |
| Struct | `Attributes` | 9 | [go](#st-attributes-l9) |
| Struct | `Varyings` | 15 | [go](#st-varyings-l15) |
| Function | `AngleFromDir` | 30 | [go](#fn-anglefromdir-l30) |
| Function | `DirFromAngle` | 38 | [go](#fn-dirfromangle-l38) |
| Function | `CalculateShadowValue` | 43 | [go](#fn-calculateshadowvalue-l43) |
| Function | `SoftShadowDir` | 52 | [go](#fn-softshadowdir-l52) |
| Function | `ProjectShadowVertexToWS` | 61 | [go](#fn-projectshadowvertextows-l61) |
| Function | `ProjectShadow` | 99 | [go](#fn-projectshadow-l99) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/2D/Include/ShadowProjectVertex.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/2D/Include/ShadowProjectVertex.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-shadow-project-vertex-l2"></a>
<a id="mc-tofloat-l4"></a>
<a id="mc-deg2rad-l5"></a>
<a id="mc-min-shadow-y-l7"></a>
<a id="st-attributes-l9"></a>
<a id="st-varyings-l15"></a>
<a id="fn-anglefromdir-l30"></a>
<a id="fn-dirfromangle-l38"></a>
<a id="fn-calculateshadowvalue-l43"></a>
<a id="fn-softshadowdir-l52"></a>
<a id="fn-projectshadowvertextows-l61"></a>
<a id="fn-projectshadow-l99"></a>
</div>

---
title: "Shader Viewer - <URP>/ShaderLibrary/DBuffer.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/DBuffer.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 214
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
| Macro | `UNIVERSAL_DBUFFER_INCLUDED` | 2 | [go](#mc-universal-dbuffer-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DecalInput.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-decalinput-hlsl-l7) |
| Macro | `_DBUFFER` | 11 | [go](#mc-dbuffer-l11) |
| Macro | `DBufferType0` | 14 | [go](#mc-dbuffertype0-l14) |
| Macro | `DBufferType1` | 15 | [go](#mc-dbuffertype1-l15) |
| Macro | `DBufferType2` | 16 | [go](#mc-dbuffertype2-l16) |
| Macro | `OUTPUT_DBUFFER` | 20 | [go](#mc-output-dbuffer-l20) |
| Macro | `DECLARE_DBUFFER_TEXTURE` | 25 | [go](#mc-declare-dbuffer-texture-l25) |
| Macro | `FETCH_DBUFFER` | 30 | [go](#mc-fetch-dbuffer-l30) |
| Macro | `ENCODE_INTO_DBUFFER` | 35 | [go](#mc-encode-into-dbuffer-l35) |
| Macro | `DECODE_FROM_DBUFFER` | 36 | [go](#mc-decode-from-dbuffer-l36) |
| Macro | `OUTPUT_DBUFFER` | 40 | [go](#mc-output-dbuffer-l40) |
| Macro | `DECLARE_DBUFFER_TEXTURE` | 44 | [go](#mc-declare-dbuffer-texture-l44) |
| Macro | `FETCH_DBUFFER` | 48 | [go](#mc-fetch-dbuffer-l48) |
| Macro | `ENCODE_INTO_DBUFFER` | 52 | [go](#mc-encode-into-dbuffer-l52) |
| Macro | `DECODE_FROM_DBUFFER` | 53 | [go](#mc-decode-from-dbuffer-l53) |
| Macro | `OUTPUT_DBUFFER` | 58 | [go](#mc-output-dbuffer-l58) |
| Macro | `DECLARE_DBUFFER_TEXTURE` | 61 | [go](#mc-declare-dbuffer-texture-l61) |
| Macro | `FETCH_DBUFFER` | 64 | [go](#mc-fetch-dbuffer-l64) |
| Macro | `ENCODE_INTO_DBUFFER` | 67 | [go](#mc-encode-into-dbuffer-l67) |
| Macro | `DECODE_FROM_DBUFFER` | 68 | [go](#mc-decode-from-dbuffer-l68) |
| Function | `EncodeIntoDBuffer` | 72 | [go](#fn-encodeintodbuffer-l72) |
| Function | `DecodeFromDBuffer` | 91 | [go](#fn-decodefromdbuffer-l91) |
| Function | `ApplyDecal` | 120 | [go](#fn-applydecal-l120) |
| Function | `ApplyDecalToBaseColor` | 163 | [go](#fn-applydecaltobasecolor-l163) |
| Function | `ApplyDecalToBaseColorAndNormal` | 176 | [go](#fn-applydecaltobasecolorandnormal-l176) |
| Function | `ApplyDecalToSurfaceData` | 191 | [go](#fn-applydecaltosurfacedata-l191) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/DBuffer.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/DBuffer.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-dbuffer-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-decalinput-hlsl-l7"></a>
<a id="mc-dbuffer-l11"></a>
<a id="mc-dbuffertype0-l14"></a>
<a id="mc-dbuffertype1-l15"></a>
<a id="mc-dbuffertype2-l16"></a>
<a id="mc-output-dbuffer-l20"></a>
<a id="mc-declare-dbuffer-texture-l25"></a>
<a id="mc-fetch-dbuffer-l30"></a>
<a id="mc-encode-into-dbuffer-l35"></a>
<a id="mc-decode-from-dbuffer-l36"></a>
<a id="mc-output-dbuffer-l40"></a>
<a id="mc-declare-dbuffer-texture-l44"></a>
<a id="mc-fetch-dbuffer-l48"></a>
<a id="mc-encode-into-dbuffer-l52"></a>
<a id="mc-decode-from-dbuffer-l53"></a>
<a id="mc-output-dbuffer-l58"></a>
<a id="mc-declare-dbuffer-texture-l61"></a>
<a id="mc-fetch-dbuffer-l64"></a>
<a id="mc-encode-into-dbuffer-l67"></a>
<a id="mc-decode-from-dbuffer-l68"></a>
<a id="fn-encodeintodbuffer-l72"></a>
<a id="fn-decodefromdbuffer-l91"></a>
<a id="fn-applydecal-l120"></a>
<a id="fn-applydecaltobasecolor-l163"></a>
<a id="fn-applydecaltobasecolorandnormal-l176"></a>
<a id="fn-applydecaltosurfacedata-l191"></a>
</div>

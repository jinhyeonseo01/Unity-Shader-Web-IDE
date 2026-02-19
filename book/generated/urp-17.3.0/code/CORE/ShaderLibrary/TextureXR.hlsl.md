---
title: "Shader Viewer - <CORE>/ShaderLibrary/TextureXR.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/TextureXR.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 226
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
| Macro | `UNITY_TEXTUREXR_INCLUDED` | 2 | [go](#mc-unity-texturexr-included-l2) |
| Macro | `UNITY_TEXTURE2D_X_ARRAY_SUPPORTED` | 11 | [go](#mc-unity-texture2d-x-array-supported-l11) |
| Macro | `USE_TEXTURE2D_X_AS_ARRAY` | 25 | [go](#mc-use-texture2d-x-as-array-l25) |
| Macro | `UNITY_STEREO_INSTANCING_ENABLED` | 30 | [go](#mc-unity-stereo-instancing-enabled-l30) |
| Macro | `UNITY_STEREO_INSTANCING_ENABLED` | 35 | [go](#mc-unity-stereo-instancing-enabled-l35) |
| Macro | `USING_STEREO_MATRICES` | 40 | [go](#mc-using-stereo-matrices-l40) |
| Macro | `SLICE_ARRAY_INDEX` | 50 | [go](#mc-slice-array-index-l50) |
| Macro | `SLICE_ARRAY_INDEX` | 52 | [go](#mc-slice-array-index-l52) |
| Macro | `COORD_TEXTURE2D_X` | 55 | [go](#mc-coord-texture2d-x-l55) |
| Macro | `INDEX_TEXTURE2D_ARRAY_X` | 56 | [go](#mc-index-texture2d-array-x-l56) |
| Macro | `TEXTURE2D_X` | 58 | [go](#mc-texture2d-x-l58) |
| Macro | `TEXTURE2D_X_PARAM` | 59 | [go](#mc-texture2d-x-param-l59) |
| Macro | `TEXTURE2D_X_ARGS` | 60 | [go](#mc-texture2d-x-args-l60) |
| Macro | `TEXTURE2D_X_HALF` | 61 | [go](#mc-texture2d-x-half-l61) |
| Macro | `TEXTURE2D_X_FLOAT` | 62 | [go](#mc-texture2d-x-float-l62) |
| Macro | `TEXTURE2D_X_MSAA` | 64 | [go](#mc-texture2d-x-msaa-l64) |
| Macro | `RW_TEXTURE2D_X` | 66 | [go](#mc-rw-texture2d-x-l66) |
| Macro | `TYPED_TEXTURE2D_X` | 67 | [go](#mc-typed-texture2d-x-l67) |
| Macro | `LOAD_TEXTURE2D_X` | 68 | [go](#mc-load-texture2d-x-l68) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 69 | [go](#mc-load-texture2d-x-msaa-l69) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 70 | [go](#mc-load-texture2d-x-lod-l70) |
| Macro | `SAMPLE_TEXTURE2D_X` | 71 | [go](#mc-sample-texture2d-x-l71) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 72 | [go](#mc-sample-texture2d-x-lod-l72) |
| Macro | `GATHER_TEXTURE2D_X` | 73 | [go](#mc-gather-texture2d-x-l73) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 74 | [go](#mc-gather-red-texture2d-x-l74) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 75 | [go](#mc-gather-green-texture2d-x-l75) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 76 | [go](#mc-gather-blue-texture2d-x-l76) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 77 | [go](#mc-gather-alpha-texture2d-x-l77) |
| Macro | `SLICE_ARRAY_INDEX` | 79 | [go](#mc-slice-array-index-l79) |
| Macro | `COORD_TEXTURE2D_X` | 81 | [go](#mc-coord-texture2d-x-l81) |
| Macro | `INDEX_TEXTURE2D_ARRAY_X` | 82 | [go](#mc-index-texture2d-array-x-l82) |
| Macro | `TEXTURE2D_X` | 84 | [go](#mc-texture2d-x-l84) |
| Macro | `TEXTURE2D_X_PARAM` | 85 | [go](#mc-texture2d-x-param-l85) |
| Macro | `TEXTURE2D_X_ARGS` | 86 | [go](#mc-texture2d-x-args-l86) |
| Macro | `TEXTURE2D_X_HALF` | 87 | [go](#mc-texture2d-x-half-l87) |
| Macro | `TEXTURE2D_X_FLOAT` | 88 | [go](#mc-texture2d-x-float-l88) |
| Macro | `TEXTURE2D_X_MSAA` | 90 | [go](#mc-texture2d-x-msaa-l90) |
| Macro | `RW_TEXTURE2D_X` | 92 | [go](#mc-rw-texture2d-x-l92) |
| Macro | `TYPED_TEXTURE2D_X` | 93 | [go](#mc-typed-texture2d-x-l93) |
| Macro | `LOAD_TEXTURE2D_X` | 94 | [go](#mc-load-texture2d-x-l94) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 95 | [go](#mc-load-texture2d-x-msaa-l95) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 96 | [go](#mc-load-texture2d-x-lod-l96) |
| Macro | `SAMPLE_TEXTURE2D_X` | 97 | [go](#mc-sample-texture2d-x-l97) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 98 | [go](#mc-sample-texture2d-x-lod-l98) |
| Macro | `GATHER_TEXTURE2D_X` | 99 | [go](#mc-gather-texture2d-x-l99) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 100 | [go](#mc-gather-red-texture2d-x-l100) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 101 | [go](#mc-gather-green-texture2d-x-l101) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 102 | [go](#mc-gather-blue-texture2d-x-l102) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 103 | [go](#mc-gather-alpha-texture2d-x-l103) |
| Macro | `unity_StereoEyeIndex` | 110 | [go](#mc-unity-stereoeyeindex-l110) |
| Macro | `UNITY_XR_ASSIGN_VIEW_INDEX` | 116 | [go](#mc-unity-xr-assign-view-index-l116) |
| Macro | `UNITY_XR_ASSIGN_VIEW_INDEX` | 118 | [go](#mc-unity-xr-assign-view-index-l118) |
| Macro | `UNITY_STEREO_ASSIGN_COMPUTE_EYE_INDEX` | 122 | [go](#mc-unity-stereo-assign-compute-eye-index-l122) |
| Macro | `RENDERPASS_DECLARE_FALLBACK_X` | 130 | [go](#mc-renderpass-declare-fallback-x-l130) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 137 | [go](#mc-framebuffer-input-x-half-l137) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 140 | [go](#mc-framebuffer-input-x-float-l140) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 143 | [go](#mc-framebuffer-input-x-int-l143) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 146 | [go](#mc-framebuffer-input-x-uint-l146) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 149 | [go](#mc-load-framebuffer-input-x-l149) |
| Macro | `RENDERPASS_DECLARE_FALLBACK_MS_X` | 152 | [go](#mc-renderpass-declare-fallback-ms-x-l152) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 159 | [go](#mc-framebuffer-input-x-float-ms-l159) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 163 | [go](#mc-framebuffer-input-x-half-ms-l163) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 167 | [go](#mc-framebuffer-input-x-int-ms-l167) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 171 | [go](#mc-framebuffer-input-x-uint-ms-l171) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 175 | [go](#mc-load-framebuffer-input-x-ms-l175) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 179 | [go](#mc-framebuffer-input-x-half-l179) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 180 | [go](#mc-framebuffer-input-x-float-l180) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 181 | [go](#mc-framebuffer-input-x-int-l181) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 182 | [go](#mc-framebuffer-input-x-uint-l182) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 183 | [go](#mc-load-framebuffer-input-x-l183) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 185 | [go](#mc-framebuffer-input-x-half-ms-l185) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 186 | [go](#mc-framebuffer-input-x-float-ms-l186) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 187 | [go](#mc-framebuffer-input-x-int-ms-l187) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 188 | [go](#mc-framebuffer-input-x-uint-ms-l188) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 189 | [go](#mc-load-framebuffer-input-x-ms-l189) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 196 | [go](#mc-framebuffer-input-x-half-l196) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 197 | [go](#mc-framebuffer-input-x-float-l197) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 198 | [go](#mc-framebuffer-input-x-int-l198) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 199 | [go](#mc-framebuffer-input-x-uint-l199) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 200 | [go](#mc-load-framebuffer-input-x-l200) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 202 | [go](#mc-framebuffer-input-x-float-ms-l202) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 203 | [go](#mc-framebuffer-input-x-half-ms-l203) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 204 | [go](#mc-framebuffer-input-x-int-ms-l204) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 205 | [go](#mc-framebuffer-input-x-uint-ms-l205) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 206 | [go](#mc-load-framebuffer-input-x-ms-l206) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 211 | [go](#mc-framebuffer-input-x-half-l211) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 212 | [go](#mc-framebuffer-input-x-float-l212) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 213 | [go](#mc-framebuffer-input-x-int-l213) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 214 | [go](#mc-framebuffer-input-x-uint-l214) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 215 | [go](#mc-load-framebuffer-input-x-l215) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 217 | [go](#mc-framebuffer-input-x-half-ms-l217) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 218 | [go](#mc-framebuffer-input-x-float-ms-l218) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 219 | [go](#mc-framebuffer-input-x-int-ms-l219) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 220 | [go](#mc-framebuffer-input-x-uint-ms-l220) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 221 | [go](#mc-load-framebuffer-input-x-ms-l221) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/TextureXR.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/TextureXR.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-texturexr-included-l2"></a>
<a id="mc-unity-texture2d-x-array-supported-l11"></a>
<a id="mc-use-texture2d-x-as-array-l25"></a>
<a id="mc-unity-stereo-instancing-enabled-l30"></a>
<a id="mc-unity-stereo-instancing-enabled-l35"></a>
<a id="mc-using-stereo-matrices-l40"></a>
<a id="mc-slice-array-index-l50"></a>
<a id="mc-slice-array-index-l52"></a>
<a id="mc-coord-texture2d-x-l55"></a>
<a id="mc-index-texture2d-array-x-l56"></a>
<a id="mc-texture2d-x-l58"></a>
<a id="mc-texture2d-x-param-l59"></a>
<a id="mc-texture2d-x-args-l60"></a>
<a id="mc-texture2d-x-half-l61"></a>
<a id="mc-texture2d-x-float-l62"></a>
<a id="mc-texture2d-x-msaa-l64"></a>
<a id="mc-rw-texture2d-x-l66"></a>
<a id="mc-typed-texture2d-x-l67"></a>
<a id="mc-load-texture2d-x-l68"></a>
<a id="mc-load-texture2d-x-msaa-l69"></a>
<a id="mc-load-texture2d-x-lod-l70"></a>
<a id="mc-sample-texture2d-x-l71"></a>
<a id="mc-sample-texture2d-x-lod-l72"></a>
<a id="mc-gather-texture2d-x-l73"></a>
<a id="mc-gather-red-texture2d-x-l74"></a>
<a id="mc-gather-green-texture2d-x-l75"></a>
<a id="mc-gather-blue-texture2d-x-l76"></a>
<a id="mc-gather-alpha-texture2d-x-l77"></a>
<a id="mc-slice-array-index-l79"></a>
<a id="mc-coord-texture2d-x-l81"></a>
<a id="mc-index-texture2d-array-x-l82"></a>
<a id="mc-texture2d-x-l84"></a>
<a id="mc-texture2d-x-param-l85"></a>
<a id="mc-texture2d-x-args-l86"></a>
<a id="mc-texture2d-x-half-l87"></a>
<a id="mc-texture2d-x-float-l88"></a>
<a id="mc-texture2d-x-msaa-l90"></a>
<a id="mc-rw-texture2d-x-l92"></a>
<a id="mc-typed-texture2d-x-l93"></a>
<a id="mc-load-texture2d-x-l94"></a>
<a id="mc-load-texture2d-x-msaa-l95"></a>
<a id="mc-load-texture2d-x-lod-l96"></a>
<a id="mc-sample-texture2d-x-l97"></a>
<a id="mc-sample-texture2d-x-lod-l98"></a>
<a id="mc-gather-texture2d-x-l99"></a>
<a id="mc-gather-red-texture2d-x-l100"></a>
<a id="mc-gather-green-texture2d-x-l101"></a>
<a id="mc-gather-blue-texture2d-x-l102"></a>
<a id="mc-gather-alpha-texture2d-x-l103"></a>
<a id="mc-unity-stereoeyeindex-l110"></a>
<a id="mc-unity-xr-assign-view-index-l116"></a>
<a id="mc-unity-xr-assign-view-index-l118"></a>
<a id="mc-unity-stereo-assign-compute-eye-index-l122"></a>
<a id="mc-renderpass-declare-fallback-x-l130"></a>
<a id="mc-framebuffer-input-x-half-l137"></a>
<a id="mc-framebuffer-input-x-float-l140"></a>
<a id="mc-framebuffer-input-x-int-l143"></a>
<a id="mc-framebuffer-input-x-uint-l146"></a>
<a id="mc-load-framebuffer-input-x-l149"></a>
<a id="mc-renderpass-declare-fallback-ms-x-l152"></a>
<a id="mc-framebuffer-input-x-float-ms-l159"></a>
<a id="mc-framebuffer-input-x-half-ms-l163"></a>
<a id="mc-framebuffer-input-x-int-ms-l167"></a>
<a id="mc-framebuffer-input-x-uint-ms-l171"></a>
<a id="mc-load-framebuffer-input-x-ms-l175"></a>
<a id="mc-framebuffer-input-x-half-l179"></a>
<a id="mc-framebuffer-input-x-float-l180"></a>
<a id="mc-framebuffer-input-x-int-l181"></a>
<a id="mc-framebuffer-input-x-uint-l182"></a>
<a id="mc-load-framebuffer-input-x-l183"></a>
<a id="mc-framebuffer-input-x-half-ms-l185"></a>
<a id="mc-framebuffer-input-x-float-ms-l186"></a>
<a id="mc-framebuffer-input-x-int-ms-l187"></a>
<a id="mc-framebuffer-input-x-uint-ms-l188"></a>
<a id="mc-load-framebuffer-input-x-ms-l189"></a>
<a id="mc-framebuffer-input-x-half-l196"></a>
<a id="mc-framebuffer-input-x-float-l197"></a>
<a id="mc-framebuffer-input-x-int-l198"></a>
<a id="mc-framebuffer-input-x-uint-l199"></a>
<a id="mc-load-framebuffer-input-x-l200"></a>
<a id="mc-framebuffer-input-x-float-ms-l202"></a>
<a id="mc-framebuffer-input-x-half-ms-l203"></a>
<a id="mc-framebuffer-input-x-int-ms-l204"></a>
<a id="mc-framebuffer-input-x-uint-ms-l205"></a>
<a id="mc-load-framebuffer-input-x-ms-l206"></a>
<a id="mc-framebuffer-input-x-half-l211"></a>
<a id="mc-framebuffer-input-x-float-l212"></a>
<a id="mc-framebuffer-input-x-int-l213"></a>
<a id="mc-framebuffer-input-x-uint-l214"></a>
<a id="mc-load-framebuffer-input-x-l215"></a>
<a id="mc-framebuffer-input-x-half-ms-l217"></a>
<a id="mc-framebuffer-input-x-float-ms-l218"></a>
<a id="mc-framebuffer-input-x-int-ms-l219"></a>
<a id="mc-framebuffer-input-x-uint-ms-l220"></a>
<a id="mc-load-framebuffer-input-x-ms-l221"></a>
</div>

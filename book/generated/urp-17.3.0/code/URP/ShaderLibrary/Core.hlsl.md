---
title: "Shader Viewer - <URP>/ShaderLibrary/Core.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Core.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 278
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
| Macro | `UNIVERSAL_PIPELINE_CORE_INCLUDED` | 2 | [go](#mc-universal-pipeline-core-included-l2) |
| Macro | `FORCE_VIRTUAL_TEXTURING_OFF` | 6 | [go](#mc-force-virtual-texturing-off-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-forwardpluskeyword-deprecated-hlsl-l11) |
| Macro | `USE_CLUSTER_LIGHT_LOOP` | 14 | [go](#mc-use-cluster-light-loop-l14) |
| Macro | `USE_CLUSTER_LIGHT_LOOP` | 16 | [go](#mc-use-cluster-light-loop-l16) |
| Macro | `_ADDITIONAL_LIGHTS` | 20 | [go](#mc-additional-lights-l20) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 24 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l24) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Packing.hlsl` | 25 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-packing-hlsl-l25) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Version.hlsl` | 26 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-version-hlsl-l26) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl` | 27 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l27) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl` | 28 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l28) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 34 | [go](#mc-unity-z-0-far-from-clipspace-l34) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 38 | [go](#mc-unity-z-0-far-from-clipspace-l38) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 42 | [go](#mc-unity-z-0-far-from-clipspace-l42) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 45 | [go](#mc-unity-z-0-far-from-clipspace-l45) |
| Macro | `SLICE_ARRAY_INDEX` | 51 | [go](#mc-slice-array-index-l51) |
| Macro | `TEXTURE2D_X` | 53 | [go](#mc-texture2d-x-l53) |
| Macro | `TYPED_TEXTURE2D_X` | 54 | [go](#mc-typed-texture2d-x-l54) |
| Macro | `TEXTURE2D_X_PARAM` | 55 | [go](#mc-texture2d-x-param-l55) |
| Macro | `TEXTURE2D_X_ARGS` | 56 | [go](#mc-texture2d-x-args-l56) |
| Macro | `TEXTURE2D_X_HALF` | 57 | [go](#mc-texture2d-x-half-l57) |
| Macro | `TEXTURE2D_X_FLOAT` | 58 | [go](#mc-texture2d-x-float-l58) |
| Macro | `RENDERPASS_DECLARE_FALLBACK_X` | 76 | [go](#mc-renderpass-declare-fallback-x-l76) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 83 | [go](#mc-framebuffer-input-x-half-l83) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 86 | [go](#mc-framebuffer-input-x-float-l86) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 89 | [go](#mc-framebuffer-input-x-int-l89) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 92 | [go](#mc-framebuffer-input-x-uint-l92) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 95 | [go](#mc-load-framebuffer-x-input-l95) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 97 | [go](#mc-load-framebuffer-input-x-l97) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 99 | [go](#mc-framebuffer-input-x-float-ms-l99) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 102 | [go](#mc-framebuffer-input-x-half-ms-l102) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 105 | [go](#mc-framebuffer-input-x-int-ms-l105) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 108 | [go](#mc-framebuffer-input-x-uint-ms-l108) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 111 | [go](#mc-load-framebuffer-input-x-ms-l111) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 114 | [go](#mc-framebuffer-input-x-half-l114) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 115 | [go](#mc-framebuffer-input-x-float-l115) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 116 | [go](#mc-framebuffer-input-x-int-l116) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 117 | [go](#mc-framebuffer-input-x-uint-l117) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 118 | [go](#mc-load-framebuffer-x-input-l118) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 119 | [go](#mc-load-framebuffer-input-x-l119) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 121 | [go](#mc-framebuffer-input-x-half-ms-l121) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 122 | [go](#mc-framebuffer-input-x-float-ms-l122) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 123 | [go](#mc-framebuffer-input-x-int-ms-l123) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 124 | [go](#mc-framebuffer-input-x-uint-ms-l124) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 125 | [go](#mc-load-framebuffer-input-x-ms-l125) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 127 | [go](#mc-framebuffer-input-x-half-l127) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 128 | [go](#mc-framebuffer-input-x-float-l128) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 129 | [go](#mc-framebuffer-input-x-int-l129) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 130 | [go](#mc-framebuffer-input-x-uint-l130) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 131 | [go](#mc-load-framebuffer-x-input-l131) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 132 | [go](#mc-load-framebuffer-input-x-l132) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 134 | [go](#mc-framebuffer-input-x-half-ms-l134) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 135 | [go](#mc-framebuffer-input-x-float-ms-l135) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 136 | [go](#mc-framebuffer-input-x-int-ms-l136) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 137 | [go](#mc-framebuffer-input-x-uint-ms-l137) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 138 | [go](#mc-load-framebuffer-input-x-ms-l138) |
| Macro | `LOAD_TEXTURE2D_X` | 141 | [go](#mc-load-texture2d-x-l141) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 142 | [go](#mc-load-texture2d-x-msaa-l142) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 143 | [go](#mc-load-texture2d-x-lod-l143) |
| Macro | `SAMPLE_TEXTURE2D_X` | 144 | [go](#mc-sample-texture2d-x-l144) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 145 | [go](#mc-sample-texture2d-x-lod-l145) |
| Macro | `GATHER_TEXTURE2D_X` | 146 | [go](#mc-gather-texture2d-x-l146) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 147 | [go](#mc-gather-red-texture2d-x-l147) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 148 | [go](#mc-gather-green-texture2d-x-l148) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 149 | [go](#mc-gather-blue-texture2d-x-l149) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 150 | [go](#mc-gather-alpha-texture2d-x-l150) |
| Macro | `SLICE_ARRAY_INDEX` | 153 | [go](#mc-slice-array-index-l153) |
| Macro | `TEXTURE2D_X` | 155 | [go](#mc-texture2d-x-l155) |
| Macro | `TYPED_TEXTURE2D_X` | 156 | [go](#mc-typed-texture2d-x-l156) |
| Macro | `TEXTURE2D_X_PARAM` | 157 | [go](#mc-texture2d-x-param-l157) |
| Macro | `TEXTURE2D_X_ARGS` | 158 | [go](#mc-texture2d-x-args-l158) |
| Macro | `TEXTURE2D_X_HALF` | 159 | [go](#mc-texture2d-x-half-l159) |
| Macro | `TEXTURE2D_X_FLOAT` | 160 | [go](#mc-texture2d-x-float-l160) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 162 | [go](#mc-framebuffer-input-x-half-l162) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 163 | [go](#mc-framebuffer-input-x-float-l163) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 164 | [go](#mc-framebuffer-input-x-int-l164) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 165 | [go](#mc-framebuffer-input-x-uint-l165) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 166 | [go](#mc-load-framebuffer-x-input-l166) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 167 | [go](#mc-load-framebuffer-input-x-l167) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 169 | [go](#mc-framebuffer-input-x-half-ms-l169) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 170 | [go](#mc-framebuffer-input-x-float-ms-l170) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 171 | [go](#mc-framebuffer-input-x-int-ms-l171) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 172 | [go](#mc-framebuffer-input-x-uint-ms-l172) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 173 | [go](#mc-load-framebuffer-input-x-ms-l173) |
| Macro | `LOAD_TEXTURE2D_X` | 175 | [go](#mc-load-texture2d-x-l175) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 176 | [go](#mc-load-texture2d-x-msaa-l176) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 177 | [go](#mc-load-texture2d-x-lod-l177) |
| Macro | `SAMPLE_TEXTURE2D_X` | 178 | [go](#mc-sample-texture2d-x-l178) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 179 | [go](#mc-sample-texture2d-x-lod-l179) |
| Macro | `GATHER_TEXTURE2D_X` | 180 | [go](#mc-gather-texture2d-x-l180) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 181 | [go](#mc-gather-red-texture2d-x-l181) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 182 | [go](#mc-gather-green-texture2d-x-l182) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 183 | [go](#mc-gather-blue-texture2d-x-l183) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 184 | [go](#mc-gather-alpha-texture2d-x-l184) |
| Macro | `SAMPLE_TEXTURE2D` | 197 | [go](#mc-sample-texture2d-l197) |
| Macro | `SAMPLE_TEXTURE2D_BIAS` | 202 | [go](#mc-sample-texture2d-bias-l202) |
| Macro | `SAMPLE_TEXTURE2D_GRAD` | 210 | [go](#mc-sample-texture2d-grad-l210) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY` | 218 | [go](#mc-sample-texture2d-array-l218) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_BIAS` | 223 | [go](#mc-sample-texture2d-array-bias-l223) |
| Macro | `SAMPLE_TEXTURECUBE` | 231 | [go](#mc-sample-texturecube-l231) |
| Macro | `SAMPLE_TEXTURECUBE_BIAS` | 236 | [go](#mc-sample-texturecube-bias-l236) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY` | 245 | [go](#mc-sample-texturecube-array-l245) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 251 | [go](#mc-sample-texturecube-array-bias-l251) |
| Macro | `VT_GLOBAL_MIP_BIAS_MULTIPLIER` | 256 | [go](#mc-vt-global-mip-bias-multiplier-l256) |
| Struct | `VertexPositionInputs` | 259 | [go](#st-vertexpositioninputs-l259) |
| Struct | `VertexNormalInputs` | 267 | [go](#st-vertexnormalinputs-l267) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.hlsl` | 274 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l274) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Deprecated.hlsl` | 275 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-deprecated-hlsl-l275) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Core.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Core.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-pipeline-core-included-l2"></a>
<a id="mc-force-virtual-texturing-off-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-forwardpluskeyword-deprecated-hlsl-l11"></a>
<a id="mc-use-cluster-light-loop-l14"></a>
<a id="mc-use-cluster-light-loop-l16"></a>
<a id="mc-additional-lights-l20"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l24"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-packing-hlsl-l25"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-version-hlsl-l26"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l27"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l28"></a>
<a id="mc-unity-z-0-far-from-clipspace-l34"></a>
<a id="mc-unity-z-0-far-from-clipspace-l38"></a>
<a id="mc-unity-z-0-far-from-clipspace-l42"></a>
<a id="mc-unity-z-0-far-from-clipspace-l45"></a>
<a id="mc-slice-array-index-l51"></a>
<a id="mc-texture2d-x-l53"></a>
<a id="mc-typed-texture2d-x-l54"></a>
<a id="mc-texture2d-x-param-l55"></a>
<a id="mc-texture2d-x-args-l56"></a>
<a id="mc-texture2d-x-half-l57"></a>
<a id="mc-texture2d-x-float-l58"></a>
<a id="mc-renderpass-declare-fallback-x-l76"></a>
<a id="mc-framebuffer-input-x-half-l83"></a>
<a id="mc-framebuffer-input-x-float-l86"></a>
<a id="mc-framebuffer-input-x-int-l89"></a>
<a id="mc-framebuffer-input-x-uint-l92"></a>
<a id="mc-load-framebuffer-x-input-l95"></a>
<a id="mc-load-framebuffer-input-x-l97"></a>
<a id="mc-framebuffer-input-x-float-ms-l99"></a>
<a id="mc-framebuffer-input-x-half-ms-l102"></a>
<a id="mc-framebuffer-input-x-int-ms-l105"></a>
<a id="mc-framebuffer-input-x-uint-ms-l108"></a>
<a id="mc-load-framebuffer-input-x-ms-l111"></a>
<a id="mc-framebuffer-input-x-half-l114"></a>
<a id="mc-framebuffer-input-x-float-l115"></a>
<a id="mc-framebuffer-input-x-int-l116"></a>
<a id="mc-framebuffer-input-x-uint-l117"></a>
<a id="mc-load-framebuffer-x-input-l118"></a>
<a id="mc-load-framebuffer-input-x-l119"></a>
<a id="mc-framebuffer-input-x-half-ms-l121"></a>
<a id="mc-framebuffer-input-x-float-ms-l122"></a>
<a id="mc-framebuffer-input-x-int-ms-l123"></a>
<a id="mc-framebuffer-input-x-uint-ms-l124"></a>
<a id="mc-load-framebuffer-input-x-ms-l125"></a>
<a id="mc-framebuffer-input-x-half-l127"></a>
<a id="mc-framebuffer-input-x-float-l128"></a>
<a id="mc-framebuffer-input-x-int-l129"></a>
<a id="mc-framebuffer-input-x-uint-l130"></a>
<a id="mc-load-framebuffer-x-input-l131"></a>
<a id="mc-load-framebuffer-input-x-l132"></a>
<a id="mc-framebuffer-input-x-half-ms-l134"></a>
<a id="mc-framebuffer-input-x-float-ms-l135"></a>
<a id="mc-framebuffer-input-x-int-ms-l136"></a>
<a id="mc-framebuffer-input-x-uint-ms-l137"></a>
<a id="mc-load-framebuffer-input-x-ms-l138"></a>
<a id="mc-load-texture2d-x-l141"></a>
<a id="mc-load-texture2d-x-msaa-l142"></a>
<a id="mc-load-texture2d-x-lod-l143"></a>
<a id="mc-sample-texture2d-x-l144"></a>
<a id="mc-sample-texture2d-x-lod-l145"></a>
<a id="mc-gather-texture2d-x-l146"></a>
<a id="mc-gather-red-texture2d-x-l147"></a>
<a id="mc-gather-green-texture2d-x-l148"></a>
<a id="mc-gather-blue-texture2d-x-l149"></a>
<a id="mc-gather-alpha-texture2d-x-l150"></a>
<a id="mc-slice-array-index-l153"></a>
<a id="mc-texture2d-x-l155"></a>
<a id="mc-typed-texture2d-x-l156"></a>
<a id="mc-texture2d-x-param-l157"></a>
<a id="mc-texture2d-x-args-l158"></a>
<a id="mc-texture2d-x-half-l159"></a>
<a id="mc-texture2d-x-float-l160"></a>
<a id="mc-framebuffer-input-x-half-l162"></a>
<a id="mc-framebuffer-input-x-float-l163"></a>
<a id="mc-framebuffer-input-x-int-l164"></a>
<a id="mc-framebuffer-input-x-uint-l165"></a>
<a id="mc-load-framebuffer-x-input-l166"></a>
<a id="mc-load-framebuffer-input-x-l167"></a>
<a id="mc-framebuffer-input-x-half-ms-l169"></a>
<a id="mc-framebuffer-input-x-float-ms-l170"></a>
<a id="mc-framebuffer-input-x-int-ms-l171"></a>
<a id="mc-framebuffer-input-x-uint-ms-l172"></a>
<a id="mc-load-framebuffer-input-x-ms-l173"></a>
<a id="mc-load-texture2d-x-l175"></a>
<a id="mc-load-texture2d-x-msaa-l176"></a>
<a id="mc-load-texture2d-x-lod-l177"></a>
<a id="mc-sample-texture2d-x-l178"></a>
<a id="mc-sample-texture2d-x-lod-l179"></a>
<a id="mc-gather-texture2d-x-l180"></a>
<a id="mc-gather-red-texture2d-x-l181"></a>
<a id="mc-gather-green-texture2d-x-l182"></a>
<a id="mc-gather-blue-texture2d-x-l183"></a>
<a id="mc-gather-alpha-texture2d-x-l184"></a>
<a id="mc-sample-texture2d-l197"></a>
<a id="mc-sample-texture2d-bias-l202"></a>
<a id="mc-sample-texture2d-grad-l210"></a>
<a id="mc-sample-texture2d-array-l218"></a>
<a id="mc-sample-texture2d-array-bias-l223"></a>
<a id="mc-sample-texturecube-l231"></a>
<a id="mc-sample-texturecube-bias-l236"></a>
<a id="mc-sample-texturecube-array-l245"></a>
<a id="mc-sample-texturecube-array-bias-l251"></a>
<a id="mc-vt-global-mip-bias-multiplier-l256"></a>
<a id="st-vertexpositioninputs-l259"></a>
<a id="st-vertexnormalinputs-l267"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l274"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-deprecated-hlsl-l275"></a>
</div>

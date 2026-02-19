---
title: "Shader Viewer - <CORE>/ShaderLibrary/Macros.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Macros.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 192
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
| Macro | `UNITY_MACROS_INCLUDED` | 2 | [go](#mc-unity-macros-included-l2) |
| Macro | `MERGE_NAME` | 6 | [go](#mc-merge-name-l6) |
| Macro | `CALL_MERGE_NAME` | 7 | [go](#mc-call-merge-name-l7) |
| Macro | `TEXTURECUBE_ARRAY_ABSTRACT` | 12 | [go](#mc-texturecube-array-abstract-l12) |
| Macro | `TEXTURECUBE_ARRAY_PARAM_ABSTRACT` | 13 | [go](#mc-texturecube-array-param-abstract-l13) |
| Macro | `TEXTURECUBE_ARRAY_ARGS_ABSTRACT` | 14 | [go](#mc-texturecube-array-args-abstract-l14) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_LOD_ABSTRACT` | 15 | [go](#mc-sample-texturecube-array-lod-abstract-l15) |
| Macro | `TEXTURECUBE_ARRAY_ABSTRACT` | 17 | [go](#mc-texturecube-array-abstract-l17) |
| Macro | `TEXTURECUBE_ARRAY_PARAM_ABSTRACT` | 18 | [go](#mc-texturecube-array-param-abstract-l18) |
| Macro | `TEXTURECUBE_ARRAY_ARGS_ABSTRACT` | 19 | [go](#mc-texturecube-array-args-abstract-l19) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_LOD_ABSTRACT` | 20 | [go](#mc-sample-texturecube-array-lod-abstract-l20) |
| Macro | `PI` | 23 | [go](#mc-pi-l23) |
| Macro | `TWO_PI` | 24 | [go](#mc-two-pi-l24) |
| Macro | `FOUR_PI` | 25 | [go](#mc-four-pi-l25) |
| Macro | `INV_PI` | 26 | [go](#mc-inv-pi-l26) |
| Macro | `INV_TWO_PI` | 27 | [go](#mc-inv-two-pi-l27) |
| Macro | `INV_FOUR_PI` | 28 | [go](#mc-inv-four-pi-l28) |
| Macro | `HALF_PI` | 29 | [go](#mc-half-pi-l29) |
| Macro | `INV_HALF_PI` | 30 | [go](#mc-inv-half-pi-l30) |
| Macro | `LOG2_E` | 31 | [go](#mc-log2-e-l31) |
| Macro | `INV_SQRT2` | 32 | [go](#mc-inv-sqrt2-l32) |
| Macro | `PI_DIV_FOUR` | 33 | [go](#mc-pi-div-four-l33) |
| Macro | `MILLIMETERS_PER_METER` | 35 | [go](#mc-millimeters-per-meter-l35) |
| Macro | `METERS_PER_MILLIMETER` | 36 | [go](#mc-meters-per-millimeter-l36) |
| Macro | `CENTIMETERS_PER_METER` | 37 | [go](#mc-centimeters-per-meter-l37) |
| Macro | `METERS_PER_CENTIMETER` | 38 | [go](#mc-meters-per-centimeter-l38) |
| Macro | `FLT_INF` | 40 | [go](#mc-flt-inf-l40) |
| Macro | `FLT_NAN` | 41 | [go](#mc-flt-nan-l41) |
| Macro | `FLT_EPS` | 42 | [go](#mc-flt-eps-l42) |
| Macro | `FLT_MIN` | 43 | [go](#mc-flt-min-l43) |
| Macro | `FLT_MAX` | 45 | [go](#mc-flt-max-l45) |
| Macro | `HALF_EPS` | 47 | [go](#mc-half-eps-l47) |
| Macro | `HALF_MIN` | 48 | [go](#mc-half-min-l48) |
| Macro | `HALF_MIN_SQRT` | 49 | [go](#mc-half-min-sqrt-l49) |
| Macro | `HALF_MAX` | 50 | [go](#mc-half-max-l50) |
| Macro | `UINT_MAX` | 51 | [go](#mc-uint-max-l51) |
| Macro | `INT_MAX` | 52 | [go](#mc-int-max-l52) |
| Macro | `GENERATE_INT_FLOAT_1_ARG` | 54 | [go](#mc-generate-int-float-1-arg-l54) |
| Function | `FunctionName` | 55 | [go](#fn-functionname-l55) |
| Function | `FunctionName` | 56 | [go](#fn-functionname-l56) |
| Function | `FunctionName` | 57 | [go](#fn-functionname-l57) |
| Macro | `TEMPLATE_1_FLT` | 59 | [go](#mc-template-1-flt-l59) |
| Function | `FunctionName` | 60 | [go](#fn-functionname-l60) |
| Function | `FunctionName` | 61 | [go](#fn-functionname-l61) |
| Function | `FunctionName` | 62 | [go](#fn-functionname-l62) |
| Function | `FunctionName` | 63 | [go](#fn-functionname-l63) |
| Macro | `TEMPLATE_1_FLT_HALF` | 65 | [go](#mc-template-1-flt-half-l65) |
| Function | `FunctionName` | 66 | [go](#fn-functionname-l66) |
| Function | `FunctionName` | 67 | [go](#fn-functionname-l67) |
| Function | `FunctionName` | 68 | [go](#fn-functionname-l68) |
| Function | `FunctionName` | 69 | [go](#fn-functionname-l69) |
| Function | `FunctionName` | 70 | [go](#fn-functionname-l70) |
| Function | `FunctionName` | 71 | [go](#fn-functionname-l71) |
| Function | `FunctionName` | 72 | [go](#fn-functionname-l72) |
| Function | `FunctionName` | 73 | [go](#fn-functionname-l73) |
| Macro | `TEMPLATE_1_HALF` | 75 | [go](#mc-template-1-half-l75) |
| Function | `FunctionName` | 76 | [go](#fn-functionname-l76) |
| Function | `FunctionName` | 77 | [go](#fn-functionname-l77) |
| Function | `FunctionName` | 78 | [go](#fn-functionname-l78) |
| Function | `FunctionName` | 79 | [go](#fn-functionname-l79) |
| Macro | `TEMPLATE_1_INT` | 81 | [go](#mc-template-1-int-l81) |
| Function | `FunctionName` | 82 | [go](#fn-functionname-l82) |
| Function | `FunctionName` | 83 | [go](#fn-functionname-l83) |
| Function | `FunctionName` | 84 | [go](#fn-functionname-l84) |
| Function | `FunctionName` | 85 | [go](#fn-functionname-l85) |
| Function | `FunctionName` | 86 | [go](#fn-functionname-l86) |
| Function | `FunctionName` | 87 | [go](#fn-functionname-l87) |
| Function | `FunctionName` | 88 | [go](#fn-functionname-l88) |
| Function | `FunctionName` | 89 | [go](#fn-functionname-l89) |
| Macro | `TEMPLATE_2_FLT` | 91 | [go](#mc-template-2-flt-l91) |
| Function | `FunctionName` | 92 | [go](#fn-functionname-l92) |
| Function | `FunctionName` | 93 | [go](#fn-functionname-l93) |
| Function | `FunctionName` | 94 | [go](#fn-functionname-l94) |
| Function | `FunctionName` | 95 | [go](#fn-functionname-l95) |
| Macro | `TEMPLATE_2_FLT_HALF` | 97 | [go](#mc-template-2-flt-half-l97) |
| Function | `FunctionName` | 98 | [go](#fn-functionname-l98) |
| Function | `FunctionName` | 99 | [go](#fn-functionname-l99) |
| Function | `FunctionName` | 100 | [go](#fn-functionname-l100) |
| Function | `FunctionName` | 101 | [go](#fn-functionname-l101) |
| Function | `FunctionName` | 102 | [go](#fn-functionname-l102) |
| Function | `FunctionName` | 103 | [go](#fn-functionname-l103) |
| Function | `FunctionName` | 104 | [go](#fn-functionname-l104) |
| Function | `FunctionName` | 105 | [go](#fn-functionname-l105) |
| Macro | `TEMPLATE_2_HALF` | 107 | [go](#mc-template-2-half-l107) |
| Function | `FunctionName` | 108 | [go](#fn-functionname-l108) |
| Function | `FunctionName` | 109 | [go](#fn-functionname-l109) |
| Function | `FunctionName` | 110 | [go](#fn-functionname-l110) |
| Function | `FunctionName` | 111 | [go](#fn-functionname-l111) |
| Macro | `TEMPLATE_2_INT` | 113 | [go](#mc-template-2-int-l113) |
| Function | `FunctionName` | 114 | [go](#fn-functionname-l114) |
| Function | `FunctionName` | 115 | [go](#fn-functionname-l115) |
| Function | `FunctionName` | 116 | [go](#fn-functionname-l116) |
| Function | `FunctionName` | 117 | [go](#fn-functionname-l117) |
| Function | `FunctionName` | 118 | [go](#fn-functionname-l118) |
| Function | `FunctionName` | 119 | [go](#fn-functionname-l119) |
| Function | `FunctionName` | 120 | [go](#fn-functionname-l120) |
| Function | `FunctionName` | 121 | [go](#fn-functionname-l121) |
| Macro | `TEMPLATE_3_FLT` | 123 | [go](#mc-template-3-flt-l123) |
| Function | `FunctionName` | 124 | [go](#fn-functionname-l124) |
| Function | `FunctionName` | 125 | [go](#fn-functionname-l125) |
| Function | `FunctionName` | 126 | [go](#fn-functionname-l126) |
| Function | `FunctionName` | 127 | [go](#fn-functionname-l127) |
| Macro | `TEMPLATE_3_FLT_HALF` | 129 | [go](#mc-template-3-flt-half-l129) |
| Function | `FunctionName` | 130 | [go](#fn-functionname-l130) |
| Function | `FunctionName` | 131 | [go](#fn-functionname-l131) |
| Function | `FunctionName` | 132 | [go](#fn-functionname-l132) |
| Function | `FunctionName` | 133 | [go](#fn-functionname-l133) |
| Function | `FunctionName` | 134 | [go](#fn-functionname-l134) |
| Function | `FunctionName` | 135 | [go](#fn-functionname-l135) |
| Function | `FunctionName` | 136 | [go](#fn-functionname-l136) |
| Function | `FunctionName` | 137 | [go](#fn-functionname-l137) |
| Macro | `TEMPLATE_3_HALF` | 139 | [go](#mc-template-3-half-l139) |
| Function | `FunctionName` | 140 | [go](#fn-functionname-l140) |
| Function | `FunctionName` | 141 | [go](#fn-functionname-l141) |
| Function | `FunctionName` | 142 | [go](#fn-functionname-l142) |
| Function | `FunctionName` | 143 | [go](#fn-functionname-l143) |
| Macro | `TEMPLATE_3_INT` | 145 | [go](#mc-template-3-int-l145) |
| Function | `FunctionName` | 146 | [go](#fn-functionname-l146) |
| Function | `FunctionName` | 147 | [go](#fn-functionname-l147) |
| Function | `FunctionName` | 148 | [go](#fn-functionname-l148) |
| Function | `FunctionName` | 149 | [go](#fn-functionname-l149) |
| Function | `FunctionName` | 150 | [go](#fn-functionname-l150) |
| Function | `FunctionName` | 151 | [go](#fn-functionname-l151) |
| Function | `FunctionName` | 152 | [go](#fn-functionname-l152) |
| Function | `FunctionName` | 153 | [go](#fn-functionname-l153) |
| Macro | `TEMPLATE_SWAP` | 155 | [go](#mc-template-swap-l155) |
| Function | `FunctionName` | 156 | [go](#fn-functionname-l156) |
| Function | `FunctionName` | 157 | [go](#fn-functionname-l157) |
| Function | `FunctionName` | 158 | [go](#fn-functionname-l158) |
| Function | `FunctionName` | 159 | [go](#fn-functionname-l159) |
| Function | `FunctionName` | 160 | [go](#fn-functionname-l160) |
| Function | `FunctionName` | 161 | [go](#fn-functionname-l161) |
| Function | `FunctionName` | 162 | [go](#fn-functionname-l162) |
| Function | `FunctionName` | 163 | [go](#fn-functionname-l163) |
| Function | `FunctionName` | 164 | [go](#fn-functionname-l164) |
| Function | `FunctionName` | 165 | [go](#fn-functionname-l165) |
| Function | `FunctionName` | 166 | [go](#fn-functionname-l166) |
| Function | `FunctionName` | 167 | [go](#fn-functionname-l167) |
| Function | `FunctionName` | 168 | [go](#fn-functionname-l168) |
| Function | `FunctionName` | 169 | [go](#fn-functionname-l169) |
| Function | `FunctionName` | 170 | [go](#fn-functionname-l170) |
| Function | `FunctionName` | 171 | [go](#fn-functionname-l171) |
| Function | `FunctionName` | 172 | [go](#fn-functionname-l172) |
| Function | `FunctionName` | 173 | [go](#fn-functionname-l173) |
| Function | `FunctionName` | 174 | [go](#fn-functionname-l174) |
| Function | `FunctionName` | 175 | [go](#fn-functionname-l175) |
| Macro | `TRANSFORM_TEX` | 180 | [go](#mc-transform-tex-l180) |
| Macro | `GET_TEXELSIZE_NAME` | 181 | [go](#mc-get-texelsize-name-l181) |
| Macro | `COMPARE_DEVICE_DEPTH_CLOSER` | 184 | [go](#mc-compare-device-depth-closer-l184) |
| Macro | `COMPARE_DEVICE_DEPTH_CLOSEREQUAL` | 185 | [go](#mc-compare-device-depth-closerequal-l185) |
| Macro | `COMPARE_DEVICE_DEPTH_CLOSER` | 187 | [go](#mc-compare-device-depth-closer-l187) |
| Macro | `COMPARE_DEVICE_DEPTH_CLOSEREQUAL` | 188 | [go](#mc-compare-device-depth-closerequal-l188) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Macros.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Macros.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-macros-included-l2"></a>
<a id="mc-merge-name-l6"></a>
<a id="mc-call-merge-name-l7"></a>
<a id="mc-texturecube-array-abstract-l12"></a>
<a id="mc-texturecube-array-param-abstract-l13"></a>
<a id="mc-texturecube-array-args-abstract-l14"></a>
<a id="mc-sample-texturecube-array-lod-abstract-l15"></a>
<a id="mc-texturecube-array-abstract-l17"></a>
<a id="mc-texturecube-array-param-abstract-l18"></a>
<a id="mc-texturecube-array-args-abstract-l19"></a>
<a id="mc-sample-texturecube-array-lod-abstract-l20"></a>
<a id="mc-pi-l23"></a>
<a id="mc-two-pi-l24"></a>
<a id="mc-four-pi-l25"></a>
<a id="mc-inv-pi-l26"></a>
<a id="mc-inv-two-pi-l27"></a>
<a id="mc-inv-four-pi-l28"></a>
<a id="mc-half-pi-l29"></a>
<a id="mc-inv-half-pi-l30"></a>
<a id="mc-log2-e-l31"></a>
<a id="mc-inv-sqrt2-l32"></a>
<a id="mc-pi-div-four-l33"></a>
<a id="mc-millimeters-per-meter-l35"></a>
<a id="mc-meters-per-millimeter-l36"></a>
<a id="mc-centimeters-per-meter-l37"></a>
<a id="mc-meters-per-centimeter-l38"></a>
<a id="mc-flt-inf-l40"></a>
<a id="mc-flt-nan-l41"></a>
<a id="mc-flt-eps-l42"></a>
<a id="mc-flt-min-l43"></a>
<a id="mc-flt-max-l45"></a>
<a id="mc-half-eps-l47"></a>
<a id="mc-half-min-l48"></a>
<a id="mc-half-min-sqrt-l49"></a>
<a id="mc-half-max-l50"></a>
<a id="mc-uint-max-l51"></a>
<a id="mc-int-max-l52"></a>
<a id="mc-generate-int-float-1-arg-l54"></a>
<a id="fn-functionname-l55"></a>
<a id="fn-functionname-l56"></a>
<a id="fn-functionname-l57"></a>
<a id="mc-template-1-flt-l59"></a>
<a id="fn-functionname-l60"></a>
<a id="fn-functionname-l61"></a>
<a id="fn-functionname-l62"></a>
<a id="fn-functionname-l63"></a>
<a id="mc-template-1-flt-half-l65"></a>
<a id="fn-functionname-l66"></a>
<a id="fn-functionname-l67"></a>
<a id="fn-functionname-l68"></a>
<a id="fn-functionname-l69"></a>
<a id="fn-functionname-l70"></a>
<a id="fn-functionname-l71"></a>
<a id="fn-functionname-l72"></a>
<a id="fn-functionname-l73"></a>
<a id="mc-template-1-half-l75"></a>
<a id="fn-functionname-l76"></a>
<a id="fn-functionname-l77"></a>
<a id="fn-functionname-l78"></a>
<a id="fn-functionname-l79"></a>
<a id="mc-template-1-int-l81"></a>
<a id="fn-functionname-l82"></a>
<a id="fn-functionname-l83"></a>
<a id="fn-functionname-l84"></a>
<a id="fn-functionname-l85"></a>
<a id="fn-functionname-l86"></a>
<a id="fn-functionname-l87"></a>
<a id="fn-functionname-l88"></a>
<a id="fn-functionname-l89"></a>
<a id="mc-template-2-flt-l91"></a>
<a id="fn-functionname-l92"></a>
<a id="fn-functionname-l93"></a>
<a id="fn-functionname-l94"></a>
<a id="fn-functionname-l95"></a>
<a id="mc-template-2-flt-half-l97"></a>
<a id="fn-functionname-l98"></a>
<a id="fn-functionname-l99"></a>
<a id="fn-functionname-l100"></a>
<a id="fn-functionname-l101"></a>
<a id="fn-functionname-l102"></a>
<a id="fn-functionname-l103"></a>
<a id="fn-functionname-l104"></a>
<a id="fn-functionname-l105"></a>
<a id="mc-template-2-half-l107"></a>
<a id="fn-functionname-l108"></a>
<a id="fn-functionname-l109"></a>
<a id="fn-functionname-l110"></a>
<a id="fn-functionname-l111"></a>
<a id="mc-template-2-int-l113"></a>
<a id="fn-functionname-l114"></a>
<a id="fn-functionname-l115"></a>
<a id="fn-functionname-l116"></a>
<a id="fn-functionname-l117"></a>
<a id="fn-functionname-l118"></a>
<a id="fn-functionname-l119"></a>
<a id="fn-functionname-l120"></a>
<a id="fn-functionname-l121"></a>
<a id="mc-template-3-flt-l123"></a>
<a id="fn-functionname-l124"></a>
<a id="fn-functionname-l125"></a>
<a id="fn-functionname-l126"></a>
<a id="fn-functionname-l127"></a>
<a id="mc-template-3-flt-half-l129"></a>
<a id="fn-functionname-l130"></a>
<a id="fn-functionname-l131"></a>
<a id="fn-functionname-l132"></a>
<a id="fn-functionname-l133"></a>
<a id="fn-functionname-l134"></a>
<a id="fn-functionname-l135"></a>
<a id="fn-functionname-l136"></a>
<a id="fn-functionname-l137"></a>
<a id="mc-template-3-half-l139"></a>
<a id="fn-functionname-l140"></a>
<a id="fn-functionname-l141"></a>
<a id="fn-functionname-l142"></a>
<a id="fn-functionname-l143"></a>
<a id="mc-template-3-int-l145"></a>
<a id="fn-functionname-l146"></a>
<a id="fn-functionname-l147"></a>
<a id="fn-functionname-l148"></a>
<a id="fn-functionname-l149"></a>
<a id="fn-functionname-l150"></a>
<a id="fn-functionname-l151"></a>
<a id="fn-functionname-l152"></a>
<a id="fn-functionname-l153"></a>
<a id="mc-template-swap-l155"></a>
<a id="fn-functionname-l156"></a>
<a id="fn-functionname-l157"></a>
<a id="fn-functionname-l158"></a>
<a id="fn-functionname-l159"></a>
<a id="fn-functionname-l160"></a>
<a id="fn-functionname-l161"></a>
<a id="fn-functionname-l162"></a>
<a id="fn-functionname-l163"></a>
<a id="fn-functionname-l164"></a>
<a id="fn-functionname-l165"></a>
<a id="fn-functionname-l166"></a>
<a id="fn-functionname-l167"></a>
<a id="fn-functionname-l168"></a>
<a id="fn-functionname-l169"></a>
<a id="fn-functionname-l170"></a>
<a id="fn-functionname-l171"></a>
<a id="fn-functionname-l172"></a>
<a id="fn-functionname-l173"></a>
<a id="fn-functionname-l174"></a>
<a id="fn-functionname-l175"></a>
<a id="mc-transform-tex-l180"></a>
<a id="mc-get-texelsize-name-l181"></a>
<a id="mc-compare-device-depth-closer-l184"></a>
<a id="mc-compare-device-depth-closerequal-l185"></a>
<a id="mc-compare-device-depth-closer-l187"></a>
<a id="mc-compare-device-depth-closerequal-l188"></a>
</div>

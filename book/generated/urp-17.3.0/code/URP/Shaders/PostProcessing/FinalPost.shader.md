---
title: "(Shader Code Viewer) <URP>/Shaders/PostProcessing/FinalPost.shader"
description: "urp-17.3.0 기반 읽기 전용 Shader Code Viewer (정적 인덱스)"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/FinalPost.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: ""
- 라인 수: 225
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `HDR_INPUT` | 20 | [go](#mc-hdr-input-l20) |
| Macro | `GrainIntensity` | 38 | [go](#mc-grainintensity-l38) |
| Macro | `GrainResponse` | 39 | [go](#mc-grainresponse-l39) |
| Macro | `GrainScale` | 40 | [go](#mc-grainscale-l40) |
| Macro | `GrainOffset` | 41 | [go](#mc-grainoffset-l41) |
| Macro | `DitheringScale` | 43 | [go](#mc-ditheringscale-l43) |
| Macro | `DitheringOffset` | 44 | [go](#mc-ditheringoffset-l44) |
| Macro | `MinNits` | 46 | [go](#mc-minnits-l46) |
| Macro | `MaxNits` | 47 | [go](#mc-maxnits-l47) |
| Macro | `PaperWhite` | 48 | [go](#mc-paperwhite-l48) |
| Macro | `OneOverPaperWhite` | 49 | [go](#mc-oneoverpaperwhite-l49) |
| Macro | `FSR_INPUT_TEXTURE` | 52 | [go](#mc-fsr-input-texture-l52) |
| Macro | `FSR_INPUT_SAMPLER` | 53 | [go](#mc-fsr-input-sampler-l53) |
| Macro | `FSR_EASU_ONE_OVER_PAPER_WHITE` | 57 | [go](#mc-fsr-easu-one-over-paper-white-l57) |
| Function | `FragFinalPost` | 61 | [go](#fn-fragfinalpost-l61) |
| Function | `if` | 129 | [go](#fn-if-l129) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/FinalPost.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/FinalPost.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-hdr-input-l20"></a>
<a id="mc-grainintensity-l38"></a>
<a id="mc-grainresponse-l39"></a>
<a id="mc-grainscale-l40"></a>
<a id="mc-grainoffset-l41"></a>
<a id="mc-ditheringscale-l43"></a>
<a id="mc-ditheringoffset-l44"></a>
<a id="mc-minnits-l46"></a>
<a id="mc-maxnits-l47"></a>
<a id="mc-paperwhite-l48"></a>
<a id="mc-oneoverpaperwhite-l49"></a>
<a id="mc-fsr-input-texture-l52"></a>
<a id="mc-fsr-input-sampler-l53"></a>
<a id="mc-fsr-easu-one-over-paper-white-l57"></a>
<a id="fn-fragfinalpost-l61"></a>
<a id="fn-if-l129"></a>
</div>

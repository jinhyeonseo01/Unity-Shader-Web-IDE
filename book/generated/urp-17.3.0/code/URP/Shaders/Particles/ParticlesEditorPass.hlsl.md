---
title: "(Generated Code) <URP>/Shaders/Particles/ParticlesEditorPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Particles/ParticlesEditorPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 72
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLES_EDITOR_PASS_INCLUDED` | 2 | [go](#mc-universal-particles-editor-pass-included-l2) |
| Function | `vertParticleEditor` | 17 | [go](#fn-vertparticleeditor-l17) |
| Function | `fragParticleSceneClip` | 39 | [go](#fn-fragparticlesceneclip-l39) |
| Function | `fragParticleSceneHighlight` | 60 | [go](#fn-fragparticlescenehighlight-l60) |
| Function | `fragParticleScenePicking` | 66 | [go](#fn-fragparticlescenepicking-l66) |

## Definitions

<a id="mc-universal-particles-editor-pass-included-l2"></a>
### Macro: `UNIVERSAL_PARTICLES_EDITOR_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PARTICLES_EDITOR_PASS_INCLUDED`

<a id="fn-vertparticleeditor-l17"></a>
### Function: `vertParticleEditor`

- line: 17
- snippet: `VaryingsParticle vertParticleEditor(AttributesParticle input)`

<a id="fn-fragparticlesceneclip-l39"></a>
### Function: `fragParticleSceneClip`

- line: 39
- snippet: `void fragParticleSceneClip(VaryingsParticle input)`

<a id="fn-fragparticlescenehighlight-l60"></a>
### Function: `fragParticleSceneHighlight`

- line: 60
- snippet: `half4 fragParticleSceneHighlight(VaryingsParticle input) : SV_Target`

<a id="fn-fragparticlescenepicking-l66"></a>
### Function: `fragParticleScenePicking`

- line: 66
- snippet: `half4 fragParticleScenePicking(VaryingsParticle input) : SV_Target`

## Code

```hlsl
#ifndef UNIVERSAL_PARTICLES_EDITOR_PASS_INCLUDED
#define UNIVERSAL_PARTICLES_EDITOR_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesInput.hlsl"
#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Particles.hlsl"

float _ObjectId;
float _PassValue;
float4 _SelectionID;



///////////////////////////////////////////////////////////////////////////////
//                  Vertex and Fragment functions                            //
///////////////////////////////////////////////////////////////////////////////

VaryingsParticle vertParticleEditor(AttributesParticle input)
{
    VaryingsParticle output = (VaryingsParticle)0;

    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_TRANSFER_INSTANCE_ID(input, output);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);

    VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);

    output.clipPos = vertexInput.positionCS;
    output.color = GetParticleColor(input.color);

#if defined(_FLIPBOOKBLENDING_ON) && !defined(UNITY_PARTICLE_INSTANCING_ENABLED)
    GetParticleTexcoords(output.texcoord, output.texcoord2AndBlend, input.texcoords, input.texcoordBlend);
#else
    GetParticleTexcoords(output.texcoord, input.texcoords.xy);
#endif

    return output;
}

void fragParticleSceneClip(VaryingsParticle input)
{
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);

    float2 uv = input.texcoord;
    float3 blendUv = float3(0, 0, 0);
#if defined(_FLIPBOOKBLENDING_ON)
    blendUv = input.texcoord2AndBlend;
#endif

    float4 projectedPosition = float4(0, 0, 0, 0);

    half4 albedo = SampleAlbedo(uv, blendUv, _BaseColor, input.color, projectedPosition, TEXTURE2D_ARGS(_BaseMap, sampler_BaseMap));
    half alpha = albedo.a;

#ifdef _ALPHATEST_ON
    clip(alpha - _Cutoff);
#endif
}

half4 fragParticleSceneHighlight(VaryingsParticle input) : SV_Target
{
    fragParticleSceneClip(input);
    return float4(_ObjectId, _PassValue, 1, 1);
}

half4 fragParticleScenePicking(VaryingsParticle input) : SV_Target
{
    fragParticleSceneClip(input);
    return _SelectionID;
}

#endif // UNIVERSAL_PARTICLES_EDITOR_PASS_INCLUDED
```

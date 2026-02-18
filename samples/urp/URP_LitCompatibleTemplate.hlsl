#ifndef URP_LIT_COMPATIBLE_TEMPLATE_INCLUDED
#define URP_LIT_COMPATIBLE_TEMPLATE_INCLUDED

// 이 파일은 "커스텀 Lit"의 공용 정의를 한 곳에 모아
// SRP Batcher 호환(CBUFFER 고정)과 pass 간 일관성을 유지하는 템플릿입니다.
//
// 실제 Lit 동작은 URP의 내장 Lit pass(include)를 그대로 쓰는 방식으로 구성되어 있으며,
// 커스텀화를 원하면 URP LitInput/LitForwardPass 등의 소스를 복사해 프로젝트에서 관리하는 것을 권장합니다.

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

CBUFFER_START(UnityPerMaterial)
float4 _BaseColor;
float4 _BaseMap_ST;
float _Cutoff;
CBUFFER_END

TEXTURE2D(_BaseMap);
SAMPLER(sampler_BaseMap);

inline float2 TransformBaseUV(float2 uv)
{
    return uv * _BaseMap_ST.xy + _BaseMap_ST.zw;
}

#endif


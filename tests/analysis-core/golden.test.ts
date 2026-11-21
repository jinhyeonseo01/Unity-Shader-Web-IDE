// Golden cases for go-to-definition / hover / variant behaviour (plan §6.1).
// Phase 3 turns each `todo` into a real assertion against the binder and
// type checker. Line numbers refer to Unity 6000.6.8f1 / URP·Core 17.6.0.

import { test } from "node:test";

const GOLDEN: Array<{ name: string; input: string; expected: string }> = [
  { name: "function call -> definition", input: "LitForwardPass.hlsl: InitializeStandardLitSurfaceData(", expected: "<URP>/Shaders/LitInput.hlsl:248 (single)" },
  { name: "texture declared by macro", input: "LitInput.hlsl:250 _BaseMap", expected: "<URP>/ShaderLibrary/SurfaceInput.hlsl:10 TEXTURE2D(_BaseMap) invocation" },
  { name: "macro name", input: "TEXTURE2D_ARGS", expected: "its #define" },
  { name: "struct field", input: "inputData.positionWS", expected: "<URP>/ShaderLibrary/Input.hlsl InputData.positionWS" },
  { name: "semantic field", input: "input.positionOS (Attributes, : POSITION)", expected: "the pass file's Attributes field" },
  { name: "overload by arity", input: "GetMainLight(shadowCoord)", expected: "<URP>/ShaderLibrary/RealtimeLights.hlsl:121 (single)" },
  { name: "overload by variant", input: "DistanceAttenuation(...) call", expected: "default profile -> RealtimeLights.hlsl:58; UNITY_PLATFORM_META_QUEST -> :56" },
  { name: "real alias", input: "hover on a real3 variable", expected: "half3 (Common.hlsl:158, mobile) or float3 (:178, desktop)" },
  { name: "object method", input: "hover on _BaseMap.Sample(...)", expected: "float4 Texture2D<float4>::Sample(SamplerState, float2)" },
  { name: "swizzle type", input: "color.rgb", expected: "half3 / float3 from the base type" },
  { name: "include literal", input: '#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"', expected: "<URP>/ShaderLibrary/Core.hlsl" },
  { name: "inactive branch", input: "identifier inside an inactive branch", expected: "dimmed; definition only under a profile that enables the branch" },
  { name: "REAL_IS_HALF desktop", input: "Common.hlsl:140 #if REAL_IS_HALF (d3d)", expected: "inactive; real -> float (Common.hlsl:178)" },
  { name: "REAL_IS_HALF mobile", input: "Common.hlsl:140 #if REAL_IS_HALF (gles3)", expected: "active; real -> half (Common.hlsl:158)" },
  { name: "SHADERPASS comparison", input: "#if (SHADERPASS == SHADERPASS_MOTION_VECTORS ...)", expected: "decided by the pass's #define SHADERPASS" },
  { name: "keyword group exclusivity", input: "multi_compile _ A B", expected: "A and B never enabled together; '_' disables both" },
  { name: "other variant", input: "go to a definition that exists only in another variant", expected: "'defined in another variant' notice with the required keywords" },
];

for (const g of GOLDEN) {
  test.todo(`golden: ${g.name} — ${g.input} => ${g.expected}`);
}

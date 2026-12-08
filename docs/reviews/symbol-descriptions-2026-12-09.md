# 심볼 설명 — 목록과 초안 (2026-12-09)

계획 §9 8번. 설명은 영어 1~3문장이고 원문 문장을 옮기지 않고 새로 썼다. **검수한 글만** `src/data/symbol-descriptions.json`에 넣는다.

## 검수 방법
- "판정" 칸에 `o`(그대로), `x`(뺌), 또는 고친 문장을 적는다. 표를 고치지 않고 말로 알려 줘도 된다.
- "확인할 점"은 코드만으로 다 확인하지 못했거나 해석이 들어간 부분이다.
- 설명 근거는 정의 코드다. "매뉴얼" 링크는 그 이름이 나온 쪽이며, 문장을 그 쪽 내용과 대조한 것은 아니다.

## 모은 범위
- Unity 6000.6 매뉴얼(docs.unity.com): 셰이더 작성(URP·ShaderLab·Built-in 예제), 키워드, GPU instancing, stereo 렌더링. 심볼 페이지가 있는 이름 103개.
- 나머지 97개: 외부 문서에서 못 찾은 URP·Core 심볼을 사용 파일 수 순으로 채움("소스 코드").
- HLSL 문서: 내장 함수는 소스에 정의가 없어 심볼 페이지가 없으므로 모으지 않았다.
- 스크립팅 레퍼런스(C# API), URP·Core 패키지 문서(docs.unity3d.com/Packages)는 아직 훑지 않았다.

## 1차 묶음 (48개)

| 이름 | 설명 초안 | 근거 | 확인할 점 | 판정 |
|---|---|---|---|---|
| `TEXTURE2D` | Declares a 2D texture in a platform-independent way. Pair it with SAMPLER and read it with SAMPLE_TEXTURE2D. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/unlit-texture) |  | |
| `SAMPLER` | Declares a sampler state in a platform-independent way, for use with the SAMPLE_TEXTURE macros. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/unlit-texture) |  | |
| `SAMPLE_TEXTURE2D` | Samples a 2D texture with the given sampler at a UV coordinate. URP's definition also applies the global mip bias. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/unlit-texture) |  | |
| `CBUFFER_START` | Opens a constant buffer in a platform-independent way; close it with CBUFFER_END. Material properties go in a buffer named UnityPerMaterial for SRP Batcher compatibility. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/unlit-color) |  | |
| `CBUFFER_END` | Closes the constant buffer opened with CBUFFER_START. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/unlit-color) |  | |
| `TRANSFORM_TEX` | Applies a texture's tiling and offset, read from the &lt;name&gt;_ST property, to a UV coordinate. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/unlit-texture) |  | |
| `VertexPositionInputs` | Holds one vertex position in world, view, homogeneous clip and normalized device coordinate space. GetVertexPositionInputs fills it. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `GetVertexPositionInputs` | Transforms an object-space position into world, view, clip and normalized device coordinate space and returns them as VertexPositionInputs. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `VertexNormalInputs` | Holds the world-space tangent, bitangent and normal of a vertex. GetVertexNormalInputs fills it. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/transformations) |  | |
| `GetVertexNormalInputs` | Returns the world-space normal, tangent and bitangent for an object-space normal and optional tangent. Without a tangent, the tangent and bitangent are fixed axes. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/transformations) |  | |
| `TransformObjectToHClip` | Transforms an object-space position to homogeneous clip space, typically for the SV_POSITION output of a vertex shader. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `TransformObjectToWorldNormal` | Transforms an object-space normal to world space, accounting for non-uniform scale unless uniform scaling is assumed. The result is normalized by default. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/unlit-normals) |  | |
| `GetCameraPositionWS` | Returns the world-space position of the camera. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/camera) |  | |
| `GetViewForwardDir` | Returns the forward direction of the current view in world space. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/camera) |  | |
| `IsPerspectiveProjection` | Returns true when the current view uses a perspective projection and false when it is orthographic. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/camera) | Meta Quest 분기는 설명에서 뺌 | |
| `GetWorldSpaceNormalizeViewDir` | Returns the normalized world-space direction from a position toward the viewer, for both perspective and orthographic cameras. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/transformations) |  | |
| `GetScaledScreenParams` | Returns the screen parameters of the render target after render scaling: width and height in x and y, and 1 + 1/width and 1 + 1/height in z and w. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/camera) | z·w 의미는 사용 코드(zw - 1.0)와 Unity 관례에 근거 | |
| `GetNormalizedScreenSpaceUV` | Converts a pixel position, such as SV_POSITION in a fragment shader, to a 0–1 screen UV, adjusted for the render target orientation. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/transformations) |  | |
| `TransformScreenUV` | Flips the vertical screen coordinate on platforms where UVs start at the top, using the current render target scale and bias. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/camera) |  | |
| `ComputeWorldSpacePosition` | Reconstructs a world-space position with an inverse view-projection matrix, either from screen coordinates and device depth or from a clip-space position. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/reconstruct-world-position) |  | |
| `LinearDepthToEyeDepth` | Converts a depth value that is already linear between the near and far planes, as with an orthographic camera, to eye-space depth. For perspective depth use LinearEyeDepth. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/camera) | "orthographic" 언급은 소스 주석에는 없는 해석 | |
| `SampleSceneDepth` | Reads the camera depth texture at a screen UV and returns the raw device depth. Declared in DeclareDepthTexture.hlsl. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/reconstruct-world-position) |  | |
| `UNITY_REVERSED_Z` | Defined by platform headers whose depth buffer is reversed, so the near plane maps to 1 and the far plane to 0. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/reconstruct-world-position) |  | |
| `UNITY_NEAR_CLIP_VALUE` | The clip-space depth of the near plane on the target graphics API, for example 1 on Direct3D 11 and -1 on OpenGL Core. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/reconstruct-world-position) |  | |
| `UNITY_MATRIX_I_VP` | The inverse of the view-projection matrix; transforms clip space back to world space. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/writing-shaders-urp/reconstruct-world-position) |  | |
| `InputData` | Per-pixel geometry and lighting inputs, such as position, normal, view direction, shadow coordinate and baked lighting, passed to URP's lighting functions. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/shader-keywords-macros) |  | |
| `GetMainLight` | Returns the main directional light as a Light. Overloads that take a shadow coordinate also fill in its shadow attenuation. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `GetAdditionalLight` | Returns the additional light for a light loop index at a world position. Overloads that take a shadow mask also compute the light's shadow attenuation. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/lighting) |  | |
| `GetAdditionalLightsCount` | Returns the number of additional lights that affect the object. Returns 0 with the cluster light loop, where LIGHT_LOOP_BEGIN walks the lights instead. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/lighting) |  | |
| `LIGHT_LOOP_BEGIN` | Opens a loop over the additional lights and declares lightIndex; close it with LIGHT_LOOP_END. The cluster variant ignores the count and needs a variable named inputData in scope. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/shader-keywords-macros) |  | |
| `LightingLambert` | Computes Lambert diffuse lighting. The URP function returns the light color scaled by N·L; the Built-in version is the surface shader lighting model of the same name. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/lighting) | 페이지 하나에 두 패키지 정의가 있음 | |
| `TransformWorldToShadowCoord` | Converts a world-space position to a main light shadow coordinate, selecting the shadow cascade, or to screen coordinates when screen-space shadows are used. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `GetShadowCoord` | Returns the main light shadow coordinate for a vertex from its VertexPositionInputs. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `MainLightRealtimeShadow` | Samples the main light's realtime shadow at a shadow coordinate: 1 is fully lit and 0 fully shadowed. Returns 1 when main light shadows are off. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `AdditionalLightRealtimeShadow` | Samples an additional light's realtime shadow at a world position: 1 is lit and 0 shadowed. Returns 1 when additional light shadows are off. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) |  | |
| `ApplyShadowBias` | Offsets a world-space position by the shadow depth bias and normal bias to reduce shadow acne. Used in shadow caster passes. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/shadows) | "shadow acne"는 일반 지식 | |
| `AmbientOcclusionFactor` | Holds the ambient occlusion factors for indirect and for direct lighting. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/lighting) |  | |
| `GetScreenSpaceAmbientOcclusion` | Returns the screen-space ambient occlusion at a screen UV as an AmbientOcclusionFactor. Both factors are 1 when the effect is off or the surface is transparent. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/lighting) | DEBUG_DISPLAY 분기는 설명에서 뺌 | |
| `SampleSH` | Evaluates the ambient probe (spherical harmonics) for a world-space normal. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/indirect-lighting) |  | |
| `GlobalIllumination` | Computes URP's indirect lighting from baked diffuse light and environment reflections for the given BRDF data, including clear coat. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/indirect-lighting) | 긴 함수라 앞부분만 확인 | |
| `GlossyEnvironmentReflection` | Returns the environment specular reflection for a reflection vector and perceptual roughness, from screen-space reflections or reflection probes, with occlusion applied. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/indirect-lighting) | 긴 함수라 앞부분만 확인 | |
| `EvaluateAdaptiveProbeVolume` | Evaluates baked diffuse lighting from Adaptive Probe Volumes for a surface normal. Some overloads also return lighting for the back face. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom-shaders-urp/use-built-in-shader-methods/indirect-lighting) | 오버로드 12개 중 2개만 확인 | |
| `UNITY_VERTEX_INPUT_INSTANCE_ID` | Add to a vertex input or output struct to declare the instance ID used by GPU instancing. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/xr/graphics/stereo-rendering/single-pass-instancing) |  | |
| `UNITY_SETUP_INSTANCE_ID` | Call at the start of a shader stage to set up the current instance ID from the input, so per-instance data can be read. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/xr/graphics/stereo-rendering/single-pass-instancing) |  | |
| `UNITY_TRANSFER_INSTANCE_ID` | Copies the instance ID from the input struct to the output struct for the next stage. Expands to nothing when instancing is off. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |  | |
| `UNITY_VERTEX_OUTPUT_STEREO` | Add to a vertex output struct to declare the data that single-pass stereo rendering needs to pick the eye. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/xr/graphics/stereo-rendering/single-pass-instancing) |  | |
| `UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | Call in the vertex shader to fill the stereo eye data of the output struct. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/xr/graphics/stereo-rendering/single-pass-instancing) |  | |
| `UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | Call at the start of a later stage, such as the fragment shader, to set the current stereo eye index from its input. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/xr/graphics/stereo-rendering/single-pass-instancing) |  | |

## 2차 묶음 (51개)

| 이름 | 설명 초안 | 근거 | 확인할 점 | 판정 |
|---|---|---|---|---|
| `UNITY_UV_STARTS_AT_TOP` | Defined on graphics APIs where texture coordinates start at the top of the image, such as Direct3D. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-platform-differences) |  | |
| `UnityObjectToClipPos` | Built-in pipeline function that transforms an object-space position to homogeneous clip space. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |  | |
| `Luminance` | Returns the perceived brightness of a linear RGB color using Rec. 709 weights. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `UNITY_BRANCH` | Asks the compiler to use real dynamic branching for the following if statement, on platforms that support the attribute. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |  | |
| `UNITY_INITIALIZE_OUTPUT` | Zero-initializes a struct variable of the given type. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-platform-differences) | Built-in 정의만 있음 | |
| `LinearEyeDepth` | Converts a perspective depth buffer value to linear eye-space depth. It does not work with orthographic projection. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `UnityGI` | Built-in pipeline struct that holds the direct light and the indirect lighting passed to lighting functions. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) |  | |
| `DecodeHDR` | Decodes an HDR value stored in a texture. The Built-in version handles dLDR and RGBM using decode instructions. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/writing-shader-change-properties/material-properties-texture-properties) | Bloom.shader에 같은 이름의 지역 함수가 있어 페이지에 함께 나옴 | |
| `UnityGIInput` | Built-in pipeline struct with the inputs for global illumination, such as the pixel light, world position, view direction, attenuation, ambient and lightmap UVs. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) |  | |
| `UNITY_FLATTEN` | Asks the compiler to evaluate both sides of the following if statement instead of branching, on platforms that support the attribute. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |  | |
| `UNITY_LOOP` | Asks the compiler to keep the following loop as a real loop rather than unrolling it, on platforms that support the attribute. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |  | |
| `UnityGlobalIllumination` | Built-in pipeline function that computes indirect lighting into a UnityGI. The overload with glossy environment data also computes indirect specular. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) |  | |
| `DecodeLightmap` | Decodes a lightmap texel according to the platform's lightmap encoding (RGBM, double LDR or full HDR). | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `SHADOW_COORDS` | Declares the shadow coordinate member of an interpolator struct. It expands to nothing when shadows are not used. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) | URP의 같은 이름 매크로(2D 라이팅)는 다른 용도 | |
| `SurfaceOutputStandard` | Output struct of a Built-in surface shader that uses the Standard (metallic) lighting model. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shaders-output) |  | |
| `UNITY_APPLY_FOG` | Built-in macro that blends a color toward the scene fog color using the fog coordinate. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) |  | |
| `UNITY_APPLY_FOG_COLOR` | Built-in macro that blends a color toward a given fog color using the fog coordinate. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) | 색인에 보이는 정의는 fog가 꺼진 빈 정의 | |
| `UNITY_HW_SUPPORTS_WAVE` | Defined when the target platform or device supports wave intrinsics. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/writing-shader-tags/sl-shader-compile-targets) |  | |
| `UNITY_TRANSFER_FOG` | Built-in macro that computes the fog coordinate in the vertex shader and stores it in the output struct. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) | 색인에 보이는 정의는 빈 정의 | |
| `UnityObjectToWorldNormal` | Built-in pipeline function that transforms an object-space normal to world space, accounting for non-uniform scale. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/environment-reflections) |  | |
| `SHADOW_ATTENUATION` | Built-in macro that returns the shadow attenuation in the fragment shader. It is 1 when shadows are not used. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) |  | |
| `SHADOW_CASTER_FRAGMENT` | Built-in macro that writes the output of a shadow caster fragment shader. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/shadow-casting) |  | |
| `ShadeSH9` | Built-in function that evaluates spherical harmonics ambient lighting for a normalized world-space normal, in the active color space. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) |  | |
| `TRANSFER_SHADOW` | Built-in macro that computes the shadow coordinate in the vertex shader. It expands to nothing when shadows are not used. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) |  | |
| `UNITY_DECLARE_TEX2D` | Built-in macro that declares a 2D texture together with its sampler. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |  | |
| `UNITY_DEFINE_INSTANCED_PROP` | Declares a per-instance property inside an instancing buffer. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |  | |
| `UNITY_FOG_COORDS` | Built-in macro that declares the fog coordinate member of an interpolator struct. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) | 색인에 보이는 정의는 빈 정의 | |
| `UNITY_INSTANCING_BUFFER_END` | Closes the per-instance property block opened with UNITY_INSTANCING_BUFFER_START. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |  | |
| `UNITY_INSTANCING_BUFFER_START` | Opens a named constant buffer for per-instance properties; declare each one with UNITY_DEFINE_INSTANCED_PROP. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |  | |
| `UnityObjectToViewPos` | Built-in pipeline function that transforms an object-space position to view space. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `UnpackNormal` | Decodes a normal sampled from a normal map into a vector, according to the platform's normal map encoding. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/environment-reflections) | URP의 deprecated GBuffer용 UnpackNormal도 같은 페이지에 있음 | |
| `ComputeScreenPos` | Converts a clip-space position to screen-space coordinates that still need the divide by w. In URP it is deprecated; use the normalized device coordinates from GetVertexPositionInputs. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `DecodeFloatRG` | Reconstructs a float in the 0–1 range from two 8-bit channels written by EncodeFloatRG. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `DecodeViewNormalStereo` | Reconstructs a view-space normal from its two-component stereographic encoding. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `EncodeFloatRG` | Packs a float in the 0 to just under 1 range into two 8-bit channels. A value of exactly 1 is not encoded correctly. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `EncodeViewNormalStereo` | Encodes a view-space normal into two components with a stereographic projection. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `LightingStandard` | Built-in surface shader lighting function for the Standard (metallic) model. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-examples/global-illumination) |  | |
| `LightingStandard_GI` | Built-in function that fills the global illumination terms for the Standard surface shader lighting model. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-examples/global-illumination) |  | |
| `Linear01Depth` | Converts a perspective depth buffer value to linear depth from 0 at the camera to 1 at the far plane. It does not work with orthographic projection. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `SurfaceOutput` | Output struct of a Built-in surface shader that uses the Lambert or Blinn-Phong lighting models. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface) |  | |
| `SurfaceOutputStandardSpecular` | Output struct of a Built-in surface shader that uses the Standard specular lighting model. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shaders-output) |  | |
| `UNITY_ACCESS_INSTANCED_PROP` | Reads a per-instance property for the current instance. Without instancing it reads the plain variable. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |  | |
| `UNITY_CAN_COMPILE_TESSELLATION` | Defined when the target can compile hull and domain shaders. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |  | |
| `UNITY_COMPILER_CG` | Marks that the shader is being processed by the Cg compiler path used for surface shader analysis. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) | 정의 위치 주석이 길어 해석 확인 필요 | |
| `UNITY_DECLARE_TEX2D_NOSAMPLER` | Built-in macro that declares a 2D texture without a sampler of its own, to be sampled with another texture's sampler. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |  | |
| `UNITY_MATRIX_MV` | The model-view matrix, transforming object space to view space. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `UNITY_NO_LINEAR_COLORSPACE` | Defined on platforms that do not support the linear color space. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |  | |
| `UNITY_PROJ_COORD` | Built-in macro that passes a coordinate in the form projective texture sampling expects on the platform. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |  | |
| `UNITY_SAMPLE_TEX2D` | Built-in macro that samples a texture declared with UNITY_DECLARE_TEX2D using its own sampler. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |  | |
| `UNITY_SAMPLE_TEX2D_SAMPLER` | Built-in macro that samples a 2D texture with the sampler of another texture. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |  | |
| `UNITY_USE_RGBA_FOR_POINT_SHADOWS` | Defined when point light shadow maps are stored in an RGBA color format. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |  | |

## 3차 묶음 (51개)

| 이름 | 설명 초안 | 근거 | 확인할 점 | 판정 |
|---|---|---|---|---|
| `UnityGI_Base` | Built-in function that computes the direct light and indirect diffuse part of global illumination, including baked lighting. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) | 긴 함수라 앞부분만 확인 | |
| `UnityWorldSpaceViewDir` | Built-in function returning the world-space vector from a position toward the camera. The result is not normalized. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/environment-reflections) |  | |
| `WorldSpaceLightDir` | Legacy Built-in function that returns the world-space light direction for an object-space position. Prefer UnityWorldSpaceLightDir. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `WorldSpaceViewDir` | Legacy Built-in function that returns the world-space view direction for an object-space position. Prefer UnityWorldSpaceViewDir. | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |  | |
| `Varyings` | Conventional name for the struct passed from the vertex shader to the next stage. Each pass declares its own members. | 소스 코드 |  | |
| `Attributes` | Conventional name for the vertex shader input struct. Each pass declares its own members. | 소스 코드 |  | |
| `SurfaceData` | URP struct describing a surface's material: albedo, specular, metallic, smoothness, tangent-space normal, emission, occlusion, alpha and clear coat values. | 소스 코드 | clear coat 필드는 코드 앞부분 밖 | |
| `TEXTURE2D_X` | Declares a screen-space texture that may be a texture array in single-pass stereo rendering, and a plain 2D texture otherwise. | 소스 코드 |  | |
| `SAMPLE_TEXTURE2D_X` | Samples a texture declared with TEXTURE2D_X, selecting the slice for the current eye when it is an array. | 소스 코드 |  | |
| `NormalizeNormalPerPixel` | Renormalizes an interpolated world-space normal in the fragment shader. | 소스 코드 |  | |
| `UnityStereoTransformScreenSpaceTex` | Adjusts a screen-space UV for stereo rendering. In URP it returns the UV unchanged. | 소스 코드 |  | |
| `InitializeInputData` | Fills the InputData struct of a pass from its interpolators before lighting. Each pass has its own version. | 소스 코드 |  | |
| `USE_APV_PROBE_OCCLUSION` | Enables probe occlusion data in Adaptive Probe Volume sampling. | 소스 코드 |  | |
| `SAMPLE_TEXTURE2D_LOD` | Samples a 2D texture at an explicit mip level. | 소스 코드 |  | |
| `TEXTURE2D_ARGS` | Passes a texture and its sampler as two arguments to a function declared with TEXTURE2D_PARAM. | 소스 코드 |  | |
| `MAIN_LIGHT_CALCULATE_SHADOWS` | Defined when the current keywords require main light shadows to be calculated. | 소스 코드 |  | |
| `OUTPUT_SH4` | Writes the per-vertex spherical harmonics or probe lighting data to the vertex output. It does nothing for lightmapped variants. | 소스 코드 |  | |
| `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR` | Defined when the shadow coordinate is computed in the vertex shader and passed as an interpolator. | 소스 코드 |  | |
| `SafeNormalize` | Normalizes a vector without producing invalid values when its length is zero. | 소스 코드 |  | |
| `AlphaDiscard` | With alpha testing on, discards the pixel when alpha is below the cutoff plus offset; returns the alpha value. | 소스 코드 |  | |
| `Max3` | Returns the largest of three values; one overload takes the components of a float3. | 소스 코드 |  | |
| `LOAD_TEXTURE2D_X` | Reads a texel by integer pixel coordinate from a texture declared with TEXTURE2D_X. | 소스 코드 |  | |
| `UNITY_STEREO_INSTANCING_ENABLED` | Defined when single-pass instanced stereo rendering is active. | 소스 코드 |  | |
| `SAMPLE_TEXTURE2D_X_LOD` | Samples a texture declared with TEXTURE2D_X at an explicit mip level. | 소스 코드 |  | |
| `TEXTURE2D_ARRAY` | Declares a 2D texture array in a platform-independent way. | 소스 코드 |  | |
| `MixFog` | Blends a fragment color toward the scene fog color by the fog factor. | 소스 코드 |  | |
| `PositivePow` | Raises the absolute value of the base to a power, avoiding warnings and invalid results for negative bases. | 소스 코드 |  | |
| `SAMPLE_GI` | Samples baked or screen-space indirect diffuse lighting. Which source and arguments it uses depends on the lightmap and probe keywords. | 소스 코드 |  | |
| `TEXTURECUBE` | Declares a cube map texture in a platform-independent way. | 소스 코드 |  | |
| `UNITY_STEREO_MULTIVIEW_ENABLED` | Defined when multiview stereo rendering is active. | 소스 코드 |  | |
| `DECLARE_LIGHTMAP_OR_SH` | Declares an interpolator holding either a lightmap UV or per-vertex spherical harmonics, depending on whether lightmaps are on. | 소스 코드 |  | |
| `Light` | URP struct describing one light at a surface point: direction, color, distance attenuation, shadow attenuation and layer mask. | 소스 코드 |  | |
| `UNITY_MATRIX_M` | The model matrix, transforming object space to world space. Instancing variants redefine it per instance. | 소스 코드 |  | |
| `USING_STEREO_MATRICES` | Defined when the shader reads per-eye view and projection matrices. | 소스 코드 |  | |
| `BRDFData` | URP struct with the precomputed material terms used by its BRDF, such as diffuse and specular color, reflectivity and roughness values. | 소스 코드 |  | |
| `GBufferFragOutput` | Fragment output struct of URP's G-buffer pass, one member per render target. | 소스 코드 |  | |
| `GetFullScreenTriangleVertexPosition` | Returns the clip-space position of a full-screen triangle vertex from its vertex ID. | 소스 코드 |  | |
| `OutputAlpha` | Returns the alpha to write: the given alpha for transparent surfaces, otherwise 1, except that alpha-tested surfaces keep it when alpha-to-mask is available. | 소스 코드 |  | |
| `SAMPLER_CMP` | Declares a comparison sampler, used for example for shadow map sampling. | 소스 코드 |  | |
| `TEXTURE2D_PARAM` | Declares a texture and sampler pair as function parameters; pass them with TEXTURE2D_ARGS. | 소스 코드 |  | |
| `TEXTURE3D` | Declares a 3D texture in a platform-independent way. | 소스 코드 |  | |
| `TEXTURECUBE_ARRAY` | Declares a cube map array in a platform-independent way. | 소스 코드 |  | |
| `UNITY_DOTS_INSTANCING_ENABLED` | Defined when DOTS instancing is active for the variant. | 소스 코드 |  | |
| `AlphaModulate` | With the alpha modulate blend mode, fades the albedo toward white as alpha decreases; otherwise returns it unchanged. | 소스 코드 |  | |
| `FLT_MAX` | Largest finite 32-bit floating-point value. | 소스 코드 |  | |
| `GetParticleVertexPositionInputs` | Like GetVertexPositionInputs, but applies the per-particle transform when particle instancing is on. | 소스 코드 |  | |
| `InitializeInputDataFog` | Returns the fog factor for InputData, computing it per pixel from the world position or using the value from the vertex shader. | 소스 코드 | 함수 앞부분만 확인 | |
| `IsSurfaceTypeTransparent` | Returns true for a transparent surface, either from a surface type value or from the material's keyword. | 소스 코드 |  | |
| `OUTPUT_LIGHTMAP_UV` | Applies the lightmap scale and offset to the lightmap UV. It does nothing when lightmaps are off. | 소스 코드 |  | |
| `SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | Marks that the variant supports foveated rendering with non-uniform rasterization. | 소스 코드 |  | |
| `UNITY_PARTICLE_INSTANCING_ENABLED` | Defined when particle system GPU instancing is active. | 소스 코드 |  | |

## 4차 묶음 (50개)

| 이름 | 설명 초안 | 근거 | 확인할 점 | 판정 |
|---|---|---|---|---|
| `UNITY_UNROLL` | Asks the compiler to unroll the following loop, on platforms that support the attribute. | 소스 코드 |  | |
| `GetFullScreenTriangleTexCoord` | Returns the UV of a full-screen triangle vertex from its vertex ID, respecting the platform's UV origin. | 소스 코드 |  | |
| `GetParticleVertexNormalInputs` | Like GetVertexNormalInputs, but applies the per-particle transform when particle instancing is on. | 소스 코드 |  | |
| `ParticleParams` | URP particle shaders' struct that gathers per-pixel particle values such as position, vertex color, base color and UVs. | 소스 코드 |  | |
| `SampleAlbedoAlpha` | Samples a base map and returns its color and alpha. | 소스 코드 |  | |
| `TWO_PI` | The constant 2π. | 소스 코드 |  | |
| `ZERO_INITIALIZE` | Zero-initializes a variable of an arbitrary type in a platform-independent way. | 소스 코드 |  | |
| `COORD_TEXTURE2D_X` | Builds the integer coordinate for a TEXTURE2D_X texture, adding the slice index when it is an array. | 소스 코드 |  | |
| `GetParticleTexcoords` | Computes particle UVs, including flipbook animation frames and blending when particle instancing is on. | 소스 코드 | 긴 함수라 앞부분만 확인 | |
| `InitializeBakedGIData` | Fills the baked lighting and shadow mask fields of InputData from lightmaps, probes or screen-space irradiance. Each pass has its own version. | 소스 코드 |  | |
| `Min3` | Returns the smallest of three values; one overload takes the components of a float3. | 소스 코드 | float3 오버로드는 Max3 기준으로 추정 | |
| `PARTICLES_EDITOR_META_PASS` | Marks particle passes used only by the editor, such as scene selection and picking, which need fewer interpolators. | 소스 코드 | 용도는 정의 위치로 추정 | |
| `PackGBuffersSurfaceData` | Packs SurfaceData, InputData and the global illumination color into URP's G-buffer outputs. | 소스 코드 |  | |
| `RW_TEXTURE2D_X` | Declares a read-write screen-space texture that may be an array in single-pass stereo rendering. | 소스 코드 |  | |
| `SAMPLE_SHADOWMASK` | Returns the baked shadow mask value, from the lightmap shadow mask or probe occlusion, or fully lit when there is none. | 소스 코드 |  | |
| `UNITY_INSTANCING_ENABLED` | Defined when GPU instancing is active for the variant. | 소스 코드 |  | |
| `UNITY_MATRIX_VP` | The view-projection matrix, transforming world space to clip space. | 소스 코드 |  | |
| `VaryingsParticle` | Struct passed from the vertex to the fragment shader in URP particle shaders. | 소스 코드 |  | |
| `VertexLighting` | Accumulates diffuse lighting from additional lights per vertex when per-vertex additional lights are enabled; otherwise returns black. | 소스 코드 |  | |
| `AttributesParticle` | Vertex input struct of URP particle shaders. | 소스 코드 |  | |
| `COMMON_2D_INPUTS` | Declares the common vertex input members of URP 2D shaders: position, UV, normal and instance ID. | 소스 코드 |  | |
| `COMMON_2D_OUTPUTS` | Declares the common vertex output members of URP 2D shaders. | 소스 코드 |  | |
| `ClampAndScaleUVForBilinear` | Clamps a UV so bilinear filtering stays inside the rendered area and scales it for dynamic resolution. | 소스 코드 |  | |
| `GBUFFER_FEATURE_RENDERING_LAYERS` | Defined when the G-buffer layout includes a rendering layers target. | 소스 코드 |  | |
| `GBUFFER_FEATURE_SHADOWMASK` | Defined when the G-buffer layout includes a shadow mask target. | 소스 코드 |  | |
| `GetParticleColor` | Returns the particle color, combined with per-instance particle color when particle instancing is on. | 소스 코드 |  | |
| `GetRank` | Returns the rank stored in bits 8 to 15 of a patch counter set. | 소스 코드 |  | |
| `HALF_MIN` | Smallest positive normal value of the half type, 2^-14. | 소스 코드 |  | |
| `LOAD_TEXTURE2D_X_LOD` | Reads a texel at an explicit mip level from a texture declared with TEXTURE2D_X. | 소스 코드 |  | |
| `LowBiasHash32` | Hashes a 32-bit unsigned integer, with an optional seed, using a low-bias integer hash. | 소스 코드 |  | |
| `PatchGeometry` | Struct holding a position and a normal, used by the patch utilities. | 소스 코드 | 용도 확인 필요 | |
| `PerceptualRoughnessToRoughness` | Squares perceptual roughness to get the roughness used by the BRDF. | 소스 코드 |  | |
| `SCENESELECTIONPASS` | Marks the pass that renders objects for selection highlighting in the editor. | 소스 코드 | 용도는 정의 위치로 추정 | |
| `SampleSHPixel` | Completes spherical harmonics ambient lighting in the fragment shader; how much is computed there depends on the SH evaluation mode. | 소스 코드 |  | |
| `TEXTURE2D_X_HALF` | Half-precision variant of TEXTURE2D_X. | 소스 코드 |  | |
| `TYPED_TEXTURE2D_X` | Variant of TEXTURE2D_X with an explicit element type. | 소스 코드 |  | |
| `TransformWorldToHClip` | Transforms a world-space position to homogeneous clip space. | 소스 코드 |  | |
| `UNITY_MATRIX_I_V` | The inverse view matrix, transforming view space to world space. | 소스 코드 |  | |
| `UNITY_MATRIX_V` | The view matrix, transforming world space to view space. | 소스 코드 |  | |
| `USE_CLUSTER_LIGHT_LOOP` | 1 when additional lights are iterated through the light cluster, 0 when they are iterated per object. | 소스 코드 |  | |
| `UnityFlipSprite` | Flips a sprite vertex position horizontally or vertically by the given signs. | 소스 코드 |  | |
| `Aabb` | Axis-aligned bounding box defined by its minimum and maximum corners. | 소스 코드 |  | |
| `GrowAabb` | Expands a bounding box so that it contains a point or another box. | 소스 코드 |  | |
| `MaterialEntry` | Struct describing one material in a material pool: texture indices, flags and UV scales and offsets. | 소스 코드 |  | |
| `STP_16BIT` | Selects the 16-bit precision path of Spatial-Temporal Post-processing (STP). | 소스 코드 |  | |
| `STP_32BIT` | Selects the 32-bit precision path of Spatial-Temporal Post-processing (STP). | 소스 코드 |  | |
| `UINT_MAX` | Largest 32-bit unsigned integer value. | 소스 코드 |  | |
| `UNITY_RAW_FAR_CLIP_VALUE` | Device depth of the far plane on the target graphics API, for values that skip projection matrix conversion. | 소스 코드 |  | |
| `UnityBuildTexture2DStructNoScaleNoTexelSize` | Builds a UnityTexture2D from a texture and its sampler, with identity scale and offset and no texel size. | 소스 코드 |  | |
| `UnityTexture2D` | Struct bundling a 2D texture, sampler state, texel size, scale and offset and HDR decode values, with sampling methods. | 소스 코드 |  | |

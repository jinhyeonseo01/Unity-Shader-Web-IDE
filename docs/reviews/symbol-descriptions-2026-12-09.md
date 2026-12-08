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

## 남은 대상 (152개, 설명 미작성)

| 이름 | 종류 | 패키지 | 사용 파일 | 근거 |
|---|---|---|---|---|
| `UNITY_UV_STARTS_AT_TOP` | macro | Core, Built-in | 16 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-platform-differences) |
| `UnityObjectToClipPos` | function | Built-in | 14 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |
| `Luminance` | function | Core, Built-in | 11 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `UNITY_BRANCH` | macro | Core, Built-in | 11 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UNITY_INITIALIZE_OUTPUT` | macro | Built-in | 9 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-platform-differences) |
| `LinearEyeDepth` | function | Core, Built-in | 8 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `UnityGI` | struct | Built-in | 6 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) |
| `DecodeHDR` | function | URP, Built-in | 5 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/writing-shader-change-properties/material-properties-texture-properties) |
| `UnityGIInput` | struct | Built-in | 5 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) |
| `UNITY_FLATTEN` | macro | Core, Built-in | 4 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UNITY_LOOP` | macro | Core, Built-in | 4 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UnityGlobalIllumination` | function | Built-in | 4 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) |
| `DecodeLightmap` | function | Core, Built-in | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `SHADOW_COORDS` | macro | URP, Built-in | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) |
| `SurfaceOutputStandard` | struct | Built-in | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shaders-output) |
| `UNITY_APPLY_FOG` | macro | Built-in | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) |
| `UNITY_APPLY_FOG_COLOR` | macro | Built-in | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) |
| `UNITY_HW_SUPPORTS_WAVE` | macro | Core | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/writing-shader-tags/sl-shader-compile-targets) |
| `UNITY_TRANSFER_FOG` | macro | Built-in | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) |
| `UnityObjectToWorldNormal` | function | Built-in | 3 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/environment-reflections) |
| `SHADOW_ATTENUATION` | macro | Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) |
| `SHADOW_CASTER_FRAGMENT` | macro | Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/shadow-casting) |
| `ShadeSH9` | function | Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) |
| `TRANSFER_SHADOW` | macro | Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/receive-shadows) |
| `UNITY_DECLARE_TEX2D` | macro | Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |
| `UNITY_DEFINE_INSTANCED_PROP` | macro | Core, Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |
| `UNITY_FOG_COORDS` | macro | Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/fog) |
| `UNITY_INSTANCING_BUFFER_END` | macro | Core, Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |
| `UNITY_INSTANCING_BUFFER_START` | macro | Core, Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |
| `UnityObjectToViewPos` | function | Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `UnpackNormal` | function | URP, Core, Built-in | 2 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/environment-reflections) |
| `ComputeScreenPos` | function | URP, Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `DecodeFloatRG` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `DecodeViewNormalStereo` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `EncodeFloatRG` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `EncodeViewNormalStereo` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `LightingStandard` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-examples/global-illumination) |
| `LightingStandard_GI` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-examples/global-illumination) |
| `Linear01Depth` | function | Core, Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `SurfaceOutput` | struct | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface) |
| `SurfaceOutputStandardSpecular` | struct | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shaders-output) |
| `UNITY_ACCESS_INSTANCED_PROP` | macro | Core, Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/analysis/graphics-performance-profiling/birp/gpu-instancing-shader/birp-shader-modifications) |
| `UNITY_CAN_COMPILE_TESSELLATION` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UNITY_COMPILER_CG` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UNITY_DECLARE_TEX2D_NOSAMPLER` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |
| `UNITY_MATRIX_MV` | macro | URP, Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `UNITY_NO_LINEAR_COLORSPACE` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UNITY_PROJ_COORD` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UNITY_SAMPLE_TEX2D` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |
| `UNITY_SAMPLE_TEX2D_SAMPLER` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/sl/writing-shader-writing-shader-programs-hlsl/sl-sampler-states) |
| `UNITY_USE_RGBA_FOR_POINT_SHADOWS` | macro | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-custom/shader-writing/shader-branching-built-in-macros/platform) |
| `UnityGI_Base` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/writing-surface/sl-surface-shader-lighting) |
| `UnityWorldSpaceViewDir` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/built-in-shader-examples/environment-reflections) |
| `WorldSpaceLightDir` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `WorldSpaceViewDir` | function | Built-in | 1 | [매뉴얼](https://docs.unity.com/en-us/engine/6000.6/manual/materials-and-shaders/shaders/writing-shaders-birp/use-built-in-shader-methods-birp/sl-builtin-functions) |
| `Varyings` | struct | URP, Core | 87 | 소스 코드 |
| `Attributes` | struct | URP, Core | 58 | 소스 코드 |
| `SurfaceData` | struct | URP | 29 | 소스 코드 |
| `TEXTURE2D_X` | macro | URP, Core | 28 | 소스 코드 |
| `SAMPLE_TEXTURE2D_X` | macro | URP, Core | 23 | 소스 코드 |
| `NormalizeNormalPerPixel` | function | URP | 22 | 소스 코드 |
| `UnityStereoTransformScreenSpaceTex` | macro | URP, Built-in | 22 | 소스 코드 |
| `InitializeInputData` | function | URP | 20 | 소스 코드 |
| `USE_APV_PROBE_OCCLUSION` | macro | Core | 19 | 소스 코드 |
| `SAMPLE_TEXTURE2D_LOD` | macro | Core | 18 | 소스 코드 |
| `TEXTURE2D_ARGS` | macro | Core | 17 | 소스 코드 |
| `MAIN_LIGHT_CALCULATE_SHADOWS` | macro | URP | 16 | 소스 코드 |
| `OUTPUT_SH4` | macro | URP | 16 | 소스 코드 |
| `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR` | macro | URP | 16 | 소스 코드 |
| `SafeNormalize` | function | Core | 16 | 소스 코드 |
| `AlphaDiscard` | function | URP | 15 | 소스 코드 |
| `Max3` | function | Core | 15 | 소스 코드 |
| `LOAD_TEXTURE2D_X` | macro | URP, Core | 14 | 소스 코드 |
| `UNITY_STEREO_INSTANCING_ENABLED` | macro | Core, Built-in | 14 | 소스 코드 |
| `SAMPLE_TEXTURE2D_X_LOD` | macro | URP, Core | 13 | 소스 코드 |
| `TEXTURE2D_ARRAY` | macro | Core | 13 | 소스 코드 |
| `MixFog` | function | URP | 12 | 소스 코드 |
| `PositivePow` | function | Core | 12 | 소스 코드 |
| `SAMPLE_GI` | macro | URP | 12 | 소스 코드 |
| `TEXTURECUBE` | macro | Core | 12 | 소스 코드 |
| `UNITY_STEREO_MULTIVIEW_ENABLED` | macro | URP, Built-in | 12 | 소스 코드 |
| `DECLARE_LIGHTMAP_OR_SH` | macro | URP | 11 | 소스 코드 |
| `Light` | struct | URP | 11 | 소스 코드 |
| `UNITY_MATRIX_M` | macro | URP, Core, Built-in | 11 | 소스 코드 |
| `USING_STEREO_MATRICES` | macro | URP, Core, Built-in | 11 | 소스 코드 |
| `BRDFData` | struct | URP | 10 | 소스 코드 |
| `GBufferFragOutput` | struct | URP | 10 | 소스 코드 |
| `GetFullScreenTriangleVertexPosition` | function | Core | 10 | 소스 코드 |
| `OutputAlpha` | function | URP | 10 | 소스 코드 |
| `SAMPLER_CMP` | macro | Core | 10 | 소스 코드 |
| `TEXTURE2D_PARAM` | macro | Core | 10 | 소스 코드 |
| `TEXTURE3D` | macro | Core | 10 | 소스 코드 |
| `TEXTURECUBE_ARRAY` | macro | Core | 10 | 소스 코드 |
| `UNITY_DOTS_INSTANCING_ENABLED` | macro | Core | 10 | 소스 코드 |
| `AlphaModulate` | function | URP | 9 | 소스 코드 |
| `FLT_MAX` | macro | Core | 9 | 소스 코드 |
| `GetParticleVertexPositionInputs` | function | URP | 9 | 소스 코드 |
| `InitializeInputDataFog` | function | URP | 9 | 소스 코드 |
| `IsSurfaceTypeTransparent` | function | URP | 9 | 소스 코드 |
| `OUTPUT_LIGHTMAP_UV` | macro | URP | 9 | 소스 코드 |
| `SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | macro | Core | 9 | 소스 코드 |
| `UNITY_PARTICLE_INSTANCING_ENABLED` | macro | Core, Built-in | 9 | 소스 코드 |
| `UNITY_UNROLL` | macro | Core, Built-in | 9 | 소스 코드 |
| `GetFullScreenTriangleTexCoord` | function | Core | 8 | 소스 코드 |
| `GetParticleVertexNormalInputs` | function | URP | 8 | 소스 코드 |
| `ParticleParams` | struct | URP | 8 | 소스 코드 |
| `SampleAlbedoAlpha` | function | URP | 8 | 소스 코드 |
| `TWO_PI` | macro | Core | 8 | 소스 코드 |
| `ZERO_INITIALIZE` | macro | Core | 8 | 소스 코드 |
| `COORD_TEXTURE2D_X` | macro | Core | 7 | 소스 코드 |
| `GetParticleTexcoords` | function | Core | 7 | 소스 코드 |
| `InitializeBakedGIData` | function | URP | 7 | 소스 코드 |
| `Min3` | function | Core | 7 | 소스 코드 |
| `PARTICLES_EDITOR_META_PASS` | macro | URP | 7 | 소스 코드 |
| `PackGBuffersSurfaceData` | function | URP | 7 | 소스 코드 |
| `RW_TEXTURE2D_X` | macro | Core | 7 | 소스 코드 |
| `SAMPLE_SHADOWMASK` | macro | URP | 7 | 소스 코드 |
| `UNITY_INSTANCING_ENABLED` | macro | Core, Built-in | 7 | 소스 코드 |
| `UNITY_MATRIX_VP` | macro | URP, Core, Built-in | 7 | 소스 코드 |
| `VaryingsParticle` | struct | URP | 7 | 소스 코드 |
| `VertexLighting` | function | URP | 7 | 소스 코드 |
| `AttributesParticle` | struct | URP | 6 | 소스 코드 |
| `COMMON_2D_INPUTS` | macro | URP | 6 | 소스 코드 |
| `COMMON_2D_OUTPUTS` | macro | URP | 6 | 소스 코드 |
| `ClampAndScaleUVForBilinear` | function | Core | 6 | 소스 코드 |
| `GBUFFER_FEATURE_RENDERING_LAYERS` | macro | URP | 6 | 소스 코드 |
| `GBUFFER_FEATURE_SHADOWMASK` | macro | URP | 6 | 소스 코드 |
| `GetParticleColor` | function | Core | 6 | 소스 코드 |
| `GetRank` | function | Core | 6 | 소스 코드 |
| `HALF_MIN` | macro | Core | 6 | 소스 코드 |
| `LOAD_TEXTURE2D_X_LOD` | macro | URP, Core | 6 | 소스 코드 |
| `LowBiasHash32` | function | Core | 6 | 소스 코드 |
| `PatchGeometry` | struct | Core | 6 | 소스 코드 |
| `PerceptualRoughnessToRoughness` | function | Core, Built-in | 6 | 소스 코드 |
| `SCENESELECTIONPASS` | macro | URP | 6 | 소스 코드 |
| `SampleSHPixel` | function | URP | 6 | 소스 코드 |
| `TEXTURE2D_X_HALF` | macro | URP, Core | 6 | 소스 코드 |
| `TYPED_TEXTURE2D_X` | macro | URP, Core | 6 | 소스 코드 |
| `TransformWorldToHClip` | function | Core | 6 | 소스 코드 |
| `UNITY_MATRIX_I_V` | macro | URP, Core, Built-in | 6 | 소스 코드 |
| `UNITY_MATRIX_V` | macro | URP, Core, Built-in | 6 | 소스 코드 |
| `USE_CLUSTER_LIGHT_LOOP` | macro | URP | 6 | 소스 코드 |
| `UnityFlipSprite` | function | URP, Built-in | 6 | 소스 코드 |
| `Aabb` | struct | Core | 5 | 소스 코드 |
| `GrowAabb` | function | Core | 5 | 소스 코드 |
| `MaterialEntry` | struct | Core | 5 | 소스 코드 |
| `STP_16BIT` | macro | Core | 5 | 소스 코드 |
| `STP_32BIT` | macro | Core | 5 | 소스 코드 |
| `UINT_MAX` | macro | Core | 5 | 소스 코드 |
| `UNITY_RAW_FAR_CLIP_VALUE` | macro | Core | 5 | 소스 코드 |
| `UnityBuildTexture2DStructNoScaleNoTexelSize` | macro | Core | 5 | 소스 코드 |
| `UnityTexture2D` | struct | Core | 5 | 소스 코드 |

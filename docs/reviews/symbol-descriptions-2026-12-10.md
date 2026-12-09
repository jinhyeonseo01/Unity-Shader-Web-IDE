# 심볼 설명 — 시작하기 주변과 자주 쓰는 심볼 (2026-12-10)

`symbol-descriptions-2026-12-09.md`에 이어, 설명 168개를 더했다(483 → 651). 설명은 영어 1~3문장이고 원문 문장을 옮기지 않고 새로 썼다.

## 고른 범위
- 시작하기(Quick start, `bootstrap/quick-start.ts`) 파일 61개가 쓰는 심볼 중 2개 이상의 파일에서 쓰이는 것, 그리고 10개 이상의 파일에서 쓰이는 심볼. 설명이 이미 있는 것은 뺐다.
- 파일마다 뜻이 다른 일반 이름(`x`, `T`, `P`, `v2f`, `Input`, `VertexInput`, `Config`, `GROUP_SIZE`, `SAMPLE_COUNT`, `HDR_INPUT`, `Emission`, `Occlusion`, `MainLight`, `SampleNormal`)과 라이브러리 내부 이름(`StpRemapLaneTo8x16F`, `SSAO_COMMON_SAMPLE_BASEMAP_R`)은 설명 하나로 묶으면 틀리므로 넣지 않았다.
- 남은 후보: 시작하기 파일에서 정의되거나 쓰이지만 한 파일에서만 쓰이는 심볼 약 530개. 다음 묶음에서 다룬다.

- 추가: Core `SpaceTransforms.hlsl`의 공간 변환 함수는 쓰이는 파일 수와 관계없이 모두 넣었다(21개). 셰이더를 직접 쓸 때 가장 먼저 찾는 함수들이기 때문이다.

## 검수 방법
- 검수는 Claude가 했다(2026-12-10, 사용자 지시로 시작하기 주변 심볼을 모아 설명을 붙임). 사람 검수는 거치지 않았다.
- 대조한 것은 각 정의의 코드(`Packages/`의 원문)와, 매크로·키워드는 그것을 정의하는 `#if` 조건이다. 매뉴얼과 대조하지 않았다.
- "확인할 점"은 코드만으로 확인하지 못했거나 Unity 관례에 기댄 부분이다. 틀린 문장을 찾으면 JSON에서 그 항목을 고치거나 지운다.

## 목록

| 이름 | 설명 | 고른 이유 | 확인할 점 | 판정 |
|---|---|---|---|---|
| `DEBUG_DISPLAY` | Keyword for the URP Rendering Debugger: passes compile their debug view code only when it is defined. DebugReplacement.shader defines it itself. | 시작하기 사용, 36개 파일 | Rendering Debugger와의 연결은 Unity 관례 | o |
| `_NORMALMAP` | Shader keyword that is on when the material uses a normal map; the passes then sample the normal map and need vertex tangents. The SpeedTree 7 input defines it directly. | 시작하기 사용, 29개 파일 | 키워드 의미는 Unity 관례(머티리얼 인스펙터가 켬). 코드에는 SpeedTree 7의 #define만 있음 | o |
| `_ALPHATEST_ON` | Shader keyword that is on when the material uses alpha clipping: pixels whose alpha is below _Cutoff are discarded. The SpeedTree 7 input defines it directly. | 시작하기 사용, 24개 파일 | 키워드 의미는 Unity 관례. AlphaDiscard가 _Cutoff와 비교하는 것은 코드로 확인 | o |
| `real3` | Three-component vector of the Core shader library's real type: half3 when REAL_IS_HALF is set, float3 otherwise. | 시작하기 정의·사용, 23개 파일 |  | o |
| `fixed4` | Four-component vector of the Built-in fixed type, often used for colors. Mapped to half4 (or float4 on desktop Metal, Vulkan and WebGPU) in HLSLSupport.cginc. | 시작하기 사용, 22개 파일 |  | o |
| `real` | Scalar type of the Core shader library: half when REAL_IS_HALF is set (mobile and Switch targets, or the unified shader precision model), float otherwise. | 시작하기 정의·사용, 21개 파일 |  | o |
| `PI` | The constant π (3.14159…) as a float literal. | 시작하기 정의·사용, 20개 파일 |  | o |
| `_Cutoff` | Alpha clipping threshold material property. With DOTS instancing, the Lit and SimpleLit inputs redefine the name to read the value of the current instance. | 시작하기 정의·사용, 18개 파일 |  | o |
| `real4` | Four-component vector of the Core shader library's real type: half4 when REAL_IS_HALF is set, float4 otherwise. | 시작하기 정의·사용, 18개 파일 |  | o |
| `_FOG_FRAGMENT` | When defined, URP computes the fog factor per pixel from view depth instead of using the factor interpolated from the vertex. ShaderVariablesFunctions.hlsl defines it. | 시작하기 정의·사용, 15개 파일 |  | o |
| `_BaseColor` | Base color material property, multiplied with the base map. With DOTS instancing, the Lit and SimpleLit inputs redefine the name to read the value of the current instance. | 시작하기 정의·사용, 13개 파일 |  | o |
| `_BaseMap_ST` | Tiling (xy) and offset (zw) of _BaseMap, read by TRANSFORM_TEX(uv, _BaseMap). Declared in each shader's UnityPerMaterial buffer; the terrain meta pass maps it to _MainTex_ST. | 시작하기 사용, 12개 파일 |  | o |
| `real2` | Two-component vector of the Core shader library's real type: half2 when REAL_IS_HALF is set, float2 otherwise. | 시작하기 정의·사용, 12개 파일 |  | o |
| `_DBUFFER` | Defined when a decal DBuffer keyword (_DBUFFER_MRT1 to 3) is on and the surface is not transparent, so opaque passes apply the screen-space decals from the DBuffer. | 시작하기 사용, 11개 파일 |  | o |
| `_FADING_ON` | Built-in particle shader keyword for camera fading: particles fade out as they come close to the camera. | 시작하기 사용, 11개 파일 | 한 분기에서는 SOFTPARTICLES_ON을 이 키워드로 바꿈(설명에서 뺌) | o |
| `unity_ObjectToWorld` | Object-to-world matrix of the current object. With instancing on, UnityInstancing.cginc redefines the name to read the matrix of the current instance. | 시작하기 사용, 11개 파일 |  | o |
| `_SURFACE_TYPE_TRANSPARENT` | Shader keyword that is on when a URP material's surface type is Transparent. VFX Graph defines it for transparent particle outputs. | 시작하기 사용, 10개 파일 | 머티리얼 Surface Type과의 연결은 Unity 관례 | o |
| `USE_DYNAMIC_BRANCH_FOG_KEYWORD` | URP shader option (0 by default) from ShaderConfig.cs.hlsl. When 1, Fog.hlsl declares the fog modes as a dynamic branch instead of multi_compile_fog variants. | 시작하기 사용, 10개 파일 |  | o |
| `_Metallic` | Metallic material property of the metallic workflow (0 dielectric, 1 metal), used when no metallic map is set. With DOTS instancing, LitInput.hlsl redefines the name per instance. | 시작하기 정의·사용, 9개 파일 |  | o |
| `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS` | Per-platform implementation of 2D texture array sampling with a mip bias. URP builds SAMPLE_TEXTURE2D_ARRAY and its bias variant on it to add the global mip bias. | 시작하기 사용, 9개 파일 |  | o |
| `PLATFORM_SAMPLE_TEXTURE2D_BIAS` | Per-platform implementation of 2D texture sampling with a mip bias (SampleBias on Direct3D). URP builds SAMPLE_TEXTURE2D and SAMPLE_TEXTURE2D_BIAS on it to add the global mip bias. | 시작하기 사용, 9개 파일 |  | o |
| `PLATFORM_SAMPLE_TEXTURE2D_GRAD` | Per-platform implementation of 2D texture sampling with explicit UV derivatives (SampleGrad). URP builds SAMPLE_TEXTURE2D_GRAD on it to scale the derivatives by the global mip bias. | 시작하기 사용, 9개 파일 |  | o |
| `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | Per-platform implementation of cubemap array sampling with a mip bias; an unsupported-function error on OpenGL Core and GLES3. URP builds SAMPLE_TEXTURECUBE_ARRAY on it. | 시작하기 사용, 9개 파일 |  | o |
| `PLATFORM_SAMPLE_TEXTURECUBE_BIAS` | Per-platform implementation of cubemap sampling with a mip bias. URP builds SAMPLE_TEXTURECUBE and its bias variant on it to add the global mip bias. | 시작하기 사용, 9개 파일 |  | o |
| `SETUP_DEBUG_TEXTURE_DATA` | With DEBUG_DISPLAY, fills the mipmap streaming debug data of InputData for the debug texture at a UV; without it the macro is empty. | 시작하기 사용, 8개 파일 |  | o |
| `_SpecColor` | Specular color material property, used by the specular workflow and by SimpleLit. With DOTS instancing, the Lit and SimpleLit inputs redefine the name per instance. | 시작하기 정의·사용, 7개 파일 |  | o |
| `fixed` | Low-precision scalar type of Built-in shaders. HLSLSupport.cginc maps it to half, or to float on desktop Metal, Vulkan and WebGPU. | 시작하기 사용, 7개 파일 |  | o |
| `fixed3` | Three-component vector of the Built-in fixed type, mapped to half3 (or float3 on desktop Metal, Vulkan and WebGPU) in HLSLSupport.cginc. | 시작하기 사용, 7개 파일 |  | o |
| `DIRECTIONAL` | Built-in light type keyword for directional lights. AutoLight.cginc defines it when no light type keyword (POINT, SPOT, DIRECTIONAL or a cookie variant) is set. | 시작하기 정의·사용, 6개 파일 |  | o |
| `real3x3` | 3x3 matrix of the Core shader library's real type: half3x3 when REAL_IS_HALF is set, float3x3 otherwise. | 시작하기 정의·사용, 6개 파일 |  | o |
| `Sq` | Returns x squared (x * x), for float, half and integer types. | 시작하기 정의·사용, 6개 파일 |  | o |
| `UNITY_TEXTURE_STREAMING_DEBUG_VARS` | Declares the four float4 constants of the mipmap streaming debug texture inside a material constant buffer. Its size never depends on keywords, so the buffer layout stays the same. | 시작하기 사용, 6개 파일 |  | o |
| `UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX` | Declares the mipmap streaming debug constants <tex>_MipInfo and <tex>_StreamInfo of one texture inside a constant buffer. | 시작하기 사용, 6개 파일 |  | o |
| `SETUP_DEBUG_TEXTURE_DATA_FOR_TEX` | With DEBUG_DISPLAY, fills the mipmap streaming debug data of InputData for a given texture at a UV; without it the macro is empty. | 시작하기 사용, 5개 파일 |  | o |
| `_ADDITIONAL_LIGHTS` | Shader keyword for shading additional lights per pixel. Core.hlsl also defines it when the cluster light loop is used. | 시작하기 정의·사용, 4개 파일 | keyword 선언(multi_compile)은 셰이더 쪽 | o |
| `_DETAIL` | Defined when a detail map keyword is on (_DETAIL_MULX2 or _DETAIL_SCALED in URP; the detail blend modes in Built-in), so the passes blend in the detail albedo and normal maps. | 시작하기 정의·사용, 4개 파일 |  | o |
| `_EmissionColor` | Emission color material property, multiplied with the emission map. With DOTS instancing, the Lit and SimpleLit inputs redefine the name per instance. | 시작하기 정의·사용, 4개 파일 |  | o |
| `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | Shader keyword that reads smoothness from the base map's alpha channel instead of the metallic or specular map's alpha. TerrainLit defines it. | 시작하기 정의·사용, 4개 파일 |  | o |
| `unity_WorldToObject` | World-to-object matrix of the current object. With instancing on, UnityInstancing.cginc redefines the name to read the matrix of the current instance. | 시작하기 사용, 4개 파일 |  | o |
| `BitFieldExtract` | Returns numBits bits of an unsigned integer, starting at bit offset. | 시작하기 정의·사용, 3개 파일 |  | o |
| `ComputeNormalizedDeviceCoordinatesWithZ` | Projects a position with a clip-space transform and returns normalized device coordinates: xy as 0–1 screen UV and z as the depth buffer value, not linear depth. | 시작하기 정의·사용, 3개 파일 |  | o |
| `FastSign` | Returns -1 for negative and 1 for positive values; by default zero (including -0) gives 1. | 시작하기 정의·사용, 3개 파일 |  | o |
| `FLT_MIN` | The smallest positive normalized 32-bit float, about 1.18e-38. | 시작하기 정의·사용, 3개 파일 |  | o |
| `FragBlit` | Fragment function of the Core blit shaders: samples _BlitTexture at the interpolated UV and mip level _BlitMipLevel, handling XR texture arrays. | 시작하기 정의·사용, 3개 파일 |  | o |
| `Gamma20ToLinear` | Converts a color from gamma 2.0 to linear by squaring it; alpha is kept. | 시작하기 정의·사용, 3개 파일 |  | o |
| `Gamma22ToLinear` | Converts a color from gamma 2.2 to linear (raises it to the power 2.2); alpha is kept. | 시작하기 정의·사용, 3개 파일 |  | o |
| `GATHER_ALPHA_TEXTURE2D` | Returns the alpha channel of the four texels around a UV (GatherAlpha), in a platform-independent way. | 시작하기 사용, 3개 파일 |  | o |
| `GATHER_BLUE_TEXTURE2D` | Returns the blue channel of the four texels around a UV (GatherBlue), in a platform-independent way. | 시작하기 사용, 3개 파일 |  | o |
| `GATHER_GREEN_TEXTURE2D` | Returns the green channel of the four texels around a UV (GatherGreen), in a platform-independent way. | 시작하기 사용, 3개 파일 |  | o |
| `GATHER_RED_TEXTURE2D` | Returns the red channel of the four texels around a UV (GatherRed), in a platform-independent way. | 시작하기 사용, 3개 파일 |  | o |
| `GATHER_TEXTURE2D` | Returns the red channel of the four texels around a UV that bilinear filtering would use (Gather), in a platform-independent way. | 시작하기 사용, 3개 파일 |  | o |
| `GetOddNegativeScale` | Returns -1 when the object's transform has an odd number of negative scale axes (it mirrors the object) and 1 otherwise; used to flip the bitangent sign. | 시작하기 정의·사용, 3개 파일 |  | o |
| `HDR_COLORSPACE_CONVERSION` | Defined when HDR output converts colors to the display's color space; HDR_COLORSPACE_CONVERSION_AND_ENCODING turns it on together with HDR_ENCODING. | 시작하기 사용, 3개 파일 |  | o |
| `InterleavedGradientNoise` | Returns a 0–1 noise value per pixel that changes with the frame count (Jimenez 2014), used for dithering and sample rotation. | 시작하기 정의·사용, 3개 파일 | 용도(디더링, 샘플 회전)는 일반 지식 | o |
| `LIGHT_SHADOWS_NO_CBUFFER` | Defined on GLES3, except WebGL, to keep the light shadow uniforms out of a constant buffer, because some mobile GPUs allow few fragment uniforms. | 시작하기 사용, 3개 파일 |  | o |
| `LinearToGamma22` | Converts a linear color to gamma 2.2 (raises it to the power 1/2.2); alpha is kept. | 시작하기 정의·사용, 3개 파일 |  | o |
| `LOAD_TEXTURE2D_LOD` | Reads one texel of a 2D texture at integer pixel coordinates and a mip level, without filtering (Load). | 시작하기 사용, 3개 파일 |  | o |
| `PerceptualRoughnessToMipmapLevel` | Returns the mip level of a reflection probe cubemap that matches a perceptual roughness, up to UNITY_SPECCUBE_LOD_STEPS. One overload uses N·R for a more accurate mapping. | 시작하기 정의·사용, 3개 파일 |  | o |
| `Pow4` | Returns x to the fourth power. | 시작하기 정의·사용, 3개 파일 |  | o |
| `SafeDiv` | Divides two numbers but returns 1 when they are equal, so 0/0 and inf/inf give 1; NaN inputs still give NaN. | 시작하기 정의·사용, 3개 파일 |  | o |
| `SAMPLE_TEXTURECUBE_ARRAY_LOD` | Samples a cubemap array at a direction, array index and explicit mip level, in a platform-independent way. | 시작하기 사용, 3개 파일 |  | o |
| `SphericalToCartesian` | Converts spherical angles (phi, or its cosine and sine, and the cosine of theta) to a unit vector, with Z up. | 시작하기 사용, 3개 파일 |  | o |
| `TEXTURE2D_ARRAY_PARAM` | Declares a 2D texture array and its sampler as function parameters; pass them with TEXTURE2D_ARRAY_ARGS. | 시작하기 사용, 3개 파일 |  | o |
| `TEXTURE3D_PARAM` | Declares a 3D texture and its sampler as function parameters; pass them with TEXTURE3D_ARGS. | 시작하기 사용, 3개 파일 |  | o |
| `TRANSFER_SHADOW_CASTER_NOPOS` | Built-in shadow caster macro that writes the shadow caster clip position into opos: with normal offset and linear bias for directional and spot shadows, plus the vector to the light for point light shadows. | 시작하기 정의·사용, 3개 파일 |  | o |
| `TYPED_TEXTURE2D` | Declares a 2D texture with an explicit element type, such as uint or float2, in a platform-independent way. | 시작하기 사용, 3개 파일 |  | o |
| `UNITY_COMPILER_HLSLCC` | Defined in Built-in shaders when HLSL is cross-compiled to another graphics API (OpenGL, GLES, Metal, Vulkan, Switch or WebGPU). | 시작하기 사용, 3개 파일 |  | o |
| `UNITY_SHOULD_SAMPLE_SH` | True in Built-in shaders when light probe (spherical harmonics) lighting should be evaluated: LIGHTPROBE_SH is on and the pass is not forward add, shadow caster or meta. | 시작하기 정의·사용, 3개 파일 |  | o |
| `UNITY_SPECCUBE_LOD_STEPS` | Index of the last mip level of a convolved reflection probe cubemap (6), used to map roughness to a mip level. | 시작하기 정의·사용, 3개 파일 |  | o |
| `UnityGlossyEnvironmentSetup` | Built-in helper that fills Unity_GlossyEnvironmentData from smoothness, view direction and normal: perceptual roughness and the reflection vector. | 시작하기 사용, 3개 파일 |  | o |
| `UnityMixRealtimeAndBakedShadows` | Built-in function that combines realtime and baked shadow attenuation for the lightmap and shadow mask mode in use, given a shadow fade value. | 시작하기 사용, 3개 파일 |  | o |
| `UnityStandardDataToGbuffer` | Built-in deferred function that writes UnityStandardData to the three G-buffer targets: diffuse and occlusion, specular and smoothness, and the encoded normal. | 시작하기 사용, 3개 파일 |  | o |
| `UnpackNormalMapRGorAG` | Unpacks a normal map stored either as DXT5nm (x in alpha, y in green) or as BC5 (x in red, y in green), with an optional strength scale. | 시작하기 정의·사용, 3개 파일 |  | o |
| `_BumpScale` | Normal map strength material property, passed as the scale when the normal map is unpacked. The simple lit particle input fixes it at 1. | 시작하기 정의·사용, 2개 파일 |  | o |
| `_METALLICSPECGLOSSMAP` | Shader keyword that is on when the material has a metallic or specular map, which then supplies metallic (or specular) and smoothness. TerrainLit defines it. | 시작하기 정의·사용, 2개 파일 | 키워드 의미는 LitInput.hlsl SampleMetallicSpecGloss 분기로 확인 | o |
| `_MIXED_LIGHTING_SUBTRACTIVE` | Defined for Subtractive mixed lighting: lightmap shadow mixing (LIGHTMAP_SHADOW_MIXING) without a shadow mask. Lightmapped surfaces then subtract the main light's realtime shadow from baked lighting. | 시작하기 정의·사용, 2개 파일 |  | o |
| `_Smoothness` | Smoothness material property, the inverse of roughness. With DOTS instancing, LitInput.hlsl redefines the name to read the value of the current instance. | 시작하기 정의·사용, 2개 파일 |  | o |
| `BitFieldInsert` | Returns the bits of src where mask is set and the bits of dst elsewhere. | 시작하기 정의·사용, 2개 파일 |  | o |
| `center_hue` | ACES helper that returns a hue in degrees relative to a center hue, wrapped to -180 to 180. | 시작하기 사용, 2개 파일 |  | o |
| `ComputeClipSpacePosition` | Returns a clip-space position, either from a 0–1 screen position and device depth or by transforming a position with a given matrix. | 시작하기 정의·사용, 2개 파일 |  | o |
| `ComputeTextureLOD` | Returns the mip level a texture lookup would use, from UV derivatives (taken with ddx/ddy when only a UV is given), an optional texel size and a bias. | 시작하기 정의·사용, 2개 파일 |  | o |
| `darkSurround_to_dimSurround` | ACES output transform step that adjusts the luminance of a linear AP1 color from a dark to a dim viewing surround. | 시작하기 사용, 2개 파일 |  | o |
| `DEBUGLIGHTINGFEATUREFLAGS_AMBIENT_OCCLUSION` | Bit flag (32) of the Rendering Debugger's lighting features that keeps ambient occlusion in the debug lighting view. | 시작하기 사용, 2개 파일 |  | o |
| `DEBUGLIGHTINGFEATUREFLAGS_GLOBAL_ILLUMINATION` | Bit flag (1) of the Rendering Debugger's lighting features that keeps global illumination in the debug lighting view. | 시작하기 사용, 2개 파일 |  | o |
| `DEBUGLIGHTINGFEATUREFLAGS_MAIN_LIGHT` | Bit flag (2) of the Rendering Debugger's lighting features that keeps the main light in the debug lighting view. | 시작하기 사용, 2개 파일 |  | o |
| `DisneyDiffuseNoPI` | Disney (Burley) diffuse term without the 1/π factor, from N·V, N·L, L·V and perceptual roughness. | 시작하기 정의·사용, 2개 파일 |  | o |
| `DXC_SAMPLER_COMPATIBILITY` | Defined when compiling with DXC, which has no DX9-style sampler2D and tex2D: Common.hlsl then emulates them with small structs that pair a texture and a sampler. | 시작하기 정의·사용, 2개 파일 |  | o |
| `EvaluateAmbientProbeSRGB` | Evaluates the ambient probe for a world-space normal and, in the gamma color space, converts the result to sRGB. | 시작하기 사용, 2개 파일 |  | o |
| `FastACos` | Fast approximation of acos for inputs from -1 to 1, returning 0 to π. | 시작하기 정의·사용, 2개 파일 |  | o |
| `FastTonemap` | Simple reversible tonemap that divides a color by its largest component plus 1, optionally weighted; alpha is kept. FastTonemapInvert undoes it. | 시작하기 정의·사용, 2개 파일 | "reversible"은 FastTonemapInvert가 있는 것으로 판단 | o |
| `FastTonemapInvert` | Undoes FastTonemap: divides a color by 1 minus its largest component; alpha is kept. | 시작하기 정의·사용, 2개 파일 |  | o |
| `Fibonacci2d` | Returns the i-th 2D point of a Fibonacci sample set on the unit square; the sample count must be a Fibonacci number, and 21, 34, 55 and 89 use precomputed tables. | 시작하기 사용, 2개 파일 |  | o |
| `GenerateHashedRandomFloat` | Returns a pseudo-random float in [0, 1) from one to four unsigned integers, hashed with the Jenkins hash. | 시작하기 정의·사용, 2개 파일 |  | o |
| `GetLocalFrame` | Builds an orthonormal 3x3 basis (rows X, Y, Z) whose Z axis is the given unit vector, optionally with a given X axis. | 시작하기 정의·사용, 2개 파일 |  | o |
| `GetObjectToWorldMatrix` | Returns the object-to-world matrix (UNITY_MATRIX_M), which already includes the camera offset when camera-relative rendering is used. | 시작하기 정의·사용, 2개 파일 |  | o |
| `GetPositionInput` | Fills a PositionInputs struct from a pixel position and the inverse screen size: normalized screen position, pixel coordinates and, in some overloads, depth and world position. | 시작하기 정의·사용, 2개 파일 |  | o |
| `GetSmithJointGGXPartLambdaV` | Precomputes the view-dependent part of the Smith joint GGX visibility term from N·V and roughness, to share between lights. | 시작하기 정의·사용, 2개 파일 |  | o |
| `GetWorldToHClipMatrix` | Returns the view-projection matrix (UNITY_MATRIX_VP) that transforms world space to homogeneous clip space. | 시작하기 정의·사용, 2개 파일 |  | o |
| `GetWorldToObjectMatrix` | Returns the world-to-object matrix (UNITY_MATRIX_I_M). | 시작하기 정의·사용, 2개 파일 |  | o |
| `glow_fwd` | ACES reference rendering transform helper that returns the glow gain for a luminance-like value (yc), used to brighten dark saturated colors. | 시작하기 사용, 2개 파일 |  | o |
| `HALF_PI` | The constant π/2 as a float literal. | 시작하기 정의·사용, 2개 파일 |  | o |
| `HANDLE_SHADOWS_BLENDING_IN_GI` | Defined in Built-in shaders when screen-space shadows and lightmaps are both on, so shadows are blended inside the global illumination function. | 시작하기 사용, 2개 파일 |  | o |
| `Hash` | Returns a pseudo-random float in [0, 1) from an unsigned integer, using integer hashing. | 시작하기 정의·사용, 2개 파일 |  | o |
| `INV_TWO_PI` | The constant 1/(2π) as a float literal. | 시작하기 정의·사용, 2개 파일 |  | o |
| `LOAD_TEXTURE2D_ARRAY` | Reads one texel of a 2D texture array at integer pixel coordinates and an array index, without filtering. | 시작하기 사용, 2개 파일 |  | o |
| `LOAD_TEXTURE2D_MSAA` | Reads one sample of a multisampled 2D texture at integer pixel coordinates and a sample index. | 시작하기 사용, 2개 파일 |  | o |
| `MainLightShadow` | Returns the main light's shadow attenuation at a position, combining the realtime shadow with baked shadows (shadow mask or probes) and fading out with distance. | 시작하기 정의·사용, 2개 파일 |  | o |
| `MERGE_NAME` | Concatenates two tokens (X##Y). The indirection lets macros join several names, which some shader compilers cannot do in one macro. | 시작하기 정의·사용, 2개 파일 |  | o |
| `PackNormalOctQuadEncode` | Encodes a unit normal as two values from -1 to 1 with octahedral mapping, for compact storage such as in G-buffers. | 시작하기 정의·사용, 2개 파일 |  | o |
| `PerceptualSmoothnessToPerceptualRoughness` | Converts perceptual smoothness to perceptual roughness (1 - smoothness). | 시작하기 정의·사용, 2개 파일 |  | o |
| `PLATFORM_SUPPORT_GATHER` | Defined by graphics API headers whose platform supports texture Gather, so the GATHER_TEXTURE macros can be used. | 시작하기 사용, 2개 파일 |  | o |
| `PLATFORM_SUPPORTS_NATIVE_RENDERPASS` | Defined by the Metal, Vulkan and WebGPU headers, whose platforms can read render pass attachments directly (native render pass). | 시작하기 사용, 2개 파일 | "attachment를 직접 읽는다"는 해석 | o |
| `REAL_EPS` | Smallest difference the real type can represent near 1: HALF_EPS when real is half, FLT_EPS otherwise. | 시작하기 정의·사용, 2개 파일 |  | o |
| `REAL_MIN` | Smallest positive normalized value of the real type: HALF_MIN when real is half, FLT_MIN otherwise. | 시작하기 정의·사용, 2개 파일 |  | o |
| `Remap01` | Remaps x from [start, end] to [0, 1] and saturates, given 1 / (end - start) and start / (end - start) precomputed. | 시작하기 정의·사용, 2개 파일 |  | o |
| `rgb_2_hue` | ACES helper that returns the hue angle of an RGB color in degrees (0 to 360); neutral colors return 0. | 시작하기 사용, 2개 파일 |  | o |
| `rgb_2_saturation` | ACES helper that returns a saturation value from the largest and smallest RGB components. | 시작하기 사용, 2개 파일 |  | o |
| `rgb_2_yc` | ACES helper that converts RGB to YC, a luminance-like value that also grows with chroma; white maps to 1. | 시작하기 사용, 2개 파일 |  | o |
| `RoughnessToPerceptualRoughness` | Converts roughness to perceptual roughness (its square root). | 시작하기 정의·사용, 2개 파일 |  | o |
| `SAMPLE_TEXTURE2D_SHADOW` | Samples a shadow map with a comparison sampler: compares the depth in coord3.z with the stored depth at coord3.xy and returns the filtered result, in a platform-independent way. | 시작하기 사용, 2개 파일 |  | o |
| `SAMPLE_TEXTURE3D` | Samples a 3D texture with a sampler at a 3D coordinate, in a platform-independent way. | 시작하기 사용, 2개 파일 |  | o |
| `SampleShadow_ComputeSamples_Tent_Filter_5x5` | Computes the weights and UVs of the 9 bilinear shadow map fetches that make a 5x5 tent filter around a shadow coordinate (soft shadows). | 시작하기 정의·사용, 2개 파일 |  | o |
| `SampleShadow_ComputeSamples_Tent_Filter_7x7` | Computes the weights and UVs of the 16 bilinear shadow map fetches that make a 7x7 tent filter around a shadow coordinate (soft shadows). | 시작하기 정의·사용, 2개 파일 |  | o |
| `SCREEN_COORD_APPLY_SCALEBIAS` | With SCREEN_COORD_OVERRIDE, applies the screen coordinate scale and bias (_ScreenCoordScaleBias) to a screen position; otherwise returns it unchanged. | 시작하기 사용, 2개 파일 |  | o |
| `SCREEN_COORD_REMOVE_SCALEBIAS` | With SCREEN_COORD_OVERRIDE, removes the screen coordinate scale and bias (_ScreenCoordScaleBias) from a screen position; otherwise returns it unchanged. | 시작하기 사용, 2개 파일 |  | o |
| `sigmoid_shaper` | ACES helper: a smooth step from 0 to 1 over the range -2 to 2. | 시작하기 사용, 2개 파일 |  | o |
| `SinFromCos` | Returns sin(x) from cos(x), for angles from 0 to π. | 시작하기 정의·사용, 2개 파일 |  | o |
| `TEMPLATE_1_FLT_HALF` | Declares a one-parameter function for every float and min16float scalar and vector type from one body, so a helper works on all of them. | 시작하기 정의·사용, 2개 파일 |  | o |
| `TEMPLATE_2_FLT_HALF` | Declares a two-parameter function for every float and min16float scalar and vector type from one body. | 시작하기 정의·사용, 2개 파일 |  | o |
| `TEXTURE2D_ARRAY_ARGS` | Passes a 2D texture array and its sampler to a function declared with TEXTURE2D_ARRAY_PARAM. | 시작하기 사용, 2개 파일 |  | o |
| `TEXTURE3D_ARGS` | Passes a 3D texture and its sampler to a function declared with TEXTURE3D_PARAM. | 시작하기 사용, 2개 파일 |  | o |
| `TEXTURECUBE_PARAM` | Declares a cubemap and its sampler as function parameters; pass them with TEXTURECUBE_ARGS. | 시작하기 사용, 2개 파일 |  | o |
| `TransformObjectToWorldDir` | Transforms an object-space direction to world space with the object-to-world matrix; normalized by default. | 시작하기 정의·사용, 2개 파일 |  | o |
| `TransformTangentToWorld` | Transforms a tangent-space normal, such as one read from a normal map, to world space with a tangent-to-world matrix; optionally normalized. | 시작하기 정의·사용, 2개 파일 |  | o |
| `TransformWorldToObjectNormal` | Transforms a world-space normal to object space, accounting for non-uniform scale unless uniform scaling is assumed; normalized by default. | 시작하기 정의·사용, 2개 파일 |  | o |
| `TransformWorldToView` | Transforms a world-space position to view space. | 시작하기 정의·사용, 2개 파일 |  | o |
| `UNITY_FAST_COHERENT_DYNAMIC_BRANCHING` | Defined in Built-in shaders on hardware with fast dynamic branching when all pixels take the same branch: shader target 3.0 or higher, except GLES. | 시작하기 사용, 2개 파일 |  | o |
| `Unity_GlossyEnvironment` | Built-in function that samples a reflection probe cubemap at the mip level for a perceptual roughness and decodes it from HDR. The older signature takes a direction and roughness directly. | 시작하기 사용, 2개 파일 |  | o |
| `UNITY_PASS_TEXCUBE` | Passes a cubemap and its sampler (sampler<name>) to a Built-in function declared with UNITY_ARGS_TEXCUBE. | 시작하기 사용, 2개 파일 |  | o |
| `UNITY_SAMPLE_TEX3D_SAMPLER` | Samples a 3D texture with the sampler of another texture (sampler<name>), in Built-in shaders. | 시작하기 사용, 2개 파일 |  | o |
| `UnityComputeShadowFade` | Built-in function that returns the shadow fade factor (0 to 1) for a shadow fade distance, from the shadow distance settings in _LightShadowData. | 시작하기 사용, 2개 파일 |  | o |
| `UnityComputeShadowFadeDistance` | Built-in function that returns the distance used to fade shadows: view depth or the distance to the shadow fade center, depending on the shadow projection. | 시작하기 사용, 2개 파일 |  | o |
| `UnitySampleBakedOcclusion` | Built-in function that returns the baked shadow occlusion of the current light from the shadow mask texture or light probe proxy volume; 1 without a shadow mask. | 시작하기 사용, 2개 파일 |  | o |
| `USE_TEXTURE2D_X_AS_ARRAY` | Defined when the platform supports texture arrays for XR and they are not disabled, so the TEXTURE2D_X macros declare texture arrays with one slice per eye. | 시작하기 사용, 2개 파일 |  | o |
| `V_SmithJointGGX` | Smith joint GGX visibility term (G / (4 N·L N·V)) of the specular BRDF, from N·L, N·V and roughness; it can take the precomputed view part. | 시작하기 정의·사용, 2개 파일 |  | o |
| `V_SmithJointGGXAniso` | Anisotropic Smith joint GGX visibility term, from the tangent, bitangent and normal dot products and the roughness along the tangent and bitangent. | 시작하기 정의·사용, 2개 파일 |  | o |
| `V2F_SHADOW_CASTER_NOPOS` | Declares the extra interpolator a Built-in shadow caster pass needs: the vector to the light for point light (cube) shadows, nothing for directional and spot shadows. | 시작하기 정의·사용, 2개 파일 |  | o |
| `CreateTangentToWorld` | Builds the tangent-to-world matrix (rows: tangent, bitangent, normal) from a world-space normal, tangent and the tangent's w sign. The bitangent is cross(normal, tangent), flipped for mirrored objects. | SpaceTransforms.hlsl의 나머지 함수 | flipSign은 보통 tangentOS.w(호출부 관례) | o |
| `GetAbsolutePositionWS` | Returns the absolute world-space position of a position that may be camera-relative: with camera-relative rendering it adds the camera position. URP does not use camera-relative rendering, so there the position is returned unchanged. | SpaceTransforms.hlsl의 나머지 함수 | URP에 SHADEROPTIONS_CAMERA_RELATIVE_RENDERING 정의가 없음을 grep으로 확인 | o |
| `GetCameraRelativePositionWS` | Returns a world-space position relative to the camera when camera-relative rendering is on (subtracts the camera position). URP does not use camera-relative rendering, so there the position is returned unchanged. | SpaceTransforms.hlsl의 나머지 함수 | URP에 SHADEROPTIONS_CAMERA_RELATIVE_RENDERING 정의가 없음을 grep으로 확인 | o |
| `GetPrevObjectToWorldMatrix` | Returns the object-to-world matrix of the previous frame (UNITY_PREV_MATRIX_M), used for motion vectors. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `GetPrevWorldToObjectMatrix` | Returns the world-to-object matrix of the previous frame (UNITY_PREV_MATRIX_I_M), used for motion vectors. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `GetViewToHClipMatrix` | Returns the projection matrix (UNITY_MATRIX_P), which transforms view space to homogeneous clip space. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `GetViewToWorldMatrix` | Returns the inverse view matrix (UNITY_MATRIX_I_V), which transforms view space to world space. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformObjectToTangent` | Transforms an object-space normal to tangent space: first to world space, then with the inverse of a tangent-to-world matrix; normalized. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformTangentToObject` | Transforms a tangent-space normal to object space: first to world space with a tangent-to-world matrix, then to object space. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformTangentToWorldDir` | Transforms a tangent-space direction to world space, the exact inverse of TransformWorldToTangentDir even when the basis is not orthonormal; not normalized unless requested. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformViewToWorld` | Transforms a view-space position to world space. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformViewToWorldDir` | Transforms a view-space direction to world space; not normalized unless requested. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformViewToWorldNormal` | Transforms a view-space normal to world space. The view matrix has no non-uniform scale, so it uses the direction transform; not normalized unless requested. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWViewToHClip` | Transforms a view-space position to homogeneous clip space with the projection matrix. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWorldToHClipDir` | Transforms a world-space direction with the upper 3x3 part of the view-projection matrix; not normalized unless requested. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWorldToObject` | Transforms a world-space position to object space with the world-to-object matrix. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWorldToObjectDir` | Transforms a world-space direction to object space with the world-to-object matrix; normalized by default. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWorldToTangent` | Transforms a world-space normal to tangent space, the exact inverse of TransformTangentToWorld even when the basis is not orthonormal; normalized by default. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWorldToTangentDir` | Transforms a world-space direction, such as a view or light direction, to tangent space with a tangent-to-world matrix; not normalized unless requested. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWorldToViewDir` | Transforms a world-space direction to view space; not normalized unless requested. | SpaceTransforms.hlsl의 나머지 함수 |  | o |
| `TransformWorldToViewNormal` | Transforms a world-space normal to view space. The view matrix has no non-uniform scale, so it uses the direction transform; not normalized unless requested. | SpaceTransforms.hlsl의 나머지 함수 |  | o |

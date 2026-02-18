# 텍스처 샘플링 매크로 (Texture Sampling Macros) 완벽 가이드

## 1. 왜 매크로를 써야 하는가?

HLSL에서 `Texture2D`, `SamplerState`, `tex2D()`를 직접 써도 당장은 동작합니다. 하지만 Unity URP가 제공하는 매크로 시스템을 무시하면 다음과 같은 재앙을 맞이합니다.

1.  **플랫폼 호환성 붕괴**: Switch, PS5, Vulkan, Metal 등은 텍스처와 샘플러를 결합(Combined)해서 처리하거나 분리(Separate)해서 처리하는 방식이 서로 다릅니다. 매크로는 이를 추상화합니다.
2.  **XR(VR) 렌더링 오류**: VR은 눈이 2개라서 텍스처 배열(Texture Array)을 사용해야 하는데(`TEXTURE2D_X`), 일반 텍스처 선언은 한 쪽 눈에만 렌더링되는 버그를 유발합니다.

---

## 2. 선언 매크로 (Declarations)

쉐이더의 `HLSLPROGRAM` 블록 상단(전역 범위)에서 사용합니다.

### 2.1 기본 2D 텍스처

```hlsl
// [MainTexture]
TEXTURE2D(_BaseMap);           // Texture2D _BaseMap;
SAMPLER(sampler_BaseMap);      // SamplerState sampler_BaseMap;

// 텍스처와 샘플러를 항상 짝지어 다닐 필요는 없음.
// 여러 텍스처가 하나의 샘플러를 공유해도 됨 (최적화).
```

### 2.2 특수 텍스처

```hlsl
TEXTURE2D_X(_CameraOpaqueTexture); // VR 지원: Texture2DArray 또는 Texture2D
TEXTURE3D(_NoiseVolume);           // 3D 텍스처 (Volumetric Fog 등)
TEXTURECUBE(_SkyboxConfig);        // 큐브맵
TEXTURE2D_SHADOW(_ShadowMap);      // 그림자 맵 (비교 샘플러 필요)
TEXTURE2D_FLOAT(_DepthTex);        // 32bit Float 텍스처
```

---

## 3. 샘플링 매크로 (Sampling)

실제 함수 내부에서 색상을 읽어올 때 사용합니다.

### 3.1 기본 샘플링 (`float4` 반환)

```hlsl
// 가장 표준적인 사용법
float4 color = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, uv);
```

### 3.2 LOD (Level of Detail) 명시

버텍스 쉐이더에서는 픽셀의 미분값(ddx/ddy)을 알 수 없어서 자동 밉맵 레벨 계산이 불가능합니다. 따라서 **버텍스 쉐이더에서 텍스처를 읽을 땐 반드시 `LOD` 매크로를 써야 합니다.**

```hlsl
// 밉맵 레벨 0(가장 선명함)을 강제로 읽음
float4 color = SAMPLE_TEXTURE2D_LOD(_BaseMap, sampler_BaseMap, uv, 0);
```

### 3.3 투영 텍스처 매핑 (Proj)

프로젝터(Projector)나 그림자 매핑처럼, 좌표를 `w`로 나누어 샘플링합니다.

```hlsl
// uv.xy / uv.w 좌표로 샘플링
float4 color = SAMPLE_TEXTURE2D_PROJ(_ProjectionMap, sampler_ProjectionMap, uvProj);
```

---

## 4. 인라인 샘플러 (Inline Samplers)

매번 C#에서 샘플러를 만들거나 `sampler_MainTex`를 선언하는 것은 귀찮습니다. Unity는 엔진 내부에 미리 컴파일된 **공용 하드코딩 샘플러**를 제공합니다. (`Core.hlsl` 포함 시 바로 사용 가능)

| 샘플러 이름            | 필터 (Filter) | 랩 (Wrap Mode) | 용도                                 |
| :--------------------- | :------------ | :------------- | :----------------------------------- |
| `sampler_LinearClamp`  | Linear        | Clamp          | 일반적인 UI, 포스트 프로세싱, 마스크 |
| `sampler_LinearRepeat` | Linear        | Repeat         | 타일링되는 텍스처 (땅바닥, 패턴)     |
| `sampler_PointClamp`   | Point         | Clamp          | 픽셀 아트, 정확한 픽셀 매칭 필터링   |
| `sampler_PointRepeat`  | Point         | Repeat         | 픽셀 아트 패턴                       |

**사용 예시**:

```hlsl
// 샘플러 선언 없이 바로 사용 가능!
half4 col = SAMPLE_TEXTURE2D(_MainTex, sampler_LinearRepeat, uv);
```

---

## 5. 텍스처 데이터 디코딩 (Normal Map)

텍스처에서 읽어온 값은 단순한 RGBA 색상이지만, 노말 맵의 경우 플랫폼 별 압축 방식(DXT5nm, AGBR 등)에 따라 디코딩 과정이 필요합니다.

```hlsl
// 1. 샘플링 (Packed 값)
float4 packedNormal = SAMPLE_TEXTURE2D(_BumpMap, sampler_BumpMap, uv);

// 2. 언팩 (Unpack) - URP 함수 사용
// 프로젝트 설정의 Normal Map 압축 방식에 따라 자동으로 처리됨
float3 normal = UnpackNormal(packedNormal);
```

> 실수로 `UnpackNormal`을 안 거치고 `packedNormal.rgb * 2 - 1` 같은 수식을 직접 쓰면, 모바일(Android/iOS) 빌드 시 노말이 깨질 수 있습니다. Unity가 플랫폼별로 채널을 섞어버리기 때문입니다.

---

## 6. Gather (4개 픽셀 한번에 읽기)

고급 필터링(PCF 그림자 등)을 만들 때, 인접한 4개 픽셀의 값을 한 번의 명령어로 가져오는 `Gather` 기능이 있습니다.

```hlsl
// Red 채널 4개를 한 번에 가져옴
float4 redValues = GATHER_TEXTURE2D(_Tex, sampler_Tex, uv);
// redValues.x, .y, .z, .w 에 인접 4픽셀 값이 들어있음
```

PCF(Percentage Closer Filtering) 구현 시 성능을 4배 높여줍니다.

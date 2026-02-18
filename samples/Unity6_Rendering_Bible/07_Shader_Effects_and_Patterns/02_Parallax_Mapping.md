# 패럴랙스 매핑 (Parallax Mapping) 완벽 가이드

## 1. 개요: 텍스처로 깊이감 속이기

**Parallax Mapping**은 평면인 메쉬 표면을 입체적으로 보이게 만드는 기술입니다. 노말 맵(Normal Map)이 빛의 각도만 속인다면, 패럴랙스 매핑은 **텍스처 좌표(UV) 자체를 왜곡**시켜 시각적인 '가려짐(Occlusion)'과 '깊이감(Depth)'을 흉내 냅니다.

벽돌, 자갈길, 기계 장치 표면 등 요철이 심한 재질 표현에 필수적입니다.

---

## 2. 기본 원리

시선(View Vector)이 표면을 뚫고 지나간다고 가정하고, 깊이 맵(Height Map)의 높이에 따라 시선이 닿는 '가상 위치'를 찾아서 그 지점의 텍스처를 읽어오는 원리입니다.

- **Tangent Space (필수)**: 패럴랙스 연산은 반드시 탄젠트 공간에서 수행되어야 합니다. 버텍스 쉐이더에서 View Direction을 Tangent Space로 변환해서 픽셀 쉐이더로 넘겨야 합니다.

---

## 3. 구현 단계별 코드 (Step-by-Step)

### 3.1 1단계: Simple Parallax (Offset Mapping)

가장 싸고 간단한 방식입니다. 한번만 이동합니다.

```hlsl
float2 ParallaxOffset(float h, float height, float3 viewDirTS)
{
    // viewDirTS는 정규화되어 있어야 함
    // z값이 클수록(정면에서 볼수록) 왜곡이 적고, z가 작을수록(비스듬히 볼수록) 왜곡이 큼
    h = h * height - height / 2.0;
    return h * (viewDirTS.xy / viewDirTS.z);
}
```

### 3.2 2단계: Steep Parallax Mapping

여러 단계(Layer)로 쪼개서 반복 검사(Loop)합니다. 계단 현상이 생길 수 있습니다.

```hlsl
float2 SteepParallaxMapping(float2 uv, float3 viewDir, float numLayers)
{
    float layerHeight = 1.0 / numLayers;
    float currentLayerHeight = 0.0;
    float2 P = viewDir.xy * _ParallaxScale;
    float2 deltaTexCoords = P / numLayers;

    float2 currentTexCoords = uv;
    float currentDepthMapValue = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, currentTexCoords).r;

    // 깊이 맵 값보다 현재 레이어 깊이가 더 깊어질 때까지 계속 파고들어감
    while(currentLayerHeight < currentDepthMapValue)
    {
        currentTexCoords -= deltaTexCoords;
        currentDepthMapValue = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, currentTexCoords).r;
        currentLayerHeight += layerHeight;
    }

    return currentTexCoords;
}
```

### 3.3 3단계: Parallax Occlusion Mapping (POM) - 최종 보스

Steep 방식에서 충돌 지점을 찾은 뒤, 그 전 단계와 현재 단계 사이를 **선형 보간(Linear Interpolation)**하여 정밀한 위치를 찾습니다. 계단 현상이 사라지고 매우 매끄럽습니다. 하지만 무겁습니다.

```hlsl
float2 POM(float2 uv, float3 viewDir, float scale)
{
    // 1. 품질 조절: 비스듬히 볼수록 샘플링 횟수를 늘림 (최적화)
    float minLayers = 8;
    float maxLayers = 32;
    float numLayers = lerp(maxLayers, minLayers, abs(dot(float3(0, 0, 1), viewDir)));

    float layerHeight = 1.0 / numLayers;
    float currentLayerHeight = 0.0;

    float2 dtex = viewDir.xy * scale / numLayers;
    float2 currentTexCoords = uv;
    float currentDepthMapValue = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, currentTexCoords).r;

    // 2. Loop (충돌 지점 탐색)
    while(currentLayerHeight < currentDepthMapValue)
    {
        currentTexCoords -= dtex;
        currentDepthMapValue = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, currentTexCoords).r;
        currentLayerHeight += layerHeight;
    }

    // 3. 정밀 보간 (Intersection Refinement)
    float2 prevTexCoords = currentTexCoords + dtex;
    float afterHeight  = currentDepthMapValue - currentLayerHeight;
    float beforeHeight = SAMPLE_TEXTURE2D(_HeightMap, sampler_HeightMap, prevTexCoords).r - (currentLayerHeight - layerHeight);

    float weight = afterHeight / (afterHeight - beforeHeight);
    float2 finalTexCoords = prevTexCoords * weight + currentTexCoords * (1.0 - weight);

    return finalTexCoords;
}
```

---

## 4. 자기 그림자 (Self-Shadowing)

POM으로 튀어나온 부분이 자기 자신에게 그림자를 드리우게 할 수 있습니다. 이를 더하면 퀄리티가 비약적으로 상승합니다.
원리는 POM과 비슷합니다. 찾은 위치에서 라이트 방향으로 다시 레이마칭을 쏴서 막혀있는지 확인합니다.

```hlsl
float GetParallaxShadow(float3 lightDir, float2 uv, float height)
{
    // 라이트 방향으로 역추적
    // ... (POM과 유사한 루프)
    // 중간에 높이맵에 걸리면 그림자(0), 안 걸리면 빛(1) 반환
}
```

---

## 5. Silhouette Clipping (실루엣 클리핑)

POM을 써도 물체의 외곽선(실루엣)은 여전히 평평한 폴리곤 그대로입니다.
이를 해결하려면 `currentTexCoords`가 0~1 범위를 벗어났을 때 `discard`를 호출하여 픽셀을 버리면 됩니다. 그러면 움푹 파인 만큼 실제로 구멍이 뚫려 보이게 됩니다.

---

## 6. 주의사항 & 최적화

1.  **Height Map 채널**: 높이 맵은 보통 흑백이므로 `MaskMap`의 Blue 또는 Alpha 채널에 패킹해서 사용하세요. 별도 텍스처는 낭비입니다.
2.  **UV Tiling**: 타일링된 텍스처 경계면에서 UV가 워프되면서 텍스처가 찢어질 수 있습니다. 이를 막으려면 프랙(frac) 처리가 필요할 수 있습니다.
3.  **모바일**: POM은 모바일에서 매우 비쌉니다(Looping & Texture Fetching). 모바일에서는 단순 Offset Mapping(1단계)만 쓰거나 아예 노말 맵으로 만족하는 것이 좋습니다. POM은 PC/콘솔용 High Quality 옵션입니다.

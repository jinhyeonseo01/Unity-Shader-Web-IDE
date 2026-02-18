# 고급 노이즈 알고리즘 및 쉐이더 패턴

## 1. 개요: 절차적 텍스처링의 세계

텍스처 파일 없이 수학 함수만으로 패턴을 만드는 것은 **메모리 절약**, **무한한 해상도**, **동적 애니메이션**이라는 강력한 이점을 가집니다.
이 문서는 단순한 Random 함수를 넘어, 실무에서 쓰는 고급 노이즈 알고리즘을 다룹니다.

---

## 2. 기본기: Hash & Value Noise

모든 노이즈의 근간이 되는 의사 난수(Pseudo Random) 생성기입니다.

### 2.1 One-Liner Hash (Gold Noise)

가장 빠르고 분포가 좋은 해시 함수입니다. (uv는 큰 좌표값이어도 됨).

```hlsl
float hash12(float2 p)
{
    float3 p3  = frac(float3(p.xyx) * .1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}
```

### 2.2 Value Noise (부드러운 블록)

격자(Integer grid)의 꼭지점에 랜덤 값을 할당하고, 그 사이를 부드러운 곡선(Smoothstep)으로 보간합니다. 구름보다는 **지형의 높낮이**나 **부드러운 컬러 그라데이션**에 적합합니다.

```hlsl
float value_noise(float2 uv)
{
    float2 i = floor(uv);
    float2 f = frac(uv);

    // 이웃한 4개 격자점의 랜덤 값 가져오기
    float a = hash12(i);
    float b = hash12(i + float2(1.0, 0.0));
    float c = hash12(i + float2(0.0, 1.0));
    float d = hash12(i + float2(1.0, 1.0));

    // Quintic Curve (f^3 * (6f^2 - 15f + 10))
    // Smoothstep(f*f*(3-2f))보다 미분값이 연속적이어서 퀄리티가 좋음
    float2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

    return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
```

---

## 3. 고급: Gradient Noise (Perlin / Simplex)

Value Noise가 격자점에 '값'을 할당한다면, Gradient Noise는 **'기울기 벡터(Gradient Vector)'**를 할당합니다.
Perlin Noise가 대표적이며, 자연물(구름, 불, 물) 표현에 필수입니다.

### 3.1 Perlin Noise (2D Implementation)

```hlsl
float2 hash22(float2 p) {
    float3 p3 = frac(float3(p.xyx) * float3(.1031, .1030, .0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.xx+p3.yz)*p3.zy) * 2.0 - 1.0; // -1 ~ 1 벡터 반환
}

float perlin_noise(float2 uv)
{
    float2 i = floor(uv);
    float2 f = frac(uv);
    float2 u = f*f*(3.0-2.0*f);

    return lerp( lerp( dot( hash22(i + float2(0.0,0.0) ), f - float2(0.0,0.0) ),
                       dot( hash22(i + float2(1.0,0.0) ), f - float2(1.0,0.0) ), u.x),
                 lerp( dot( hash22(i + float2(0.0,1.0) ), f - float2(0.0,1.0) ),
                       dot( hash22(i + float2(1.0,1.0) ), f - float2(1.0,1.0) ), u.x), u.y);
}
```

---

## 4. 패턴: Voronoi (Cellular Noise)

세포 분열, 갈라진 땅, 물방울 패턴을 만들 때 사용합니다. 격자점까지의 **'거리(Distance)'**를 계산합니다.

```hlsl
float voronoi(float2 uv, float randomness)
{
    float2 i = floor(uv);
    float2 f = frac(uv);

    float minDist = 1.0;

    // 3x3 이웃 검사 (자신 포함 주변 9개 타일 확인)
    for(int y = -1; y <= 1; y++)
    {
        for(int x = -1; x <= 1; x++)
        {
            float2 neighbor = float2(x, y);
            float2 pointPos = hash22(i + neighbor); // 0~1 랜덤 위치

            // randomness로 격자 정렬 <-> 완전 랜덤 조절
            pointPos = 0.5 + 0.5 * sin(_Time.y + 6.2831 * pointPos); // 애니메이션

            float2 diff = neighbor + pointPos - f;
            float dist = length(diff);

            minDist = min(minDist, dist);
        }
    }
    return minDist;
}
```

---

## 5. Domain Warping (FBM 응용)

노이즈의 좌표(Domain)를 다른 노이즈로 비틀어서(Warping) 매우 복잡하고 유기적인 패턴(대리석, 화염)을 만듭니다.

```hlsl
float pattern(float2 uv)
{
    // 1차 변형
    float2 q = float2( fbm(uv), fbm(uv + float2(5.2, 1.3)) );

    // 2차 변형 (q를 넣음)
    float2 r = float2( fbm(uv + 4.0*q + float2(1.7, 9.2)),
                       fbm(uv + 4.0*q + float2(8.3, 2.8)) );

    // 최종 FBM
    return fbm(uv + 4.0*r);
}
```

- **TiP**: `uv`에 `_Time`을 더해주면 연기처럼 흐르는 효과가 됩니다.

---

## 6. 성능 (Performance)

절차적 노이즈는 **ALU(연산 장치) 부하**가 매우 큽니다.
텍스처 샘플링(tex2D)보다 느릴 수 있습니다.

- **모바일 최적화**: 가능하다면 포토샵이나 Substance Designer에서 노이즈 텍스처를 구워서(`Baking`) 사용하세요. `SAMPLE_TEXTURE2D`가 훨씬 가볍고 싸게 먹힙니다.
- **실시간 생성**: 무한히 반복되지 않아야 하거나(지형), 3D 볼륨 텍스처가 필요할 때만 HLSL 코드를 직접 쓰세요.

# 가우시안 블러 (Gaussian Blur) 알고리즘 및 최적화

## 1. 개요: 블러는 렌더링 비용이 비싸다

블러(Blur)는 주변 픽셀을 여러 개 읽어서(Sampling) 평균을 내는 작업입니다.
단순 무식하게 5x5 블러를 하려면 픽셀당 25번 텍스처를 읽어야 합니다(Fetch). FHD 해상도라면 매 프레임 수천만 번의 텍스처 접근이 발생하여 스마트폰이 터질 수 있습니다.

따라서 **알고리즘적 최적화(Separable Filtering)**와 **해상도 조절(Downsampling)**이 필수입니다.

---

## 2. Separable Kernel (분리 커널)

2차원 Gaussian 분포 함수는 수학적으로 **"X축 1D 함수 x Y축 1D 함수"** 로 분리될 수 있습니다.
이 성질을 이용하면 $O(N^2)$ 복잡도를 $O(2N)$으로 줄일 수 있습니다.

- **기존 방식 (N\*N)**: 9x9 커널 = 81번 샘플링.
- **Two-Pass 방식 (N+N)**: 가로로 9번 + 세로로 9번 = 18번 샘플링. (4.5배 빠름)

### Shader 구현 (Two-Pass)

가로, 세로 쉐이더 코드는 거의 똑같고 오프셋 방향만 다릅니다.

```hlsl
// Pixel Shader Utility
half4 GaussianBlur(float2 uv, float2 dir, float res)
{
    half4 color = 0;
    float offsets[] = { -3.23076923, -1.38461538, 0.0, 1.38461538, 3.23076923 };
    float weights[] = { 0.07027027, 0.31621622, 0.22702703, 0.31621622, 0.07027027 };

    for(int i=0; i<5; i++)
    {
        float2 offsetUV = uv + dir * offsets[i] * res; // res = 1.0 / ScreenSize
        color += SAMPLE_TEXTURE2D(_BlitTexture, sampler_LinearClamp, offsetUV) * weights[i];
    }
    return color;
}
```

- **Linear Sampling Trick**: 텍스처 필터(Bilinear)를 이용하여 텍셀 사이를 찍으면 자동으로 평균값이 나옵니다. 이를 이용해 샘플링 횟수를 더 줄일 수 있습니다.

---

## 3. Downsampling / Upsampling (듀얼 필터링)

블러의 품질을 높이면서 성능도 잡는 표준 기법(Bloom 구현의 기초)입니다.

1.  **Downsampling**: 화면을 절반 크기(1/2) 텍스처로 복사하면서 4픽셀 평균을 냅니다. 이를 여러 번 반복(1/4, 1/8...)합니다. 해상도가 줄어들면 적은 횟수의 샘플링으로도 화면 전체를 덮는 거대한 블러 효과를 낼 수 있습니다.
2.  **Upsampling**: 작아진 텍스처를 다시 원래 크기로 키우면서 부드럽게 섞습니다.

### Render Graph 구성 (Ping-Pong)

Render Graph에서는 임시 텍스처를 여러 장 만들어서 핑퐁을 칩니다.

```mermaid
graph LR
    Origin[Original (Full)] --> Down1[Temp1 (Half)]
    Down1 --> Down2[Temp2 (Quarter)]
    Down2 --> BlurH[Blur Pass (H)]
    BlurH --> BlurV[Blur Pass (V)]
    BlurV --> Up[Result (Full)]
```

### 코드 예시 (Downsample)

```csharp
// Render Graph Pass에서
TextureDesc descHalf = sourceDesc;
descHalf.width /= 2;
descHalf.height /= 2;
TextureHandle halfTex = renderGraph.CreateTexture(descHalf);

// Blit Pass를 통해 다운샘플링 수행 (Bilinear Filter 필수)
Blitter.BlitTexture(cmd, source, halfTex, material, 0);
```

---

## 4. Kawase Blur vs Gaussian Blur vs Box Blur

| 방식              | 설명                                        | 장점                                                        | 단점                             | 추천 용도                       |
| :---------------- | :------------------------------------------ | :---------------------------------------------------------- | :------------------------------- | :------------------------------ |
| **Box Blur**      | 그냥 주변 평균. 가중치 없음.                | 가장 빠름.                                                  | 결과가 네모낳게 각짐. 품질 낮음. | 극도로 빠른 성능이 필요할 때.   |
| **Gaussian Blur** | 종 모양(Bell-curve) 가중치.                 | 품질 좋음.                                                  | Two-Pass가 강제됨(DrawCall 2배). | 일반적인 후처리. UI 백그라운드. |
| **Kawase Blur**   | 여러 번의 Pass를 돌리며 오프셋을 점점 벌림. | 가우시안보다 빠르고(샘플링 적음) 품질 매우 좋음(보케 느낌). | 구현이 조금 복잡함.              | **Bloom**, 고품질 블러.         |

### 추천: 모바일에서는 Kawase Blur

Kawase Blur(혹은 Dual Blur)가 동일한 퀄리티 대비 Gaussian보다 1.5~2배 빠릅니다. 최신 모바일 게임에서는 대부분 이 방식을 씁니다.

```hlsl
// Kawase Blur Iteration
// 패스를 반복할수록 offset 값을 늘려나갑니다 (0, 1, 2, 3...)
float2 offset = (float2(_Iteration, _Iteration) + 0.5) * _TexelSize;
// 4개의 코너 샘플링 후 평균
```

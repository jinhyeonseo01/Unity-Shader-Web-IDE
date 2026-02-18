# 공간 변환 (Space Transformations) 완벽 가이드

## 1. 렌더링 파이프라인의 좌표계 흐름

쉐이더(특히 Vertex Shader)의 주 임무는 3D 데이터를 2D 화면으로 옮기는 것입니다. 이 과정에서 데이터는 5단계의 공간(Space)을 거칩니다.

| 단계 | 좌표계 (Space)        | 설명                                                       | 데이터 예시               |
| :--- | :-------------------- | :--------------------------------------------------------- | :------------------------ |
| 1    | **Object Space (OS)** | 로컬 좌표. 모델의 중심점(Pivot) 기준.                      | `input.positionOS`        |
| 2    | **World Space (WS)**  | 월드 좌표. 씬(Scene)의 원점(0,0,0) 기준.                   | 라이팅 계산의 기준        |
| 3    | **View Space (VS)**   | 카메라 좌표. 카메라가 원점. Z축은 카메라가 보는 방향.거리. | 깊이(Depth) 계산          |
| 4    | **Clip Space (CS)**   | 투영 변환 후. 동차 좌표계(Homogeneous). `w` 성분이 존재함. | `output.positionCS`       |
| 5    | **Screen Space (SS)** | 픽셀(Fragment) 좌표. 모니터 해상도 기준 (예: 1920x1080).   | `input.positionSS` (Frag) |

---

## 2. URP 핵심 변환 함수 (`Core.hlsl`)

Unity URP는 복잡한 행렬 곱셈(`mul(UNITY_MATRIX_MVP, v)`)을 직접 하지 않도록 헬퍼 함수를 제공합니다.

### 2.1 위치(Position) 변환

가장 빈번하게 사용되는 변환들입니다.

```hlsl
// 1. Local -> World (가장 많이 씀)
// 버텍스 쉐이더: 조명 계산을 위해 월드 위치가 필요함
float3 positionWS = TransformObjectToWorld(input.positionOS);

// 2. World -> Homogeneous Clip (필수)
// 버텍스 쉐이더의 최종 출력값 (SV_POSITION)
float4 positionCS = TransformWorldToHClip(positionWS);

// 3. Local -> Clip (단축형)
// 월드 위치가 필요 없고 그림만 그리면 될 때 (Unlit 등)
float4 positionCS = TransformObjectToHClip(input.positionOS);
```

### 2.2 벡터(Normal/Tangent) 변환

**주의**: 위치(Position)와 방향(Direction)은 변환 방식이 다릅니다. 위치는 `이동(Translation)`의 영향을 받지만, 방향은 받지 않아야 합니다. 또한 스케일이 비균등(Non-uniform Scale)할 때 법선이 찌그러지는 것을 막기 위해 `Inverse Transpose` 행렬을 써야 합니다. URP 함수는 이를 알아서 처리해줍니다.

```hlsl
// 1. 법선 벡터 변환 (Normal)
// 내부적으로 Normalize를 수행하므로 안전함.
float3 normalWS = TransformObjectToWorldNormal(input.normalOS);

// 2. 일반 방향 벡터 변환 (Direction)
// Normalize를 수행하지 않음. 단순 회전/스케일만 적용. ViewDir 등에 사용.
float3 viewDirWS = TransformObjectToWorldDir(input.viewDirOS);
```

---

## 3. 쉐이더 변수 (Uniforms) 깊이 알기

좌표 변환을 위해 Unity가 자동으로 채워주는 행렬 변수들입니다. (직접 선언할 필요 없음, `hlsl` 인클루드 시 자동 포함).

| 변수명                | 설명                  | 비고                          |
| :-------------------- | :-------------------- | :---------------------------- |
| `unity_ObjectToWorld` | Model Matrix (M)      | 로컬 -> 월드                  |
| `unity_WorldToObject` | Inverse Model (M^-1)  | 월드 -> 로컬 (법선 변환용)    |
| `unity_MatrixV`       | View Matrix (V)       | 월드 -> 뷰                    |
| `unity_MatrixP`       | Projection Matrix (P) | 뷰 -> 클립                    |
| `unity_MatrixVP`      | View \* Projection    | 월드 -> 클립 (가장 많이 쓰임) |

---

## 4. 고급: 빌보드(Billboard) 및 커스텀 조작

쉐이더에서 직접 좌표 행렬을 조작해야 할 때가 있습니다.

### 4.1 카메라를 바라보는 빌보드 구현

버텍스 쉐이더에서 View Matrix의 회전 성분을 제거하면 항상 카메라를 정면으로 바라보는 빌보드를 만들 수 있습니다.

```hlsl
// 간단한 빌보드 로직
// 1. 뷰 공간으로 이동 (회전 적용됨)
float3 posVS = TransformWorldToView(TransformObjectToWorld(input.positionOS));

// 2. 뷰 공간에서 원래의 로컬 오프셋만큼만 이동 (회전을 무시하게 됨)
//    (정확히는 모델 원점만 뷰로 보내고, 버텍스 오프셋을 더함)
float3 centerWS = TransformObjectToWorld(float3(0,0,0)); // 모델 중심
float3 centerVS = TransformWorldToView(centerWS);
float3 posVS_Billboard = centerVS + input.positionOS; // 카메라 기준 평면 전개

float4 posCS = TransformWViewToHClip(posVS_Billboard);
```

### 4.2 Z-Fighting 해결 (Polygon Offset)

좌표 변환 후 클립 공간의 Z값(깊이)을 아주 미세하게 조작하여, 겹쳐 있는 두 물체 중 하나를 무조건 앞에 그리게 할 수 있습니다.

```hlsl
float4 posCS = TransformObjectToHClip(input.positionOS);

#if defined(UNITY_REVERSED_Z)
    posCS.z -= 0.0001; // 숫자가 작아지면(0에 가까워지면) 멀어짐/가까워짐 (플랫폼별 확인 필요)
#else
    posCS.z += 0.0001;
#endif
```

> **Unity 6 팁**: Unity 6는 Reverse Z (먼 곳이 0, 가까운 곳이 1) 버퍼를 기본으로 사용합니다. 깊이 조작 시 `UNITY_REVERSED_Z` 매크로 확인이 필수입니다.

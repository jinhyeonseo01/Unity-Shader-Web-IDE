# URP 쉐이더 라이브러리 구조 심층 분석

## 1. 개요: URP의 뼈대

직접 쉐이더를 짜다 보면 "이 함수 어디 있지?", "이 변수 이름이 뭐였더라?" 하고 헤맬 때가 많습니다.
Unity URP의 모든 HLSL 코드는 **`Packages/com.unity.render-pipelines.universal/ShaderLibrary/`** 경로에 모여 있습니다.
이 파일들의 구조를 머릿속에 넣어두면 구글링 없이도 쉐이더를 자유자재로 다룰 수 있습니다.

---

## 2. 핵심 파일 구조 (Core Files)

가장 빈번하게 `#include` 하는 파일들입니다.

### 2.1 `Core.hlsl` (필수 포함)

- **역할**: URP 쉐이더의 진입점. 기본적인 매크로, 수학 함수, 공용 구조체를 포함합니다.
- **포함된 파일들**: `Common.hlsl`, `Input.hlsl` 등 기초 파일을 자동으로 끌고 옵니다.
- **주요 기능**:
  - `TransformObjectToWorld`, `TransformWorldToHClip` 등 공간 변환 함수.
  - `VertexPositionInputs`, `VertexNormalInputs` 구조체 제공.

### 2.2 `Lighting.hlsl` (조명 연산)

- **역할**: PBR, Blinn-Phong 등 조명 모델과 관련된 모든 함수.
- **주요 기능**:
  - `GetMainLight()`, `GetAdditionalLight()`: 라이트 데이터 접근.
  - `UniversalFragmentPBR()`: 표준 PBR 렌더링.
  - `CalculateShadows()`: 그림자 계산.
  - `SampleSH()`: 라이트 프로브(SH) 샘플링.

### 2.3 `ShaderVariablesFunctions.hlsl` (유니폼 변수)

- **역할**: Unity가 자동으로 채워주는 전역 변수(Uniforms)와 접근 함수들.
- **주요 변수**:
  - `_Time`: 시간 (`x`: t/20, `y`: t, `z`: 2t, `w`: 3t).
  - `_WorldSpaceCameraPos`: 카메라 월드 위치.
  - `unity_MatrixVP`: 뷰-프로젝션 행렬.
  - `unity_ObjectToWorld`: 로컬-월드 행렬.

### 2.4 `Input.hlsl` & `SurfaceInput.hlsl`

- **역할**: 텍스처 샘플링 매크로, 기본적인 Material Property (`_BaseMap`, `_BaseColor` 등) 정의.

---

## 3. 내부 함수 탐구 (Deep Dive)

자주 쓰이지만 어디 있는지 몰랐던 보석 같은 함수들입니다.

### 3.1 수학 및 유틸리티 (`Common.hlsl`)

- `SafeNormalize(v)`: 길이가 0인 벡터가 들어와도 에러(NaN) 안 나게 막아주는 정규화 함수.
- `Luminance(color)`: RGB 색상을 흑백 밝기(Greyscale)로 변환 (`dot(color, float3(0.2126, 0.7152, 0.0722))`).
- `IsGammaSpace()`: 현재 프로젝트가 감마 세팅인지 선형(Linear) 세팅인지 확인.

### 3.2 패킹/언패킹 (`Packing.hlsl`)

- `PackNormalOct(v)`: 노말 벡터를 압축할 때 사용.
- `UnpackNormal(v)`: 텍스처에서 읽은 노말 값을 올바른 벡터로 변환.

### 3.3 색상 변환 (`Color.hlsl`)

- `LinearToSRGB(c)`, `SRGBToLinear(c)`: 감마 보정.
- `RGBToHSV(c)`, `HSVToRGB(c)`: RGB <-> HSV 변환.

---

## 4. 직접 파일 열어보기 (필수 스킬)

문서보다 코드가 더 정확합니다. VS Code나 Visual Studio에서 직접 라이브러리 파일을 열어보는 습관을 들이세요.

1.  프로젝트 뷰의 `Packages/Universal RP/ShaderLibrary` 폴더를 찾습니다.
2.  `Lighting.hlsl`을 더블 클릭합니다.
3.  `Ctrl + F`로 `struct Light`를 검색해봅니다.
    - `direction`, `color`, `shadowAttenuation` 등의 멤버 변수가 어떻게 정의되어 있는지 눈으로 확인하면 이해가 100배 빠릅니다.

> **팁**: Unity 버전이 업데이트되면 이 라이브러리 파일들도 내용(함수 인자 등)이 바뀝니다. 에러가 나면 무조건 원본 파일을 열어서 시그니처를 확인하세요.

---

## 5. 참고 자료 (External Links)

- [Unity URP Graphics GitHub](https://github.com/Unity-Technologies/Graphics/tree/master/Packages/com.unity.render-pipelines.universal/ShaderLibrary): 최신 버전 URP 쉐이더 소스 코드 저장소.
- [HLSL Intrinsic Functions (Microsoft)](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-intrinsic-functions): HLSL 내장 함수 공식 문서.

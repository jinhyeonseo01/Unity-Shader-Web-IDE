# 워크스페이스 탐색기·템플릿·통합 탐색기 검토 (2026-12-03)

사용자 요청(2026-12-03): 워크스페이스의 조작 버튼 배치, 폴더 우클릭 메뉴, 워크스페이스 선택 UI를 검수하고, 나중에 IDE 버전에서 사용자의 Unity 프로젝트 셰이더 폴더 구조를 보여 줄 것을 염두에 두고 방향을 정한다. 생성 템플릿의 종류와 내용을 검토한다. Graph에서 워크스페이스 그래프도 보이도록, 워크스페이스와 Shaders의 파일 보기를 하나의 탐색기 체계로 묶는 방향을 검토한다.

## 1. 현재 상태

탐색기 머리(`ui/layout-markup.ts`):

- 제목 "탐색기" 옆 아이콘 4개: 새 폴더, 새 파일, ZIP 불러오기, ZIP 내보내기.
- 워크스페이스 페이지에서는 상단 도구줄의 "내보내기"도 `exportWorkspaceZip()`을 부른다(`bootstrap/workbench-pages-actions.ts`). 같은 동작이 두 군데 있다.
- 그 아래 워크스페이스 `<select>`("Workspace 1")와 ⋮ 메뉴(만들기·이름 바꾸기·삭제), 검색창, 트리. 루트는 `Assets`에 "WORKSPACE" 배지.

우클릭 메뉴(`workspace/context-menu.ts` `getWorkspaceContextActions`):

- 파일: 열기 → 복제 → 상대 경로 복사 → 이름 바꾸기 → **삭제** → 복사 → 잘라내기 → 붙여넣기.
- 폴더·빈 곳: 새 파일 → 새 폴더 → 모두 접기 → 모두 펼치기 → 복제 → 경로 복사 → 이름 바꾸기 → 삭제 → 복사 → 잘라내기 → 붙여넣기.
- 구분선이 없다(`shared/ui/context-menu.ts`에 구분선 개념이 없음). 삭제가 복사·잘라내기보다 위에 있다. 단축키 표시가 없다.
- 이름 바꾸기는 모달 대화상자, 삭제는 확인 대화상자.

Shaders 페이지는 별도의 패키지 탐색기(읽기 전용)를 쓰고, Graph(`scripts/reference-graph`)는 패키지 manifest(파일 + include 간선, Index v5)만 받는다.

## 2. 표준 도구는 어떻게 하나

VS Code 탐색기:

- 영역 제목줄에 마우스를 올리면 보이는 아이콘: 새 파일, 새 폴더, 새로 고침, 모두 접기. 가져오기·내보내기 같은 드문 동작은 넣지 않는다(⋯ 메뉴나 명령 팔레트).
- 우클릭 메뉴는 구분선으로 묶는다: 새 파일·새 폴더 | (파일) 열기 계열 | 잘라내기·복사·붙여넣기 | 경로 복사·상대 경로 복사 | 이름 바꾸기(F2)·삭제(Delete). 파괴적 동작이 맨 끝.
- 이름 바꾸기와 새 파일은 트리 안에서 바로 입력(인라인). 모달을 띄우지 않는다.
- 다중 루트 워크스페이스: 트리 최상단에 루트 폴더가 여럿 나란히 놓인다.
- 워크스페이스 전환은 드롭다운이 아니라 제목(워크스페이스 이름)과 "최근 항목 열기"로 한다.

Unity Project 창:

- 한 창에 `Assets`(편집 가능)와 `Packages`(패키지별 폴더, 대부분 읽기 전용)가 함께 있다.
- 만들기(Create) 메뉴는 종류별로 묶인다: Shader → Standard Surface / Unlit / Image Effect / Compute, Shader Graph → URP → Lit / Unlit / …
- 읽기 전용 패키지 파일은 같은 트리에서 보이고 열 수 있지만, 수정하려면 복사해서 `Assets`로 가져와야 한다.

JetBrains Rider(Unity 지원):

- Unity Explorer 탭에서 `Assets`·`Packages`·`Scratches`를 한 트리로 보이고, 패키지는 읽기 전용 표시를 한다.

## 3. 개선 방향

목표 모델: **Unity Project 창처럼 한 탐색기에 `Assets`(내 워크스페이스, 편집 가능)와 `Packages`(URP·Core·Built-in, 읽기 전용)를 함께 둔다.** 나중에 IDE 버전에서 실제 Unity 프로젝트를 열면 `Assets`가 그 프로젝트의 셰이더 폴더가 되고, `Packages`는 프로젝트가 쓰는 패키지 버전이 된다. 지금 구조를 그쪽으로 옮겨 두면 IDE 버전에서 다시 짜지 않아도 된다.

### 3.1 탐색기 머리 (바로 할 것)

- 제목줄 아이콘을 VS Code 순서로: 새 파일, 새 폴더, 모두 접기. ZIP 불러오기·내보내기는 ⋯ 메뉴로 내린다.
- 상단 도구줄 "내보내기"와 탐색기 "ZIP 내보내기" 중복을 없앤다. 도구줄은 페이지마다 "현재 문서 내보내기"로 뜻을 통일하고(워크스페이스에서는 현재 파일), 워크스페이스 ZIP은 탐색기 ⋯ 메뉴에만 둔다.

### 3.2 우클릭 메뉴 (바로 할 것)

- 그룹과 구분선을 넣는다:
  1. 새 파일, 새 폴더 (폴더·빈 곳)
  2. 열기 (파일)
  3. 잘라내기, 복사, 붙여넣기, 복제
  4. 경로 복사, 상대 경로 복사
  5. 이름 바꾸기, 삭제 (삭제는 맨 끝, 위험 표시)
  6. 모두 접기, 모두 펼치기 (폴더·빈 곳)
- 단축키를 오른쪽에 회색으로 표시한다(F2, Delete, Ctrl+X/C/V/D, Ctrl+Shift+C). 이 키들은 트리에 포커스가 있을 때 이미 동작한다(`workspace-runtime-controller.ts`의 keydown 처리). 메뉴에 보이지 않았을 뿐이다.
- `shared/ui/context-menu.ts`에 구분선(`{ separator: true }`)과 단축키 문자열을 더한다.

### 3.3 새 파일 만들기 흐름 (다음 단계)

- 지금은 "새 파일" 대화상자에서 템플릿을 고른다. Unity의 Create 메뉴처럼 우클릭 → "새 셰이더 ▸" 하위 메뉴에 종류별 템플릿(§4)을 두고, 고르면 트리 안에서 이름을 입력하게 한다.
- 이름 바꾸기도 인라인 입력으로 바꾼다. 모달은 삭제 확인에만 남긴다.

### 3.4 워크스페이스 선택 (다음 단계)

- `<select>` + ⋮ 대신, 트리의 `Assets` 루트 줄 자체를 워크스페이스 전환기로 만든다: 루트 이름 옆 ▾를 누르면 워크스페이스 목록, 새로 만들기, 이름 바꾸기, 삭제. VS Code에서 워크스페이스 이름이 탐색기 제목에 오는 것과 같은 자리다.
- IDE 버전에서는 같은 자리가 "Unity 프로젝트 열기/최근 프로젝트"가 된다. 지금의 "워크스페이스 N개"는 그때 "로컬 스크래치 프로젝트"로 남는다.

## 4. 템플릿 검토

기준 셋(사용자 2026-12-03): ① 새 셰이더를 시작할 뼈대로 좋은가(읽기 쉽고, 고칠 곳이 템플릿 안에 있고, 확장 방향이 보이는가) ② 제공 종류가 적절하고 좋은 예시인가 ③ 초기 코드가 최신 URP(17.6) 코드와 맞는가. 원본은 `Packages/`의 URP·Core 17.6.

### 4.1 템플릿별

**`shader-urp-forward` (`.shader` 기본값, BlinnPhong 조명)**

- ① 뼈대: 좋다. `Starter*` 이름으로 패키지 구조체와 겹치지 않고, `UnityPerMaterial` CBUFFER(SRP Batcher), 표면·입력 데이터 초기화 함수가 나뉘어 있어 고칠 곳이 분명하다. ShadowCaster·DepthOnly·DepthNormalsOnly·Meta는 패키지 패스 파일을 재사용해 짧다. 끝의 확장 안내 주석(GBuffer, MotionVectors, Universal2D)도 쓸모 있다.
- ③ URP 부합(7g에서 고침):
  - GI가 `SampleSH`뿐이었다. Unity 6의 적응형 프로브 볼륨(APV)을 켠 프로젝트에서는 앰비언트 프로브만 받는다. SimpleLit처럼 `ProbeVolumeVariants.hlsl`을 넣고 `PROBE_VOLUMES_L1/L2`일 때 `SampleProbeVolumePixel`로 바꿨다.
  - `inputData.shadowMask`가 0이었다. UnlitForwardPass처럼 `half4(1,1,1,1)`.
  - 소프트 섀도 단계(`_SHADOWS_SOFT_LOW/MEDIUM/HIGH`, Lit과 같은 한 줄 형태), `_SCREEN_SPACE_OCCLUSION`, `_LIGHT_LAYERS` 추가(BlinnPhong 경로가 이미 처리하는 키워드).
  - Meta 패스에 `EDITOR_VISUALIZATION`(Lit·SimpleLit Meta와 같음).
  - 라이트맵·LOD 크로스페이드·`DOTS.hlsl`(GPU Resident Drawer)은 모든 패스에 손대야 해서 주석 안내로 남긴다.
- PBR로 바꾸는 자리(`UniversalFragmentPBR`)를 주석으로 안내한다(7h-2).

**`shader-urp-fullscreen-blit`**

- ③ 자체 정점 셰이더와 `_BlitTexture`·`_BlitScaleBias`를 직접 선언하고 `Core.hlsl` 뒤에 `Common.hlsl`을 또 넣었다. URP 패키지 셰이더(Bloom, CameraMotionBlur, HDRDebugView)는 Core `Runtime/Utilities/Blit.hlsl`의 `Vert`를 쓴다. 7g에서 그 방식으로 바꿨다(동적 해상도 스케일도 `Vert`가 처리).
- ① 뼈대로 좋다(색 보정 한 가지 예). Full Screen Pass Renderer Feature에서 쓰려면 Requirements에 Color가 필요하다는 안내가 있으면 더 좋다(7h).

**`shader-urp-particles-unlit`**

- ③ `HLSLINCLUDE #pragma never_use_dxc`와 "패키지 지침"이라는 주석은 17.6 ParticlesUnlit.shader에 없다(패키지 안에서는 `XR/XRMirrorView.shader`만 쓴다). 7g에서 지웠다.
- ① 뼈대로는 약하다. 패스 본문이 전부 패키지의 `ParticlesUnlitForwardPass.hlsl` 등을 include하고 `CustomEditor`도 패키지 GUI라서, 사용자가 이 파일에서 바꿀 수 있는 것이 거의 없다. 사실상 패키지 셰이더 사본이다. 7h-2에서 정점 색, 블렌드 모드, 포그, 소프트 파티클(`DeclareDepthTexture.hlsl`)을 템플릿 안에 직접 쓴 짧은 셰이더로 바꿨다. 플립북과 메시 파티클 인스턴싱은 다음 단계 주석으로 안내한다.

**`shader-urp-ugui-image`**

- ③ 스텐실·RectMask2D(`_ClipRect`, 소프트니스)·알파 클립 계약은 맞다. Unity 기본 UI 셰이더의 `_TextureSampleAdd`(Alpha8 글꼴 텍스처용)가 없는데, Image 전용이라 괜찮다. 주석 한 줄로 밝힌다(7h).
- ① 좋은 뼈대.

**`hlsl-urp-include` (`.hlsl` 기본값)**

- ① include guard, 구조체 + 함수 하나로 "헬퍼 include" 예로 충분하다. ③ `SampleSH`만 쓰는 점은 forward와 같은 한계지만 헬퍼 예시라 주석으로만 밝힌다.

**`hlsl-shadergraph-custom-function`**

- ① ③ 좋다. `_float`/`_half` 두 진입점, `SHADERGRAPH_PREVIEW` 분기, 노드 Name과 함수 이름을 맞추라는 안내가 Shader Graph 17.6 규칙과 맞다.

**`hlsli-shared-include`**

- `SafeNormal`이 `normalize(n + half3(0,0,1e-5))`로 +Z 쪽으로 치우친다. Core `Common.hlsl`의 `SafeNormalize`를 쓰면 된다(7h). Unity 문서가 셰이더 include 확장자로 드는 것은 `.hlsl`·`.cginc`이므로 이 종류는 우선순위가 낮다.

**`cginc-legacy-include`**

- Built-in 렌더 파이프라인용 예시다. `fixed`와 `0.5h` 접미사를 섞어 쓴다(7h에서 정리). URP 학습 흐름에서는 목록 끝으로 내린다.

**`compute-rwtexture-kernel`, `urtshader-unified-rt`, `txt-empty`**

- 컴퓨트는 범위 검사가 있는 최소 커널로 좋다. Unified RT는 Core `UnifiedRayTracing/Bindings.hlsl`의 `UNIFIED_RT_*` 계약과 맞는다.

### 4.2 종류가 적절한가

- **빠진 것: URP Unlit 최소 셰이더.** Unity의 Create > Shader > Unlit Shader에 해당하는, 학습자가 가장 먼저 찾는 출발점이다. 지금 `.shader` 기본값이 조명·그림자·패스 다섯 개를 갖춘 forward 템플릿이라 첫 파일로는 무겁다. 7h에서 `shader-urp-unlit`(UnlitForwardPass 방식: `UniversalForward` 패스 하나 + DepthOnly·DepthNormalsOnly, 텍스처·색·포그·알파 클립)을 더하고 `.shader` 기본값으로 삼는다. 지금 forward 템플릿은 "Simple Lit (Blinn-Phong)"으로 이름을 밝힌다.
- **PBR Lit**은 forward 템플릿의 `UniversalFragmentBlinnPhong`을 `UniversalFragmentPBR`로 바꾸는 주석 안내로 충분하다. 종류를 늘리지 않는다.
- **파티클**은 위처럼 패키지 사본에서 직접 쓴 짧은 셰이더로.
- 목록 순서: Unlit → Simple Lit → Fullscreen → UI → Particles → Shader Graph Custom Function → HLSL include → Compute → Unified RT → HLSLI → CGINC → TXT.

## 5. Shaders·워크스페이스·Graph를 하나의 탐색기 체계로

지금은 세 화면이 각자 파일 목록을 가진다. 방향:

1. **파일 출처를 하나의 트리 모델로.** 루트 둘: `Assets`(가상 워크스페이스 파일, 편집 가능)와 `Packages`(빌드 시 manifest의 패키지 파일, 읽기 전용). Shaders 페이지와 워크스페이스 페이지는 같은 트리 컴포넌트를 쓰고, 페이지에 따라 펼쳐 두는 루트만 다르다. 패키지 파일 우클릭에는 "워크스페이스로 복사"(지금의 localize)가 들어간다.
2. **Graph는 같은 모델을 입력으로.** `ReferenceGraphManifest`(파일 + include 간선)를 패키지 manifest와 워크스페이스 overlay를 합쳐 만든다. 워크스페이스 파일의 include 간선은 이미 분석 워커가 해석하므로(가상 파일 → 패키지 파일 경로 해석), 그 결과를 manifest 모양으로 내보내면 된다. 워크스페이스 노드는 다른 색으로 표시하고, 노드를 누르면 워크스페이스 페이지의 그 파일을 연다.
3. **탐색기에서 그래프로.** 트리 우클릭에 "그래프에서 보기"를 두고 그 파일을 루트로 Graph를 연다. 반대로 Graph 노드에서 "탐색기에서 보기".

순서: 3.2(메뉴)와 4의 URP 부합 수정(7g) → 4.2 종류 정리(7h) → 3.1(머리 정리) → 3.3·3.4(인라인 입력, 루트 전환기) → 5-1(트리 모델 통합) → 5-2·5-3(Graph overlay). 5는 R9 이후 별도 단계로 계획에 올린다.

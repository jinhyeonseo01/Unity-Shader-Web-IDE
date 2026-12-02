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
- 단축키를 오른쪽에 회색으로 표시(F2, Delete, Ctrl+C/X/V)하고, 트리에 포커스가 있을 때 실제로 동작하게 한다.
- `shared/ui/context-menu.ts`에 구분선(`{ separator: true }`)과 단축키 문자열을 더한다.

### 3.3 새 파일 만들기 흐름 (다음 단계)

- 지금은 "새 파일" 대화상자에서 템플릿을 고른다. Unity의 Create 메뉴처럼 우클릭 → "새 셰이더 ▸" 하위 메뉴에 종류별 템플릿(§4)을 두고, 고르면 트리 안에서 이름을 입력하게 한다.
- 이름 바꾸기도 인라인 입력으로 바꾼다. 모달은 삭제 확인에만 남긴다.

### 3.4 워크스페이스 선택 (다음 단계)

- `<select>` + ⋮ 대신, 트리의 `Assets` 루트 줄 자체를 워크스페이스 전환기로 만든다: 루트 이름 옆 ▾를 누르면 워크스페이스 목록, 새로 만들기, 이름 바꾸기, 삭제. VS Code에서 워크스페이스 이름이 탐색기 제목에 오는 것과 같은 자리다.
- IDE 버전에서는 같은 자리가 "Unity 프로젝트 열기/최근 프로젝트"가 된다. 지금의 "워크스페이스 N개"는 그때 "로컬 스크래치 프로젝트"로 남는다.

## 4. 템플릿 검토

URP 17.6 패키지 원본(`Packages/`)과 맞춰 본 결과.

| 템플릿 | 판단 | 할 일 |
| --- | --- | --- |
| `shader-urp-forward` | 구조는 맞다(ForwardOnly + ShadowCaster·DepthOnly·DepthNormalsOnly·Meta, BlinnPhong). 빠진 키워드가 있다 | 소프트 섀도 단계(`_SHADOWS_SOFT_LOW/MEDIUM/HIGH`, `Shadows.hlsl`이 단계별로 분기), `_SCREEN_SPACE_OCCLUSION`, `_LIGHT_LAYERS`, `DOTS.hlsl`(GPU Resident Drawer) 추가. 라이트맵·LOD 크로스페이드는 주석으로 안내 |
| `shader-urp-fullscreen-blit` | 동작은 하지만 정점 셰이더와 `_BlitTexture`·`_BlitScaleBias`를 직접 선언한다. `Core.hlsl` 뒤에 `Common.hlsl`을 또 넣는다 | URP 표준인 `core/Runtime/Utilities/Blit.hlsl` + `#pragma vertex Vert`로 바꾼다(Bloom·CameraMotionBlur 등 패키지 셰이더와 같은 방식) |
| `shader-urp-particles-unlit` | 패키지 ParticlesUnlit 구조와 같다. 다만 `HLSLINCLUDE #pragma never_use_dxc`와 "패키지 지침을 따른다"는 주석은 17.6 원본에 없다(패키지 안에서는 `XR/XRMirrorView.shader`만 씀) | 그 블록을 지운다 |
| `shader-urp-ugui-image` | uGUI 기본 계약(스텐실, RectMask2D, 알파 클립) 맞음 | 없음 |
| `hlsl-urp-include`, `hlsli-shared-include`, `cginc-legacy-include` | include guard, 현행 URP 조명 함수 사용 | 없음 |
| `hlsl-shadergraph-custom-function` | `_float`/`_half` 진입점, `SHADERGRAPH_PREVIEW` 분기 맞음 | 없음 |
| `compute-rwtexture-kernel` | 최소 커널, 범위 검사 있음 | 없음 |
| `urtshader-unified-rt` | Core `UnifiedRayTracing/Bindings.hlsl`의 `UNIFIED_RT_*` 매크로 계약과 맞음 | 없음 |
| `txt-empty` | — | 없음 |

빠진 종류:

- **URP Unlit 최소 셰이더.** 학습용으로 가장 먼저 찾는 출발점인데, 지금은 조명·그림자를 다 갖춘 forward 템플릿뿐이다. Unlit.shader처럼 `Unlit`(UniversalForward) + DepthOnly·DepthNormalsOnly만 있는 짧은 템플릿을 더한다.
- Lit(PBR) 템플릿은 `UniversalFragmentPBR`을 쓰는 변형으로 forward 템플릿의 옵션 정도로 충분하다. 별도 종류로 늘리지 않는다.

## 5. Shaders·워크스페이스·Graph를 하나의 탐색기 체계로

지금은 세 화면이 각자 파일 목록을 가진다. 방향:

1. **파일 출처를 하나의 트리 모델로.** 루트 둘: `Assets`(가상 워크스페이스 파일, 편집 가능)와 `Packages`(빌드 시 manifest의 패키지 파일, 읽기 전용). Shaders 페이지와 워크스페이스 페이지는 같은 트리 컴포넌트를 쓰고, 페이지에 따라 펼쳐 두는 루트만 다르다. 패키지 파일 우클릭에는 "워크스페이스로 복사"(지금의 localize)가 들어간다.
2. **Graph는 같은 모델을 입력으로.** `ReferenceGraphManifest`(파일 + include 간선)를 패키지 manifest와 워크스페이스 overlay를 합쳐 만든다. 워크스페이스 파일의 include 간선은 이미 분석 워커가 해석하므로(가상 파일 → 패키지 파일 경로 해석), 그 결과를 manifest 모양으로 내보내면 된다. 워크스페이스 노드는 다른 색으로 표시하고, 노드를 누르면 워크스페이스 페이지의 그 파일을 연다.
3. **탐색기에서 그래프로.** 트리 우클릭에 "그래프에서 보기"를 두고 그 파일을 루트로 Graph를 연다. 반대로 Graph 노드에서 "탐색기에서 보기".

순서: 3.2(메뉴) → 4(템플릿 수정과 Unlit 추가) → 3.1(머리 정리) → 3.3·3.4(인라인 입력, 루트 전환기) → 5-1(트리 모델 통합) → 5-2·5-3(Graph overlay). 5는 R9 이후 별도 단계로 계획에 올린다.

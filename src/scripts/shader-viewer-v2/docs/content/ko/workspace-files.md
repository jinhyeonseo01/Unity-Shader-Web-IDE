---
title: 가상 워크스페이스
summary: Assets 루트 편집, Localize, ZIP/공유 링크
section: workspace
order: 10
---

# Workspaces(가상 Assets) 사용 가이드

Workspaces는 브라우저 안에 **가상 `Assets/` 프로젝트 트리**를 만들어 셰이더 파일을 안전하게 실험하는 공간입니다.  
Unity 프로젝트 파일을 건드리지 않고도 include/정의 이동/진단을 이용해 수정 흐름을 빠르게 반복할 수 있습니다.

## 저장은 어디에 되나요?

- Workspaces의 폴더/파일/내용은 브라우저 저장소(LocalStorage)에 저장됩니다.
- 열린 탭/커서 위치 같은 UI 상태는 세션 스냅샷(SessionStorage)으로 저장됩니다.
- 브라우저 데이터(사이트 데이터/캐시)를 지우면 둘 다 사라질 수 있으니, 중요한 상태는 `Export ZIP`, `링크 복사(Copy Link)`, `임베드 복사(Copy Embed)`로 남겨두세요.

## 시작 절차

1. 상단 탭에서 **Workspaces**로 이동합니다.
2. 좌측 Files 패널 상단의 `New Folder` / `New File` 버튼으로 항목을 만듭니다.
3. 에디터 모드가 `Edit`인지 확인합니다(Workspaces는 기본 Edit로 시작하지만 View로 바뀌었을 수 있습니다).
4. 필요하면 `Export ZIP`으로 내려받거나 `링크 복사` / `임베드 복사`로 공유합니다.

## 만들 수 있는 파일 확장자(지원 목록)

Workspaces는 아래 확장자만 저장/ZIP 가져오기 대상으로 취급합니다.

- `.hlsl`, `.hlsli`, `.cginc`
- `.shader`, `.urtshader`
- `.compute`
- `.txt`

## 새 파일 템플릿(자동 삽입)

새 파일을 만들면 먼저 템플릿을 고를 수 있고, 선택한 템플릿에 맞춰 확장자와 시작 코드가 함께 들어갑니다.

- `.shader`
  - `.shader (URP forward starter)`
  - Unity 6.3 / URP 17.3 forward-only 기본 Pass 세트가 들어갑니다:
    - `UniversalForwardOnly`, `ShadowCaster`, `DepthOnly`, `DepthNormalsOnly`, `Meta`
  - `_CLUSTER_LIGHT_LOOP`와 내장 helper pass를 함께 써서 URP pass 계약 누락을 초반부터 줄입니다.
  - `UniversalGBuffer`, `MotionVectors`, `XRMotionVectors`, `Universal2D`는 기본 스타터에 강제로 넣지 않고 필요할 때만 후속 pass로 추가하는 방향입니다.
  - `.shader (uGUI Image / Canvas UI)`
  - `Image` / `CanvasRenderer`에 맞는 UI 전용 ShaderLab 구조로 시작합니다.
  - 다음 항목이 포함됩니다:
    - `Mask`용 stencil 프로퍼티
    - `RectMask2D`용 `UNITY_UI_CLIP_RECT`
    - `UNITY_UI_ALPHACLIP`
    - `ZTest [unity_GUIZTestMode]`
  - `.shader (URP Fullscreen Blit / PostFX)`
  - URP 전체 화면 효과용 블릿 셰이더로 시작합니다.
  - `_BlitTexture`, `_BlitScaleBias`, 전체 화면 triangle 경로를 사용해서 `Full Screen Pass Renderer Feature`나 `AddBlitPass` 흐름에 바로 맞춥니다.
  - `.shader (URP Particles Unlit)`
  - 패키지의 `ParticlesUnlit.shader` 구조를 따라 시작합니다:
    - 파티클 blend/state 프로퍼티
    - `ParticlesUnlitInput.hlsl`
    - `ParticlesUnlitForwardPass.hlsl`
    - depth / depth-normals pass
- `.urtshader`
  - Unity 6.3 / URP 17.3 Unified RT wrapper 형태로 시작합니다:
    - `#pragma only_renderers`
    - `UNIFIED_RT_GROUP_SIZE_*`
    - `UNIFIED_RT_RAYGEN_FUNC`
    - 같은 폴더의 `.hlsl` include
- `.hlsl (URP helper include)`
  - `Core.hlsl` + `Lighting.hlsl`와 Unity 6.3 / URP 17.3 기준 메인 라이트 helper로 시작합니다.
- `.hlsl (Shader Graph Custom Function)`
  - Unity 6.3 Shader Graph File 모드용 custom function 템플릿으로 시작합니다.
  - 다음 구조가 포함됩니다:
    - `SHADERGRAPH_PREVIEW`
    - `{Name}_float`
    - `{Name}_half`
  - 파일 상단 주석에 Shader Graph 노드 `Name`과 함수 베이스 이름을 맞추는 방법이 적혀 있습니다.
- `.hlsli`
  - 재사용 가능한 surface struct와 작은 조명 helper를 위한 include-guard 기반 공유 템플릿입니다.
- `.cginc`
  - `fixed` / `fixed3` 중심의 레거시 친화 helper 골격이 include guard와 함께 들어갑니다.
- `.compute`
  - `#pragma kernel CSMain` 기반의 작지만 바로 써볼 수 있는 RWTexture 샘플이 들어갑니다.
- `.txt`
  - 비어 있는 상태로 시작합니다.

## 파일 트리 조작(마우스/키보드)

Files 패널에서 파일/폴더를 선택한 다음:

- `F2`: 이름 변경
- `Delete`/`Backspace`: 삭제(확인창 표시)
- `Ctrl/Cmd+C`: 복사(클립보드)
- `Ctrl/Cmd+X`: 잘라내기
- `Ctrl/Cmd+V`: 붙여넣기
- `Ctrl/Cmd+D`: 복제
- `Ctrl/Cmd+Shift+C`: 상대 경로 복사(Workspaces에서는 `Assets/...` 형태)

마우스로도 가능합니다.

- 드래그 앤 드롭: 파일/폴더 이동
- 우클릭: 컨텍스트 메뉴(새 파일/새 폴더/복제/이름 변경/삭제/복사 경로 등)

주의:

- 루트 폴더 `Assets`는 이름 변경/삭제가 제한됩니다.
- 여러 항목을 `Ctrl/Cmd`(토글) / `Shift`(범위)로 선택할 수 있고, 선택 개수는 Files 패널 배지로 표시됩니다.
  - 단, 우클릭/단축키 동작은 “현재 기준 선택(앵커) 1개”에 적용됩니다.

## 읽기 전용 파일을 수정하고 싶을 때: Localize To Workspace

Shader Viewer의 기본 제공 파일은 읽기 전용입니다. 편집하려면 Workspaces로 복사해야 합니다.

1. Code 페이지에서 원하는 파일 탭(또는 Files 목록)을 우클릭합니다.
2. `Localize To Workspace`를 선택합니다.
3. 파일이 Workspaces의 `Assets/Localized/...` 아래로 복사되고 Workspaces 페이지로 전환됩니다.

경로 예시:

- `<URP>/Shaders/Lit.shader` → `Assets/Localized/URP/Shaders/Lit.shader`

팁:

- Localize는 “원본을 훼손하지 않고 같은 파일을 복사해 실험”하는 안전장치입니다.
- 복사 후에는 Workspaces 쪽 파일이 우선 작업 대상이 됩니다.

## include 경로를 헷갈리지 않게 쓰는 법

Workspaces에서 include를 안정적으로 쓰려면 “파일 트리에 보이는 경로”를 그대로 쓰는 게 가장 안전합니다.

- Workspaces 트리에서 파일 우클릭 → `상대 경로 복사`
  - `Assets/Shaders/MyCommon.hlsl` 같은 형태로 복사됩니다.
  - 이 값을 그대로 `#include "Assets/Shaders/MyCommon.hlsl"`에 붙여 넣으면 오타/케이스 문제를 줄일 수 있습니다.
- 같은 폴더/하위 폴더 사이의 상대 include도 지원합니다.
  - 예: 현재 파일이 `Assets/Shaders/A/Foo.hlsl`이고 `Assets/Shaders/Common.hlsl`를 include하고 싶다면  
    `#include "../Common.hlsl"` 같은 상대 경로도 가능합니다.

프로젝트/파일 구성에 따라 include 표준을 한 가지로 고정해두면, 자동완성과 정의 이동 정확도가 더 안정적입니다.

## ZIP 내보내기(Export ZIP)

Workspaces 상태를 파일로 보관하거나 다른 환경으로 옮기고 싶을 때 사용합니다.

- 버튼: Files 패널의 `Export ZIP` 또는 상단 `내보내기(Export)`
- 단축키: `Ctrl/Cmd+Shift+S` (Workspaces 페이지에서)

동작:

- 현재 Workspaces의 모든 파일을 ZIP으로 내려받습니다.
- ZIP 내부 경로는 `Assets/` 접두어가 제거되어 저장됩니다.
  - 예: `Assets/Shaders/Foo.hlsl` → ZIP 안에서는 `Shaders/Foo.hlsl`

파일명:

- `<viewer-version>-workspace-YYYY-MM-DD-HH-MM-SS.zip` 형태로 내려받습니다.

## ZIP 가져오기(Load ZIP)

ZIP으로 받은 워크스페이스를 Workspaces에 불러옵니다.

1. Workspaces에서 `Load ZIP`을 누르고 ZIP 파일을 선택합니다.
2. “어떤 확장자를 가져올지”를 묻는 프롬프트가 뜹니다.
   - `all` 또는 `hlsl,hlsli` 같이 콤마로 입력할 수 있습니다.
3. 선택된 확장자의 파일만 Workspaces에 생성/갱신됩니다.

중요:

- Workspaces가 지원하는 확장자만 가져옵니다(위 지원 목록 참고).
- 같은 경로의 파일이 이미 있으면 “내용이 덮어써집니다”.
- ZIP 안 경로가 `Assets/...`가 아니어도 자동으로 `Assets/` 아래로 정규화됩니다.
  - (레거시 `workspace/` 루트도 자동 인식)

## 링크 복사(Copy Link) / 임베드 복사(Copy Embed): 상태 그대로 공유하기

우측 상단 `링크 복사`는 “현재 화면을 재현하는 URL”을 클립보드에 복사합니다.

- `임베드 복사`는 코드 영역만 렌더링하는 `<iframe>` 스니펫을 바로 복사합니다.
- Workspaces 페이지에서는 `링크 복사`와 `임베드 복사` 모두 워크스페이스 파일/폴더/열린 탭 등의 스냅샷을 압축해서 담을 수 있습니다.
- 복사되는 임베드는 기본적으로 `embed=code&embedMode=readonly`를 사용합니다.
- 편집기에서 비어 있지 않은 selection이 있으면 `임베드 복사`는 `startLine` / `endLine`도 함께 넣어 선택한 줄 범위만 보이게 합니다.
- iframe 높이는 선택한 줄 범위나 현재 파일 줄 수를 기준으로 계산되며, 너무 길면 상한에서 멈추고 iframe 내부 스크롤로 이어집니다.
- `embedMode=editable`은 `/ide/workspaces/`에서만 의미가 있고, `/ide/`에서는 수동으로 붙여도 읽기 전용입니다.
- 워크스페이스가 매우 크면 URL이나 iframe 스니펫이 길어져 메신저/브라우저에서 잘릴 수 있습니다.
  - 이 경우는 ZIP export/import가 더 안전합니다.

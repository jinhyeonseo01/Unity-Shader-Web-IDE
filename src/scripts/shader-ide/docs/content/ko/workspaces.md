---
title: Workspaces
summary: 브라우저 안의 가상 Assets 폴더에서 셰이더를 직접 만들고 고치기
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

**Workspaces**는 브라우저 안에 가상 `Assets/` 폴더를 만들어 셰이더를 직접 써 보는 곳입니다. 패키지 셰이더를 include하면 정의 이동, 호버, 자동완성, 키워드 분석이 Shaders 페이지와 똑같이 동작합니다. 실제 Unity 프로젝트에는 아무 영향이 없습니다.

[![Workspaces에서 셰이더를 편집하는 화면](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## 시작하기

1. 상단 메뉴에서 **Workspaces**를 엽니다.
2. 파일 패널 머리의 **파일 생성**, **폴더 생성** 버튼이나 폴더 우클릭으로 만듭니다. 트리 안에서 이름을 치고 `Enter`, 취소는 `Esc`입니다.
3. 도구 막대의 모드가 **편집**이면 바로 고칠 수 있습니다. **보기**로 바꾸면 읽기 전용이 됩니다.
4. 고친 내용은 입력하는 대로 브라우저에 저장됩니다. `Ctrl(Cmd)+S`는 지금 상태를 바로 저장합니다.

## 워크스페이스 여러 개

`Assets` 줄 오른쪽의 워크스페이스 이름을 누르면 워크스페이스 메뉴가 열립니다. 다른 워크스페이스를 골라 바꾸고(지금 것에 체크), **워크스페이스 만들기**, **워크스페이스 이름 변경**, **워크스페이스 삭제**도 여기서 합니다. 워크스페이스는 하나 이상 남아야 합니다.

## 파일 템플릿

| 템플릿 | 시작 내용 |
|---|---|
| `.shader` (URP Unlit) | `.shader`의 기본값. URP Unlit.shader 구조를 따른 언릿 셰이더(텍스처, 색, 알파 클립, 포그, DepthOnly·DepthNormalsOnly Pass) |
| `.shader` (URP Simple Lit, Blinn-Phong) | 그림자·추가 라이트·프로브 GI를 받는 조명 셰이더와 ShadowCaster·DepthOnly·DepthNormalsOnly·Meta Pass |
| `.shader` (uGUI Image / Canvas UI) | Mask 스텐실, `UNITY_UI_CLIP_RECT`, `UNITY_UI_ALPHACLIP`을 처리하는 UI 셰이더 |
| `.shader` (URP Fullscreen Blit / PostFX) | Core `Blit.hlsl`(`Vert`, `_BlitTexture`)을 쓰는 풀스크린 효과 |
| `.shader` (URP Particles Unlit) | 정점 색, 블렌드 모드, 포그, 소프트 파티클을 파일 안에 직접 쓴 파티클 셰이더 |
| `.urtshader` (Unified RT wrapper) | Unified Ray Tracing 진입점과 옆 `.hlsl` include |
| `.hlsl` (URP helper include) | `Core.hlsl`·`Lighting.hlsl`을 쓰는 주광 도우미 |
| `.hlsl` (Shader Graph Custom Function) | Shader Graph File 모드 사용자 함수(`_float`·`_half`) |
| `.hlsli` / `.cginc` | include guard를 갖춘 공용 도우미 |
| `.compute` (RWTexture kernel) | `CSMain` 커널 예제 |
| `.txt` | 빈 파일 |

저장할 수 있는 확장자는 `.shader`, `.urtshader`, `.hlsl`, `.hlsli`, `.cginc`, `.compute`, `.txt`이고, 이 중 하나가 없는 이름에는 `.hlsl`이 붙습니다. **새 파일**은 친 확장자의 기본 템플릿으로 시작합니다. 우클릭 메뉴의 **템플릿으로 새로 만들기**는 위 템플릿 중 하나로 시작하며, 템플릿의 파일 이름이 바로 고칠 수 있게 골라져 있습니다.

## 파일 트리 다루기

파일 패널에 포커스가 있을 때:

- `F2` 그 자리에서 이름 바꾸기(확장자 앞부분이 선택됨), `Delete`/`Backspace` 삭제(확인 창)
- `Ctrl(Cmd)+C` / `X` / `V` 복사·잘라내기·붙여넣기, `Ctrl(Cmd)+D` 복제
- `Ctrl(Cmd)+Shift+C` 상대 경로 복사(`Assets/...`)
- 끌어 놓기로 옮기기, 우클릭 메뉴(새 파일·템플릿으로 새로 만들기·새 폴더·잘라내기·복사·붙여넣기·복제·상대 경로 복사·이름 바꾸기·삭제·모두 접기/펼치기)
- `Ctrl(Cmd)`·`Shift`로 여러 개를 고를 수 있습니다. 단축키와 메뉴는 마지막으로 고른 항목에 적용됩니다.

`Assets` 루트는 이름을 바꾸거나 지울 수 없습니다.

## 패키지 파일 고쳐 보기 — 워크스페이스로 로컬화

Shaders 페이지의 파일은 읽기 전용입니다. 탭이나 파일 목록에서 우클릭 → **워크스페이스로 로컬화**를 누르면 `Assets/Localized/...` 아래로 복사되고 Workspaces로 이동합니다. 예: `<URP>/Shaders/Lit.shader` → `Assets/Localized/URP/Shaders/Lit.shader`. 원본은 그대로 두고 사본에서 실험합니다.

## include 경로

- 패키지 파일은 Unity와 같은 경로로 include합니다: `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`.
- 워크스페이스 파일끼리는 상대 경로(`#include "ToonLighting.hlsl"`, `"../Common.hlsl"`)나 `Assets/...` 경로를 씁니다. 트리에서 **상대 경로 복사**로 정확한 경로를 얻을 수 있습니다.

## ZIP 내보내기와 불러오기

- **ZIP 내보내기**(탐색기 **⋯** 메뉴): 워크스페이스 전체를 ZIP으로 내려받습니다. ZIP 안의 경로에서는 `Assets/`가 빠집니다.
- **ZIP 불러오기**(탐색기 **⋯** 메뉴): ZIP을 고른 뒤 가져올 확장자를 고릅니다. 같은 경로의 파일은 덮어씁니다.

## 링크와 임베드로 공유하기

Workspaces에서 **링크 복사**와 **임베드 복사**는 워크스페이스 파일을 압축해 주소에 넣습니다. 받는 사람은 같은 파일을 그대로 엽니다. 임베드는 기본으로 읽기 전용이고, 주소에 `embedMode=editable`을 붙이면 Workspaces 임베드에서만 편집할 수 있습니다. 워크스페이스가 크면 주소가 길어져 메신저 등에서 잘릴 수 있으니, 그럴 때는 ZIP으로 주고받으세요.

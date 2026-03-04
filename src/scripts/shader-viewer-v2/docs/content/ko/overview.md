# IDE 개요

Shader Viewer V2는 `/ide` 계열 경로에서 동작하는 Web IDE입니다.  
핵심 목적은 URP/Core 소스 탐색과 HLSL 실습을 같은 UI 안에서 빠르게 전환하는 것입니다.

## 런타임 표면

- `Shader Viewer` (`/ide`, `/en/ide`): 기본 제공 파일 읽기 전용 탐색
- `Workspaces` (`/ide/workspaces`, `/en/ide/workspaces`): 가상 `Assets` 트리 편집
- `Documents` (`/ide/docs`, `/en/ide/docs`): 이 도움말 문서 열람

## 페이지별 역할

- Shader Viewer
  - Quick Start 탭(시작하기)에서 대표 `.shader/.hlsl/.compute` 파일을 바로 열 수 있습니다.
  - 기본 프로젝트 파일은 읽기 전용이며, 정의 이동/참조 찾기/호버/시그니처 중심 탐색에 최적화됩니다.
- Workspaces
  - 브라우저 내 가상 파일 시스템(`Assets` 루트)에서 파일/폴더를 생성, 수정, 이동, 삭제합니다.
  - 상대 include와 프로젝트 심볼을 함께 사용해 실제 셰이더 작성 흐름을 테스트할 수 있습니다.
- Documents
  - `src/scripts/shader-viewer-v2/docs/content/<locale>/*.md`에 있는 실문서를 그대로 렌더링합니다.

## 동작 아키텍처

```text
Monaco(Main Thread)
  -> Worker RPC
  -> Language Service Core
     -> ShaderLab Router
     -> HLSL Parser + Semantic IR
     -> Query Engine
```

- 메인 스레드: 에디터 UI/탭/패널/단축키/상태 메시지 관리
- 워커: completion, hover, definition, references, signature, diagnostics, semantic tokens 계산

## 인텔리센스/하이라이팅 개요

- 기본은 lexical 하이라이팅입니다.
- semantic overlay는 해석 가능한 심볼에만 적용됩니다.
- 전처리 분기(`#if/#elif/#ifdef/#ifndef`)는 활성/비활성 상태를 계산해 토큰 modifier에 반영합니다.
- 프로젝트 심볼은 백그라운드 hydration 후 정밀도가 올라가며, 완료 시 진단/토큰이 재계산됩니다.

## 탭과 복원 정책

- Code/Edit 라우트는 임시 세션 스냅샷을 유지합니다.
  - 열린 탭 목록
  - 활성 탭
  - 파일별 커서 위치
- 네비게이션으로 다른 페이지로 이동 후 돌아오면 위 상태를 자동 복원합니다.
- 단, URL deep link(`?file=&line=&col=`)나 workspace share payload가 있으면 해당 위치가 우선합니다.

## 좌측/우측 패널

- 좌측 패널
  - Shader Viewer/Workspaces: 파일 목록(Workspaces는 트리)
  - Documents: 문서 사이트맵
- 우측 패널
  - Outline: 현재 파일 심볼 개요
  - 상태 영역: 파일/심볼 로딩/진단 상태

## URL과 공유

- `file`, `line`, `col` 쿼리로 초기 위치를 지정할 수 있습니다.
- 언어 전환 시 현재 페이지 컨텍스트를 유지한 채 locale route로 이동합니다.
- Workspaces는 공유 링크에 압축 payload를 포함해 재현 가능한 상태 전달이 가능합니다.

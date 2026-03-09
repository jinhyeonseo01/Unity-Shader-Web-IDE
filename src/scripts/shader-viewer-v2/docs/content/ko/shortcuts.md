---
title: 핵심 단축키
summary: 자주 쓰는 키와 Workspaces 전용 편집 키
section: overview
order: 20
---

# 핵심 단축키 & 우클릭 메뉴

이 IDE는 Monaco 기반이라 VS Code 스타일 단축키를 최대한 유지합니다.  
`Ctrl(Cmd)`는 Windows/Linux에서는 `Ctrl`, macOS에서는 `Cmd`입니다.

## 제일 많이 쓰는 것

- 정의/참조: `F12`, `Shift+F12`, `Alt+F12(피크)`
- 자동완성: `Ctrl(Cmd)+Space`
- 검색/이동: `Ctrl(Cmd)+F`, `Ctrl(Cmd)+G`, `Alt+Left/Right`
- 탭: `Ctrl(Cmd)+W`
- 저장/내보내기: `Ctrl(Cmd)+S`(세션 스냅샷), `Ctrl(Cmd)+Shift+S`(내보내기)

## 정의/참조 탐색(코드 에디터)

- `F12`: 정의로 이동(Go to Definition)
- `Shift+F12`: 참조 찾기(Find References)
- `Alt+F12`: Peek Definition(현재 뷰에서 미리보기)
- `Ctrl(Cmd)+Click`: 마우스로 정의 이동
- `Ctrl(Cmd)+Enter`: 정의 이동 대체키(F12가 브라우저에 잡히는 경우 유용)
- `Alt+Left`: 이전 위치로 이동
- `Alt+Right`: 다음 위치로 이동

## 검색/편집(코드 에디터)

- `Ctrl(Cmd)+F`: 찾기(Find)
- `Ctrl(Cmd)+H`: 바꾸기(Replace, Workspaces Edit 모드에서만)
- `Ctrl(Cmd)+/`: 줄 주석 토글(Edit 모드에서만)
- `Alt+Up / Alt+Down`: 줄 이동(Edit 모드에서만)
- `Alt+Shift+Up / Alt+Shift+Down`: 줄 복제(Edit 모드에서만)
- `Ctrl(Cmd)+Shift+K`: 줄 삭제(Edit 모드에서만)
- `Ctrl(Cmd)+Z`: Undo(Edit 모드에서만)
- `Ctrl(Cmd)+Shift+Z` 또는 `Ctrl(Cmd)+Y`: Redo(Edit 모드에서만)

읽기 전용 문맥(Shader Viewer 기본 파일)에서는 편집 전용 단축키가 무시됩니다.

## Files 패널(Workspaces 트리) 전용

아래 단축키는 **Workspaces 페이지에서**, 그리고 **Files 패널에 포커스가 있을 때** 동작합니다.

- `F2`: 이름 변경
- `Delete`/`Backspace`: 삭제(확인창)
- `Ctrl(Cmd)+C`: 복사
- `Ctrl(Cmd)+X`: 잘라내기
- `Ctrl(Cmd)+V`: 붙여넣기
- `Ctrl(Cmd)+D`: 복제
- `Ctrl(Cmd)+Shift+C`: 상대 경로 복사(`Assets/...`)

팁:

- 드래그 앤 드롭으로도 파일/폴더 이동이 가능합니다.
- `Ctrl/Cmd`(토글) / `Shift`(범위)로 여러 항목을 선택할 수 있지만, 단축키 동작은 “현재 기준 선택(앵커) 1개”에 적용됩니다.

## 내보내기/공유

- `Ctrl(Cmd)+Shift+S`: 현재 페이지에 맞는 내보내기
  - Workspaces: ZIP
  - Code: 현재 파일
  - Documents: 현재 문서(.md)
- 우측 상단 `링크 복사(Copy Link)`: 현재 화면을 재현하는 URL 복사
  - Workspaces에서는 압축된 워크스페이스 스냅샷이 포함될 수 있습니다.

## 확대/축소

- `Ctrl(Cmd)++`: 확대
- `Ctrl(Cmd)+-`: 축소
- `Ctrl(Cmd)+0`: 배율 리셋
- `Ctrl(Cmd)+마우스 휠`: 에디터 위에서 배율 조절

## 우클릭 메뉴

### 코드 에디터(정의/참조)

- 코드에서 우클릭 → Go to Definition / Find References 등을 사용할 수 있습니다.
- 우클릭 메뉴 동작은 “클릭한 토큰 위치로 커서가 먼저 동기화”된 뒤 실행됩니다.
  - 그래서 커서가 다른 곳에 있어도 우클릭한 심볼 기준으로 동작합니다.

### 파일 탭/파일 목록(파일 작업)

파일 탭 또는 Files 목록에서 우클릭하면 다음 액션을 사용할 수 있습니다.

- `상대 경로 복사`
- `파일 내보내기`
- `Localize To Workspace`(읽기 전용 파일을 Workspaces로 복사)

### Workspaces 트리(파일/폴더 작업)

- 트리에서 우클릭하면 파일/폴더 생성, 복제, 이름 변경, 삭제, 복사/잘라내기/붙여넣기, 접기/펼치기 등을 사용할 수 있습니다.

## 참고

- 브라우저/OS 전역 단축키가 우선될 수 있습니다(F12 등). 이때는 `Ctrl(Cmd)+Enter` 또는 우클릭 메뉴를 사용하세요.

# 설정 옵션 동작 확인표 (2026-11-27)

`docs/plans/SETTINGS_OPTIONS_REVIEW_PLAN.md` 4.1의 결과다.
- 기준: `ide-rebuild/unity-6.6-packages`, 빌드 미리보기 `/urp/Shaders/Lit.shader/`
- 화면의 옵션은 "상세 설정" 대화상자에서 모았고, 읽는 곳은 코드로 따라갔다

## 먼저 알게 된 것

- 계획 표의 v2 전용 옵션은 v2 삭제 때 이미 사라졌다
  - 사라진 옵션: 정확도 향상 모드, 백그라운드 정밀 준비, 심볼 캐시 삭제, 하이라이트 캐시 초기화, 디버그 우회 두 개
  - 이 키들을 읽는 코드도 없다: `precisePreprocess`, `backgroundPrecisePreparation`, `disableSymbolCache`, `disablePersistedPreprocessCache`, `preprocessSnapshotVerify`
- Host `.shader`와 Pass 선택은 새 코어에 연결되어 있다. 계획의 가설("연결되지 않았다")은 틀렸다
  - `bootstrap.ts`의 `setProfileProvider`가 파일 프로필에 `hostShader`, `hostLine`을 넣는다

## "분석기" 탭

| 옵션 | 저장 | 읽는 곳 | 새 코어 효과 | 결정 |
|---|---|---|---|---|
| Host `.shader` | `analysisBridgeSettings.v1:<versionDir>`(파일별) | `bootstrap.ts` `setProfileProvider` → `hostShader` | 있음 | 유지. R6 전처리 패널로 옮긴다 |
| Pass / Program 범위 | 같음(`hostProgramBlockId`) | 같은 곳 → `hostLine` | 있음. "모든 프로그램"(`includeAllHostPrograms`)은 프로필에 넘어가지 않아 기본 Pass와 같았다 | 유지. "모든 프로그램" 항목은 뺐다(사용자 결정, 옛 저장값은 자동으로 읽음) |
| 직접 HLSL 연결, 파일 추가 | 같음(`manualExtraFileIds`) | 다시 분석할지 판단하는 서명(`resolveAnalysisBridgeOverlaySignature`)에만 쓰인다. 이 값을 쓰던 `resolveAnalysisBridgeOverlay`는 부르는 곳이 없다 | 없음 | **숨김(이 커밋)**. 코드와 저장 필드는 R6에서 지운다 |
| 프리셋, 개별 매크로, 직접 입력 | `highlight.externalMacros.v1` | 프로필 `keywords` | 있음 | 유지. R6 전처리 패널로 옮긴다 |
| JSON 내보내기·가져오기 | 같음 | 같음 | 있음 | 유지. R6에서 자리를 정한다 |
| 브리지 초기화 | — | 위 항목들 | 있음 | 유지. R6 패널의 초기화로 옮긴다 |

## "일반" 탭

| 옵션 | 저장 | 기본값 | 읽는 곳 | 새 코어 효과 | 결정 |
|---|---|---|---|---|---|
| 비활성 전처리 및 동작 흐리게 표시 | `editor.dimInactiveSemantic.v1` | 끔 | `monaco-languages.ts`의 테마 규칙(`<종류>.inactive`, `macro.disabled`) | 있음. 비활성 코드의 심볼 색을 회색 계열로 바꾼다 | **합침**(사용자 결정): 아래 토글 하나가 둘 다 켜고 끈다 |
| 비활성 브랜치 구간 흐리게 표시 | `editor.dimInactiveBranchRanges.v1` | 켬 | `file-view-controller.ts` 구간 장식 | 있음. 비활성 줄 전체를 흐리게 한다 | 유지. 이름을 "비활성 코드 흐리게 표시"로 바꿨다. 저장 키는 `editor.dimInactive.v1` 하나(기본 켬), 옛 키 두 개는 처음 읽을 때 옮기고 지운다 |
| 기록 삭제 | 세션·최근 기록 키 | — | `recent-history-storage.ts` | 해당 없음(데이터) | 유지 |
| 설정 초기화 | — | — | `highlight-preprocess-controller.ts`: 흐림 두 개를 기본값으로 | 있음 | 유지. 범위가 남은 옵션(흐림 두 개)과 맞다 |
| 데이터 초기화 | 워크스페이스 키 | — | 워크스페이스 컨트롤러 | 해당 없음(데이터) | 유지 |
| Debug: Runtime Trace | `?svv2Trace=1`, 토글 | 끔 | `runtime-trace.ts` | 해당 없음(개발용) | 유지. "캐시 우회", "두 worker" 문구를 고쳤다(이 커밋) |

## 화면에 없는 저장 키

| 키 | 읽는 곳 | 결정 |
|---|---|---|
| `editor.zoomPercent.v2` | 툴바 확대 비율 | 유지 |
| `debug.definitionNavigation.v1` | `constants.ts`에 이름만 있었다 | 상수를 지웠다(이 커밋) |

## 사용자 결정 (2026-11-27)

- 흐림 두 개는 하나로 합친다
- Pass 선택의 "모든 프로그램" 항목은 뺀다

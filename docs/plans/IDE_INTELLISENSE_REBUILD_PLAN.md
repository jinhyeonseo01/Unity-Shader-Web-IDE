---
title: Shader IDE 인텔리센스·하이라이트 재구축 계획
status: in-progress
created: 2026-11-21
updated: 2026-12-02
scope: src/analysis-core/**, src/scripts/shader-ide/**, src/pages/**, tools/build-index.mjs, tools/checks/**, public/generated/v5/**, docs/**
---

# Shader IDE 인텔리센스·하이라이트 재구축 계획

> 재구축의 기준 문서다. 설계(§2·§3·§6)와 남은 작업(§9)을 둔다.
> 끝난 단계의 상세 기록(계획 시점 진단, 제거 목록, 단계별 계획, 체크리스트·커밋·측정값)은 `IDE_INTELLISENSE_REBUILD_LOG.md`(기록 문서)로 옮겼다(2026-11-26). 절 번호는 두 문서가 같다.
> 관련 지침: Unity 셰이더 패키지 갱신 `docs/guides/UNITY_PACKAGE_UPDATE.md`, 검증·빌드 명령 `docs/guides/VERIFICATION_COMMANDS.md`.
> 진행 현황은 §9에 적는다. 새 작업의 체크리스트·커밋 해시는 §9에, 끝난 뒤의 상세 기록은 기록 문서 §9에 둔다.

## 0. 요약

- **문제(2026-11-21, v2)**: 정규식 줄 스캐너, 생성기와 워커의 서로 다른 파서, 자기 출력을 다시 읽는 생성기, 문자열 타입, 이름 기반 후보 병합, 매크로 미전개, 매크로 값을 보지 않는 분기 판정, 메인 스레드 조정 코드 약 9,400줄. 상세는 기록 문서 §0·§1
- **방향**: Node(생성기)와 브라우저(워커)가 같은 TypeScript 분석 코어를 쓴다. 전처리기(매크로 전개, 원본 위치 추적), 오류 허용 재귀 하강 HLSL 파서, 바인더, 타입 체커로 "빌드 프로파일"(활성 define 집합) 단위의 결정적 분석을 한다. 메인 스레드는 Monaco 어댑터 수준으로 줄인다
- **결과(2026-12-02)**: Phase 0~7, 우선 작업 NC·PA, R1~R8·R10·R11, 워크스페이스 W1~W7을 끝냈다(§9 "끝낸 단계")
  - 분석 코어 `src/analysis-core`, 생성기 `tools/build-index.mjs` → Index v5(`public/generated/v5/`), 워크스페이스 분석 워커 `analysis-v5-worker`
  - v2 생성기·워커·생성 데이터·조정 코드를 지웠다
  - 파일·폴더·심볼 진입 페이지와 sitemap(§3.10)
  - 검증은 `pnpm verify` 하나(약 3분)
- **남은 것**: §9 "남은 작업"(7i~7n, 심볼 설명 목록, S7)과 사람 작업. R9(지원 언어 10개)는 2026-12-03에 끝냈다

## 1. 현황 진단

계획 작성 시점(2026-11-21, v2·URP 17.5.0)의 진단이다. 기록 문서 §1로 옮겼다: 1.1 실측 데이터 결함, 1.2 잘못된 구조, 1.3 유지한 구조, 1.4 전처리 분기 처리 현황.

## 2. 목표, 비목표, 완료 기준

### 2.1 목표
- **정의로 이동**: 선언, 매크로, include, 구조체 필드, 함수 오버로드, 텍스처/샘플러, cbuffer 멤버, 매개변수, 지역 변수에 대해 **정확히 하나의 대상**을 돌려준다. 정말로 모호한 경우(전처리 분기에 따라 정의가 둘)에만 복수 결과를 돌려준다.
- **참조 찾기**: 같은 실체의 모든 사용처를 돌려준다. 열린 파일, 워크스페이스, 패키지 전체를 포함하며 symbolId 하나로 일관되게 연결한다.
- **타입 파악**: 모든 표현식의 타입을 계산한다. 별칭 해소, 스위즐, 멤버 체인, 템플릿, 객체 메서드, intrinsic 오버로드 반환 타입을 포함한다.
- **하이라이트**: 렉시컬 하이라이트는 즉시 표시하고, 시맨틱 토큰과 비활성 분기는 같은 분석 결과에서 만든다.
- 생성기와 워커는 **동일한 분석 코드**를 쓴다.

### 2.2 비목표
- 컴파일러 수준의 코드 생성이나 DXC 호환 오류 검출(진단은 해석 실패와 명백한 오류만 다룬다)
- 학습 문서 사이트 유지
- 스키마 v4와의 호환

### 2.3 완료 조건 체계

#### 2.3.1 원칙
1. **정확성이 속도보다 우선한다.** 시간 예산을 맞추려고 근사 결과를 내는 것은 금지한다. 화면에 나온 결과는 항상 정확한 분석의 결과다. 기존의 fast/precise 레인처럼 "일단 대충 보여주고 나중에 고치는" 방식은 쓰지 않는다. 속도는 정확한 결과를 **미리 계산하고(생성 인덱스), 재사용하고(preamble 캐시), 필요한 부분만 다시 계산해서(증분)** 얻는다.
2. **"무언가로 해석했다"가 아니라 "맞게 해석했다"를 본다.** 자동 정답 기준(oracle)이 싸게 확보되는 곳(Unity 전처리 출력)은 자동으로 비교하고, 나머지는 골든 케이스와 **사람의 수동 검토**로 판정한다(§2.3.2). 정답 판정은 완화된 기준을 쓴다(2026-11-21 결정).
3. **가능한 곳은 자동으로 측정한다.** 자동화 비용이 큰 판정은 수동 검토 기록으로 대신할 수 있다. 수동 검토는 검토 대상, 결과, 검토자, 날짜를 §9 진행 현황에 남긴다.
4. **기준선을 먼저 잰다.** Phase 0.5에서 현재 시스템을 같은 도구로 측정해 개선 전후를 비교한다.
5. **CI 게이트로 둔다.** 기준 값은 `tools/checks/thresholds.json`에 두고, 지표가 기준 아래로 떨어지면 실패한다. 지표가 오르면 기준도 올린다(ratchet). 정확도와 성능은 **같은 빌드에서 함께** 판정한다. 성능을 맞추려다 정확도가 떨어지면 그 빌드는 실패다.
6. **결과 지표와 선행 지표를 구분한다.** "구글에 노출된다"처럼 몇 주 뒤에 나오는 결과는 출시 조건이 아니라 사후 관찰 항목으로 둔다.

#### 2.3.2 정답 기준(oracle)
| 대상 | 정답 기준 | 비교 방법 |
|---|---|---|
| 전처리·variant (활성/비활성 줄, 매크로 값, `real`의 실제 타입) | **Unity의 전처리 출력** | Unity 에디터에서 셰이더를 preprocess only로 컴파일해 Pass·variant별 전처리 결과를 뽑는다. 우리 전처리기의 활성 줄과 원본 줄 단위로 비교한다 |
| 이름 해석·타입 (정의 이동, 참조, hover 타입) | **골든 케이스 + 표본 수동 검토** | 골든 케이스(§6.1)는 자동으로 돌린다. 추가로 기준 셰이더에서 식별자 사용 위치 200개를 무작위로 뽑아 사람이 정의 이동·hover 결과를 검토한다(`check:coverage --sample 200`이 검토표를 만든다) |
| (선택) 이름 해석·타입의 자동 정답 | DXC AST 덤프 | 필수가 아니다. 수동 검토로 부족할 때만 도입한다. DXC `-ast-dump`의 `DeclRefExpr`/`MemberExpr`를 우리 occurrence 표와 대조하는 방식이며, Unity 6000.6.8f1에는 `dxcompiler.dll`만 있으므로 Microsoft 배포 `dxc.exe`가 필요하다 |
| 컴파일러가 답을 주지 않는 사례 (매크로 위 정의 이동, 다른 variant 안내, ShaderLab 구조) | **골든 케이스** | §6.1. 카테고리별로 30~100개 |
| UI 동작 | **E2E 시나리오 또는 수동 확인** | (Playwright는 들이지 않는다, §8 9. 자동화가 필요하면 S7 도구로) 브라우저에서 파일 열기 → F12 → 참조 찾기 → 키워드 토글 → 비활성 표시 변화 등을 확인한다. 자동화 전에는 체크리스트로 수동 확인해도 된다 |

#### 2.3.3 정확도 지표 정의
정의 해석 결과를 골든 케이스와 표본 수동 검토로 판정해 넷으로 나눈다.

| 분류 | 정의 | 목표 (표본 수동 검토 기준) |
|---|---|---|
| 정확 | 검토자가 맞다고 본 선언으로 간다 | **≥ 95%** |
| 오답 | 다른 선언으로 간다 (가장 나쁜 경우) | **≤ 1%** |
| 모호 | 후보가 2개 이상이다 (분기 다중 정의만 허용) | **≤ 2%** |
| 미해석 | 결과가 없다 | 나머지 |

- 오답이 미해석보다 나쁘다. 확신이 없으면 답하지 않는 쪽이 유리하도록 설계한다.
- 표현식 타입도 같은 표본에서 hover 결과를 검토한다(목표 ≥ 90%). 표시용 별칭(`real3`)은 정규 타입(`half3`/`float3`) 기준으로 본다.
- 전체 패키지에 대한 자동 지표는 `check:coverage`의 해석률(resolved/ambiguous/unresolved)이다. 진척 관찰용이며 정확도의 증거로 쓰지 않는다.
- 측정 범위: 기준 셰이더 5개(Lit, SimpleLit, Unlit, ComplexLit, TerrainLit) × 각 Pass × 기본 프로파일과 단독 토글 프로파일.

#### 2.3.4 모든 Phase 공통 완료 조건 (Definition of Done)
- `pnpm check`, 단위 테스트, 골든 케이스가 통과한다
- `thresholds.json`의 모든 지표가 기준 이상이다(정확도와 성능을 같은 빌드에서)
- 새 코드에 단위 테스트가 있다
- 이 계획 문서의 해당 Phase 항목과 결정 사항이 갱신되어 있다

#### 2.3.5 성능 예산
- **기준 환경**: 데스크톱 기준 PC(현재 작업 PC), 최신 Chrome, 분석은 Web Worker에서. 모바일은 Lighthouse 모바일 스로틀링 기준.
- **규모 기준**: `Lit.shader` include 체인은 조건 분기를 무시한 상한으로 파일 91개, 약 22,000줄, 약 0.96MB다(17.6.0 실측). 이 규모를 처음부터 분석하면 수백 ms에서 1초 이상 걸릴 수 있으므로, 상황별로 예산을 나눈다.
- **예산은 잠정치다.** Phase 1 끝에 전처리기 실측 처리량으로 보정하고 그때 확정한다. 확정 뒤에는 ratchet으로 관리한다.

| 상황 | 경로 | 예산 (p95, 데스크톱) |
|---|---|---|
| 파일을 연 뒤 렉시컬 하이라이트 | 메인 스레드 Monarch | ≤ 100ms |
| 패키지 파일 열기 → 시맨틱 하이라이트·정의 이동 가능 | 생성 인덱스(unit)를 읽어 적용. 분석하지 않는다 | ≤ 500ms (네트워크 캐시 적중 시 ≤ 200ms) |
| 사용자 파일 첫 분석 (preamble 없음, Lit 수준 include 체인) | 전체 분석 | ≤ 2s |
| 편집 후 재분석 (preamble 캐시 적중) | include 뒤쪽만 재분석 | ≤ 200ms (입력 debounce 시간 제외) |
| 키워드(프로파일) 전환 | 새 프로파일이면 preamble 재생성, 이미 계산된 프로파일이면 캐시 | 새 프로파일 ≤ 2s / 캐시 ≤ 200ms |
| 정의 이동·hover (분석 완료 뒤) | occurrence 표 조회 | ≤ 30ms |
| 참조 찾기 (패키지 전체) | 역참조 표 조회 | ≤ 100ms |
| 완성 목록 | 스코프·멤버 조회 | ≤ 50ms |
| 생성기 전체 (294개 파일 × 생성 프로파일) | Node | ≤ 5분 (CI) |

**예산을 넘을 때의 규칙** (정확성을 포기하지 않는다)
- 에디터는 절대 분석을 기다리지 않는다. 스크롤, 읽기, 편집은 항상 즉시 된다.
- 분석이 500ms를 넘으면 진행 상태를 표시한다. 결과는 **완료된 뒤 한 번에** 반영한다. 부분적이거나 근사한 결과는 내보내지 않는다.
- 분석 도중 새 편집이 오면 이전 분석을 취소하고 새로 시작한다.
- 분석이 끝나기 전에 정의 이동을 요청하면, 분석 완료를 기다렸다가 정확한 답을 준다. 대기가 길어지면 진행 상태를 보여준다.
- **"몇 초 이상 계속 걸리는" 상황은 버그로 취급한다.** p95 예산을 2배 넘는 경우(예: 첫 분석 4s 초과)는 성능 회귀로 CI에서 실패시키고 원인을 고친다. 고치는 방법은 캐시·증분·데이터 구조 개선이며, 분석 범위를 줄이거나 근사하는 것이 아니다.
- preamble 캐시는 IndexedDB에 저장해 다음 방문에도 재사용한다(키: 내용 해시 + define 집합).

#### 2.3.6 최종 수락 기준
| 영역 | 조건 |
|---|---|
| 정확도 | §2.3.3 목표 충족(표본 수동 검토), 골든 케이스 100%, 전처리 활성 줄이 Unity 출력과 **≥ 98%** 일치(기준 셰이더 × Pass × 생성 프로파일, `check:oracle`). 남은 불일치는 원인을 분류해 수동 검토로 승인한다 |
| 데이터 | 중복 심볼 0, manifest 파일 수 = 실제 셰이더 파일 수(294/294), 모든 심볼에 `profileMask`, 생성 결과가 2회 실행에서 바이트 단위로 동일 |
| 성능 | §2.3.5 예산 충족 |
| 구조 | 메인 스레드 분석 조정 코드 9,400줄 → **1,000줄 이하**(스크립트로 측정) |
| UI | E2E 시나리오 전부 통과, 또는 같은 시나리오를 체크리스트로 수동 확인 |
| 운영 | `docs/guides/UNITY_PACKAGE_UPDATE.md` 절차대로 패키지 갱신을 한 번 실제로 수행했을 때 위 지표가 유지된다 |
| SEO (선행 지표) | JavaScript를 끈 HTML에 H1·시그니처·정의 코드·내부 링크가 있음(스크립트 검사), 숨긴 텍스트 0, Lighthouse SEO 100, 모바일 LCP < 2.5s |
| SEO (사후 관찰, 출시 조건 아님) | 출시 4~8주 뒤 Search Console 색인 페이지 수와 주요 함수명 검색 노출 확인 |

---

## 3. 목표 아키텍처

### 3.1 레이어

```text
┌──────────────────────── Main thread ─────────────────────────┐
│ Monaco 에디터 · Monarch 렉시컬 하이라이트(즉시)                 │
│ monaco-adapter: provider ↔ LS 클라이언트 (얇은 변환만)          │
│ UI: 탭 / 파일트리 / 워크스페이스 / 그래프 / 인덱스 / 프로파일 패널 │
└───────────────▲───────────────────────────────┬──────────────┘
                │ LSP 유사 프로토콜 (version 태그)  │
┌───────────────┴──────── Analysis Worker ──────▼──────────────┐
│ Workspace: 문서(버전) · 패키지 인덱스 · 빌드 프로파일          │
│ Analysis cache: (fileId, contentHash, profileHash) → Unit    │
│ Services: definition / references / hover / completion /     │
│           signature / semanticTokens / inactiveRanges /      │
│           diagnostics / documentSymbols / workspaceSymbols   │
└───────────────▲──────────────────────────────────────────────┘
                │ import (같은 코드)
┌───────────────┴──────── analysis-core (순수 TS, DOM 없음) ─────┐
│ 1 Lexer ─► 2 Preprocessor(매크로 전개 + origin map)             │
│ ─► 3 Parser(오류 허용 RD, CST/AST) ─► 4 Binder(스코프·심볼)     │
│ ─► 5 Type checker(타입·오버로드·멤버) ─► 6 Index emitter         │
│ ShaderLab parser (Properties, Pass, Tags, 임베디드 HLSL 유닛)    │
│ Builtins: intrinsic·객체 메서드·semantic 테이블(데이터 정의)      │
└───────────────▲──────────────────────────────────────────────┘
                │ import (같은 코드)
┌───────────────┴──────── Generator (Node, tools/) ─────────────┐
│ Packages/** 전체를 매번 처음부터 스캔해 Index v5 출력 (결정적)   │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 핵심 설계 결정

| ID | 결정 | 이유 |
|---|---|---|
| D1 | **분석 코어 하나**(`src/analysis-core/`, 순수 TS)를 생성기와 워커가 함께 쓴다 | B3 제거. 생성 데이터와 런타임 결과가 구조적으로 같아진다 |
| D2 | **손으로 작성한 렉서, 전처리기, 재귀 하강 파서**. tree-sitter는 쓰지 않는다 | HLSL+URP는 매크로 전개 후에야 문법이 성립한다(`TEXTURE2D(x);`, `CBUFFER_START(x)`). tree-sitter는 매크로 전개가 불가능하고, 동봉된 `tree-sitter-hlsl-0.2.0.tgz`는 wasm 빌드가 없다(node 네이티브 prebuild만 있음). 전처리 후 토큰 스트림을 직접 파싱해야 위치 매핑을 완전히 통제할 수 있다 |
| D3 | 전처리기는 **토큰 단위로 매크로를 전개**하고, 각 토큰의 `origin`(원본 파일·범위·매크로 전개 스택)을 보존한다 | 매크로로 만든 선언의 정의 위치는 매크로 호출 위치가 된다. `#define real half` 같은 별칭과 `#if` 산술식도 평가할 수 있다 |
| D4 | **빌드 프로파일**: 분석은 `(파일, 활성 define 집합)`에 대해 결정적이다. 기본 프로파일은 `#pragma multi_compile`/`shader_feature`에서 각 그룹의 첫 키워드와 플랫폼 기본 define으로 만든다. UI에서 키워드를 토글하면 새 프로파일로 다시 분석한다. 인덱스는 프로파일 비트마스크로 합집합을 저장한다. 세부 설계는 §3.9 | fast/precise/strict 레인(B12, B14)을 하나의 정확한 분석으로 대체한다. "unknown" 상태가 없어진다 |
| D5 | **안정적인 심볼 ID** = `fileId#kind:qualifiedName[(paramTypes)][@branchKey]`. 위치는 ID에 넣지 않고 속성으로 둔다 | B5 제거. 편집해도 ID가 유지되고, 생성 인덱스와 열린 문서의 ID가 같아진다(B6, B7 해결) |
| D6 | **열린 문서가 생성 인덱스를 파일 단위로 가린다(shadowing)**. 워커는 `fileId`가 열려 있으면 그 파일의 패키지 인덱스 항목을 무시한다 | 중복 제거(B6) |
| D7 | 타입은 **구조화된 Type 객체**다: `Scalar(base)`, `Vector(base,n)`, `Matrix(base,r,c)`, `Struct(symbolId)`, `Alias→target`, `Object(kind, templateArgs)`(Texture*, Sampler*, *Buffer<T>, RW*, ByteAddressBuffer…), `Array(elem, n)`, `Function`, `Error`. 비교와 변환 비용은 타입 체커가 계산한다 | B8, B9, B10 제거 |
| D8 | **builtin 테이블은 데이터로 정의**한다: intrinsic(제네릭 시그니처 `T dot(vector<T,N>, vector<T,N>)`), 객체 메서드, semantic(`SV_POSITION` 등), Unity 전역 변수 | 오버로드와 반환 타입을 정확히 계산할 수 있다. 하드코딩한 휴리스틱을 제거한다 |
| D9 | 이름 해석은 **바인더의 스코프 체인**으로 한다(블록, 함수, struct, cbuffer, 파일, include 순서, builtin). 이름 기반 후보 병합과 점수 휴리스틱은 폐기한다. 오버로드만 타입 체커가 결정한다 | B11, B15 제거 |
| D10 | include 해석기를 하나로 만든다. `Packages/<name>/...`는 패키지 alias 맵으로 결정적으로 변환하고, 상대 경로는 Unity 규칙을 따른다. 점수 휴리스틱은 쓰지 않는다 | B13 제거 |
| D11 | 생성기는 **매번 `Packages/**`를 처음부터 스캔**한다. 이전 출력은 절대 읽지 않는다. 출력 디렉터리는 빌드 전에 비운다 | B4 제거. 결정적이고 재현 가능하다 |
| D12 | 시맨틱 토큰 = **해석 결과를 그대로 투영**한 것이다(각 식별자 토큰의 resolved symbol kind와 modifier). 가중치 경쟁은 폐기한다 | B16 제거 |
| D13 | 메인 스레드는 **상태를 소유하지 않는다**. Monaco model version을 함께 보내고, 워커는 최신 버전만 처리한다. 오래된 응답은 버전 비교로 버린다 | B14 제거 |
| D14 | 크로스 파일 참조는 **역색인**(`symbolId → occurrences[]`)으로 처리한다. 생성 시점에 전체 패키지를 계산하고, 열린/워크스페이스 문서는 런타임에 증분으로 갱신한다 | B7 제거 |
| D15 | 파일 전체 결과는 **파일 뷰** 한 묶음으로 (파일, 버전, 프로파일)마다 한 번 만들고 한 번에 적용한다 | S1·S2 제거. 토큰과 흐리기가 어긋날 수 없다 |
| D16 | **출처는 정확할 때만**: 색인은 기본 프로파일에서만, 나머지는 런타임 분석. 위치 질의도 같은 출처를 쓴다 | S1 제거. 근사로 칠한 화면을 없앤다 |
| D17 | 투영 규칙과 범례는 **코어 하나**다. 뷰어는 재매핑하지 않는다 | S3·S4 제거 |
| D18 | **프로파일 = 선택 키워드 + 분석 문맥(호스트 `.shader`·Pass)**, 키와 출처는 한 곳(`resolveProfile()`)에서 정한다. 새 기능은 파일 뷰의 항목이나 `resolveProfile().source`를 거치는 질의로만 넣는다 | S1·S6·S8 제거. 기능이 늘어도 화면이 한 프로파일로 남는다 |
| D19 | **컴파일되지 않는 코드는 보이되 흐리게 표시한다**: 비활성 구간(줄), 버려진 매크로 인자(글자 범위), 꺼진 매크로 이름(토큰)을 같은 토글로 켜고 끈다. 알려진 매크로인지는 분석 데이터(선언된 키워드, 패키지 `#define`)로 정한다 | N1·N2를 없앤다. UI 매크로 목록과 파일 분석 결과가 어긋나지 않는다 |
| D20 | 꺼진 매크로 이름은 `inactive`가 아니라 **`disabled` modifier**로 표시한다 | 구간이 컴파일되지 않는 경우(`inactive`)와 이름이 현재 꺼진 경우(`disabled`)를 테마에서 따로 칠할 수 있다 |

### 3.3 새 디렉터리 구성 (안)

```text
src/
  analysis-core/                 # 순수 TS. DOM·Worker·Node API 금지
    text/        source-file.ts, line-map.ts, position.ts
    lexer/       tokens.ts, lexer.ts
    preprocess/  preprocessor.ts, macro-table.ts, expr-eval.ts, include-resolver.ts, origin-map.ts
    shaderlab/   shaderlab-parser.ts, shaderlab-ast.ts   # Properties/SubShader/Pass/Tags + 임베디드 블록
    hlsl/        parser.ts, ast.ts, recovery.ts
    bind/        binder.ts, scope.ts, symbol.ts, symbol-id.ts
    types/       type.ts, type-checker.ts, conversions.ts, overload.ts, swizzle.ts
    builtins/    intrinsics.data.ts, objects.data.ts, semantics.data.ts, unity-globals.data.ts
    profile/     build-profile.ts, keyword-discovery.ts
    unit/        compilation-unit.ts       # 위 단계를 엮는 진입점, 캐시 키 계산
    index/       index-model.ts, emit.ts, reverse-index.ts
    services/    definition.ts, references.ts, hover.ts, completion.ts, signature.ts,
                 semantic-tokens.ts, inactive-ranges.ts, diagnostics.ts, symbols.ts
  ide/
    worker/      analysis-worker.ts, workspace.ts, package-index-loader.ts, protocol.ts
    monaco/      adapter.ts, monarch-hlsl.ts, monarch-shaderlab.ts, legend.ts
    ui/ state/ workspace/ graph/   # 기존 UI 계층을 정리해 이동
  pages/ layouts/ components/      # IDE 라우트만
tools/
  build-index.mjs                  # analysis-core를 import해서 Index v5 생성
  checks/                          # 골든 / 커버리지 / 성능 테스트
```

### 3.4 Index v5 데이터 모델

```text
generated/v5/current.json             { schema:5, root }  # 현재 색인 폴더 이름. 항상 재검증(R1)
generated/v5/<URP 버전>-<출력 digest 8자>/   # 예: 17.6.0-1d3e6756. 내용이 같으면 이름도 같다. immutable 캐시
  manifest.json      { schema:5, packages[], files[{fileId, path, hash, language, lineCount}],
                       includeGraph[{from, to, line}],
                       keywordGroups[], profiles[{bit, id, keywordSelection}], chunks{} }
  sources/<fileKey>.txt               # 원문 (뷰어 표시용)
  units/<fileKey>.json                # 파일별 분석 결과(생성 프로파일들의 합집합, §3.9)
     symbols[{id, kind, name, container, typeId, range, selectionRange, branchKey, profileMask, doc}]
     occurrences[{tokenRange, symbolId, role: decl|read|write|call|type|include, profileMask}]
     inactiveRanges[{range, profileMask}], foldingRanges[], diagnostics[]
  types.json                          # 사용자 정의 타입 테이블 (struct, alias, 필드 → typeId)
  xref/<chunk>.json                   # symbolId → [fileId, range, role][] 역색인
  search/<chunk>.json                 # 이름 prefix → symbolId (workspace symbol, 완성용)
```

- 폴더 이름은 주소일 뿐이다. 버전은 `manifest.json`의 `packages`에서 읽는다(R1, 2026-11-26).
- 런타임은 열린 파일의 `units/*.json`을 바로 쓰지 않고 analysis-core로 **다시 분석**한다(같은 코드라 결과가 같다). `units`는 열리지 않은 파일의 hover, 정의, 참조 응답에 쓴다.
- 결과가 프로파일에 의존하는 파일은 기본 프로파일로 생성하고, 다른 프로파일은 런타임에서 계산한다.

### 3.5 요청 흐름 (정의로 이동 예시)

```text
Monaco F12 → adapter.definition(uri, version, pos)
  → worker: unit = cache.get(fileId, version, profile) ?? analyze()
  → token = unit.tokenAt(pos)            # 전처리 후 토큰. origin으로 원본 위치 역매핑
  → occ = unit.occurrenceAt(token)       # 바인더/타입체커가 이미 결정한 symbolId
  → loc = workspace.locate(occ.symbolId) # 열린 문서 > 워크스페이스 > 패키지 units
  → [loc]                                 # 단일 결과
```

- 매크로 전개로 생긴 토큰 위에서 정의 이동을 하면 1차로 매크로 정의(`#define`)로 이동하고, 피연산자 위치에서는 전개 결과의 심볼로 이동한다(clangd 방식).
- 참조 찾기 = 현재 열린 문서들의 occurrence와 `xref` 역색인을 합친 뒤, 섀도잉된 파일을 제외한다.

### 3.6 하이라이트 파이프라인

1. **즉시**: Monarch 문법(HLSL, ShaderLab)으로 키워드, 숫자, 문자열, 주석, 전처리 지시문을 칠한다.
2. **분석 완료 시**: `semanticTokens`(D12)와 `inactiveRanges`를 같은 `unit` 버전에서 한 번에 받아 적용한다. 버전이 다르면 버린다. 이것을 보장하는 구조가 §3.11 파일 뷰다(D15).
3. 프로파일을 바꾸면 같은 경로로 다시 계산한다. 기존의 epoch, staged commit, background continuation 상태 기계는 폐기한다.
4. 토큰 범례(목표. 실제 범례는 코어 `SEMANTIC_LEGEND` 하나다, D17·§3.11. 지금 종류는 `type`·`struct`·`parameter`·`variable`·`property`·`function`·`method`·`macro`): `namespace?`, `type`, `struct`, `typeParameter`, `parameter`, `variable`, `property`(필드), `function`, `method`, `macro`, `keyword`, `semantic`(SV_*) + modifier `declaration`, `readonly`(const/uniform), `static`, `defaultLibrary`(builtin), `inactive`.

### 3.7 빌드 프로파일 UI
- 파일 상단 바에 현재 프로파일(활성 키워드 목록)을 표시한다.
- `.shader` 파일: Pass 선택, 키워드 그룹별 선택(multi_compile 그룹은 하나만 선택 가능).
- `.hlsl` 파일: 이 파일을 include하는 호스트 `.shader`/Pass를 고를 수 있다(호스트 브리지). 기본값은 include 그래프상 가장 가까운 Lit 계열 호스트다. 기존 analysis bridge 개념을 이 기능으로 단순화한다.

### 3.8 알고리즘 설계

**기본 관점**: HLSL은 C 계열 언어이고, Unity 컴파일도 "Pass 하나 + include 체인"을 하나의 번역 단위(TU)로 처리한다. 그래서 **C/C++ 언어 서버(clangd) 방식**이 가장 잘 맞는다. 규모는 URP+Core 셰이더 파일 294개, 심볼 약 2만 개로 크지 않다. 따라서 rust-analyzer 같은 복잡한 증분 엔진은 쓰지 않고, **"단위별 전체 재분석 + 공유 부분(preamble) 캐시"** 로 충분하다.

```text
소스 ─► ① 렉서 ─► ② 전처리(매크로 전개) ─► ③ 파서 ─► ④ 바인더 ─► ⑤ 타입 체커 ─► ⑥ 인덱스
                         ▲ preamble 캐시                                       │
                         └──────────── 번역 단위(TU) = Pass × 빌드 프로파일 ──────┘
```

| 단계 | 채택 알고리즘 | 이유와 세부 사항 | 참고 구현 |
|---|---|---|---|
| ① 렉서 | 손으로 짠 상태 기계(DFA) 스캐너 | 정규식보다 빠르고 정확하다. 토큰마다 원본 오프셋(파일 ID, 시작, 끝)을 붙여 이후 모든 위치 계산의 기준으로 쓴다 | clang Lexer |
| ② 전처리 | **C 표준 매크로 전개 알고리즘(hide set)** | 토큰마다 "이미 전개 중인 매크로 집합(hide set)"을 들고 다녀 재귀 전개를 막는다. object/function-like 매크로, `#`/`##`, `__VA_ARGS__`를 지원한다 | Prosser 알고리즘, clang Preprocessor, mcpp |
| ② 위치 추적 | **이중 위치(spelling / expansion)** | 토큰마다 글자가 실제로 쓰인 곳(spelling)과 매크로 호출 지점(expansion)을 둘 다 보관한다. `TEXTURE2D(_BaseMap);`이 전개되면서 만들어진 선언의 정의 위치를 매크로 호출 줄로 돌려줄 수 있다 | clang SourceLocation / SourceManager |
| ② `#if` 평가 | **정수 상수식 평가기(precedence climbing)** | 식 토큰을 먼저 매크로 전개해 **값을 반영**한다. `defined()`와 산술·비교·논리·삼항 연산을 모두 평가하고, 정의되지 않은 식별자는 0으로 둔다(C 표준). "모르면 참"을 없앤다(V1, V2 해결) | C11 §6.10.1 |
| ② include 최적화 | **include guard 감지**(multiple-include optimization) | 파일 전체가 `#ifndef X / #define X ... #endif`면 X를 기억해 두고, 두 번째 include부터는 파일을 열지 않는다 | clang MultipleIncludeOpt |
| ③ 파서 | **재귀 하강 + 표현식은 Pratt 파싱** | 오류 허용이 쉽고 위치 제어가 완전하다. 셰이더 파일은 수천 줄 이하라 편집할 때마다 전체 재파싱해도 몇 ms다. 증분 파싱(red-green tree)은 쓰지 않는다 | clang Parser, TypeScript parser |
| ③ 오류 복구 | **panic mode 동기화** | 오류가 나면 `;`, `}`, 다음 선언 키워드까지 건너뛰고 계속 진행한다. 입력 중인 코드에서도 AST가 대부분 살아남는다 | |
| ③ 모호성 해결 | **C "lexer hack"(타입 이름 집합 조회)** | `(float3)x`가 캐스트인지 괄호식인지, `a < b > c`가 템플릿인지 비교인지는 이름이 타입인지 알아야 판단할 수 있다. 파싱하면서 typedef/struct 이름 집합을 쌓아 조회한다. 전처리된 TU는 위에서 아래로 한 번 읽으면 되므로 자연스럽다 | C 컴파일러 일반 |
| ④ 바인더 | **단일 패스 스코프 스택**(해시맵 스택) | HLSL은 선언 후 사용(declare-before-use)이 원칙이다. TU를 위에서 아래로 한 번 순회하며 스코프(파일 → struct/cbuffer → 함수 → 블록)에 선언을 넣고 꺼낸다. 그 지점에서 보이는 선언이 결정적으로 하나다. 이름 기반 후보 병합과 점수 휴리스틱(B11, B15)을 대체한다 | |
| ④ 이름 공간 | 일반 이름 / 멤버 이름 분리 | 멤버 이름은 타입이 정해진 뒤 ⑤에서 찾는다. 같은 이름의 함수들은 오버로드 집합으로 묶고 선택은 ⑤에서 한다 | |
| ④ 결과물 | **occurrence 표** | 모든 식별자 토큰에 대해 `(범위, 대상 심볼 ID, 역할: 선언/읽기/쓰기/호출/타입/include)`를 기록한다. 정의 이동, 참조 찾기, 시맨틱 하이라이트가 모두 이 표 하나에서 나온다 | SCIP occurrence |
| ⑤ 타입 표현 | **해시 콘싱(interning)** | `float3`는 프로그램 전체에서 객체 하나뿐이라 타입 비교가 포인터 비교다. struct는 이름이 아니라 **심볼 ID로 구분하는 명목 타입**이라 다른 파일의 같은 이름 struct가 섞이지 않는다(B8, B10 해결) | |
| ⑤ 별칭 | **정규 타입(canonical) + 표기(sugar) 이중 보관** | `real3`는 표시용으로 남기고 비교는 `half3`(또는 `float3`)로 한다 | clang QualType |
| ⑤ 타입 계산 | **AST 상향식 합성**(synthesized attribute) | 리터럴, 변수, 멤버, 스위즐, 인덱스, 호출의 타입을 자식에서 부모로 올리며 계산한다. HLSL에는 사용자 제네릭이 없어서 충분하다 | |
| ⑤ builtin 제네릭 | **단순 단일화(unification)** | `T dot(vector<T,N>, vector<T,N>)`, `Texture2D<T>::Sample → T`처럼 템플릿 변수 T와 N만 맞추면 된다 | |
| ⑤ 오버로드 | **C++ 변환 순위 비교**(implicit conversion sequence ranking) | 인자마다 등급을 매긴다: 정확 일치 > 승격 > 변환 > 브로드캐스트/축소. **모든 인자에서 같거나 낫고 하나 이상에서 더 나은** 후보를 고른다. 가중치 합산 방식은 결과가 우연에 좌우되므로 폐기한다. 정말 모호한 경우만 모호하다고 판정한다 | C++ [over.match.best] |
| ⑥ 심볼 ID | **의미 기반 ID(USR 방식)** | 위치가 아니라 의미로 만든다. 예: `<URP>/ShaderLibrary/RealtimeLights.hlsl#fn:GetMainLight(float4)`. 편집해도 ID가 바뀌지 않는다(D5) | clang USR |
| ⑥ 인덱스 구조 | **표 3개**: 심볼 표(`ID → 선언 정보`), 파일별 occurrence 표, 역참조 표(`ID → 사용처`) | occurrence 표를 시작 오프셋 기준으로 정렬해 두면 커서 위치 조회는 **이진 탐색 O(log n)** 이다. 토큰 범위끼리는 겹치지 않으므로 구간 트리는 필요 없다 | SCIP, LSIF |
| ⑥ 저장 단위 | **파일 단위 샤드** | 인덱스를 파일별로 나눠 저장한다. 파일을 열거나 편집하면 그 샤드 하나만 교체한다. 열린 파일이 생성 인덱스를 가리는 방식이며, 중복이 구조적으로 생길 수 없다(D6) | clangd background index |
| ⑥ 이름 검색 | 정렬된 이름 배열 + 이진 탐색(접두어). 필요하면 **trigram 역색인**(부분 문자열·퍼지) | 2만 개 규모에서는 둘 다 충분히 빠르다 | clangd dex |
| 캐시 | **preamble 캐시** | 사용자는 거의 항상 메인 파일만 편집하고 위쪽 `#include` 줄들은 그대로다. include 앞부분까지 처리한 결과(매크로 표, 스코프, 타입)를 스냅샷으로 저장하고, 편집하면 그 뒤만 다시 분석한다. 키는 `(include 경로 내용 해시, 들어오는 define 집합)`이다 | clangd preamble |

**쓰지 않는 것**
- tree-sitter: 매크로를 전개하지 못하고, 동봉된 `tree-sitter-hlsl-0.2.0.tgz`에는 브라우저용 wasm 빌드도 없다.
- 증분 파싱(red-green tree): 파일 크기상 이득이 없다.
- 질의 기반 증분 계산(salsa): 이 규모에서는 과하다. preamble과 내용 해시 메모이제이션으로 충분하다.

### 3.9 Variant(키워드 조합) 처리 설계

셰이더 고유 문제다. 모든 `#if` 분기를 동시에 파싱하는 variability-aware 파싱(TypeChef, SuperC)은 학술적으로 존재하지만 구현 비용이 너무 크다. **채택: 프로파일 단위로 정확하게 분석하고, 인덱스에서는 합집합으로 처리한다.**

**1) 프로파일 모델**
```text
BuildProfile {
  id
  hostFileId, passName          # TU 기준. .hlsl 단독이면 호스트 브리지로 선택
  platformDefines[]             # SHADER_API_D3D11, UNITY_REVERSED_Z=1, SHADER_TARGET=45 …
  passDefines[]                 # Pass 안의 #define, #pragma target 등
  keywordSelection: { groupId → keyword | "_" }   # 그룹마다 정확히 하나 (V3 해결)
}
KeywordGroup { id, kind: multi_compile | shader_feature | *_local | *_vertex/_fragment, options[], sourceRange }
```
- 키워드 그룹은 `#pragma` 한 줄이 그룹 하나다. `_`/`__`는 "전부 끔" 선택지로 보존한다.
- 기본 선택은 Unity 규칙을 따른다: 요청한 키워드가 하나도 없는 그룹은 첫 옵션(`multi_compile A B` → A, `multi_compile A` → A). `shader_feature A`는 `_ A`라 끔. 구현은 `unity-pass-unit.ts` `effectiveKeywords` 한 곳이고 패키지 색인과 워크스페이스가 함께 쓴다(2026-12-02, §8 5). 플랫폼 기본값은 D3D11 데스크톱이다.
- 기존 매크로 프리셋 13종은 **"키워드 선택 프리셋"** 으로 옮긴다. 전역 설정이 아니라 셰이더·Pass별로 저장한다(V4 해결).

**2) 분석 (IDE)**
- 현재 선택된 프로파일 하나를 §3.8의 전처리기로 **정확히** 분석한다. 분기 상태는 `active`/`inactive` 두 가지뿐이다. `unknown`과 시간에 따른 수렴 단계는 없앤다(V5 해결, B14 제거).
- 프로파일을 바꾸면 preamble 캐시 키가 바뀌므로 해당 부분만 다시 분석한다.

**3) 인덱스 (생성기)**
- 기본 프로파일과 **키워드 그룹별 단독 토글 프로파일**을 함께 분석한다. 전체 조합(2ⁿ)이 아니라 기본 프로파일에서 그룹 하나만 다른 옵션으로 바꾼 프로파일들이다. 대략 `1 + Σ(그룹별 옵션 수 − 1)`개다.
- 프로파일마다 결과가 같은 심볼·occurrence는 하나로 합치고, **"이 결과가 나온 프로파일 집합"을 비트마스크**로 붙인다.
  ```text
  symbols[{ id, …, profileMask }]          # 이 정의가 존재하는 프로파일들
  occurrences[{ range, symbolId, role, profileMask }]
  manifest.profiles[{ bit, id, keywordSelection }]
  ```
- 같은 이름이 분기마다 다르게 정의된 경우(`#if REAL_IS_HALF` 아래의 `real` 등)는 분기 키로 서로 다른 심볼 ID를 갖고, 각자의 마스크를 가진다(V6 해결).

**4) 소비 규칙**
- 정의 이동: 현재 프로파일 비트가 켜진 대상만 돌려준다. 해당하는 대상이 없으면 "다른 variant에서 정의됨" 안내와 함께, 그 대상과 필요한 키워드를 보여준다.
- hover: 현재 프로파일 결과를 보여주고, 다른 프로파일에서 결과가 다르면 함께 표시한다(예: `real3` → `half3` (모바일) / `float3` (데스크톱)).
- 비활성 블록 표시: 현재 프로파일 기준이다. 비활성 블록 위에 hover하면 "이 블록을 켜는 키워드"를 안내한다(분기 조건식에서 역산).

### 3.10 검색 노출(SEO) 설계

**목표**: `GetMainLight`, `TransformObjectToHClip`, `SampleSH`, `UniversalFragmentPBR`처럼 HLSL 함수나 셰이더 파일 이름으로 구글에서 검색하면 이 사이트가 뜨게 한다. **사이트에 들어오면 어느 URL이든 IDE 화면으로 열린다**(요구사항).

> 계획 시점의 현재 상태 진단(1)과 경쟁 분석(9, 2026-11-26 조사)은 기록 문서로 옮겼다(2026-12-02).

**2) 원칙**
1. **모든 색인 URL은 IDE 화면이다.** 문서형 랜딩 페이지를 따로 만들지 않는다. 같은 IDE 셸이 URL에 따라 다른 파일과 심볼을 열고 있을 뿐이다.
2. **크롤러가 보는 내용 = 사용자가 보는 내용.** 숨긴 텍스트는 쓰지 않는다. 빌드 시 IDE 셸을 정적 HTML로 미리 렌더링한다. 에디터 영역에는 하이라이트된 코드(`<pre><code>`)를, 옆 패널에는 **실제로 보이는 "심볼 정보" 패널**을 둔다. Monaco는 로드된 뒤 같은 자리를 대체한다(하이드레이션).
3. **검색 단위는 심볼이다.** 함수 이름(오버로드 묶음), 구조체, 공개 매크로, 전역 변수마다 페이지를 만든다.
4. **깨끗한 경로 URL을 정적으로 생성한다.** 쿼리 URL로 바꾸지 않는다(S4 해결). URL에는 줄 번호와 패키지 버전을 넣지 않는다.

**3) URL 구조 (안)**

| URL | 화면 | 색인 |
|---|---|---|
| `/` | IDE Quick Start | ○ |
| `/symbol/GetMainLight` | 정의 파일을 열고 정의 위치로 이동. 심볼 패널 표시 | ○ (핵심) |
| `/symbols/` | A–Z 심볼 색인 허브 (기존 Index 페이지) | ○ |
| `/urp/ShaderLibrary/RealtimeLights.hlsl` | 파일 열기. 파일 개요 패널(포함 심볼, include 관계) | ○ |
| `/urp/ShaderLibrary/` | 폴더 목록 허브 | ○ |
| `/urp/ShaderLibrary/RealtimeLights.hlsl#L121` | 줄 이동 (fragment라 별도 색인 없음) | — |
| `/ide/files/**` (기존) | 버린다(검색 결과에 없어 301 없음, 2026-11-26 결정). 검색 결과에 있는 예전 코드 페이지만 301 | — |

- 이름이 여러 패키지나 파일에 있으면 한 페이지(`/symbol/<name>`)에 모든 정의를 나열한다. 검색 의도("이 이름이 뭐지")와 맞기 때문이다.

**4) 심볼 페이지의 보이는 내용** (모두 Index v5 §3.4에서 그대로 생성한다)
- H1: 심볼 이름. 종류(function/struct/macro/variable)와 패키지
- 시그니처 목록: 오버로드별 반환 타입과 매개변수 타입, 정의 위치(파일:줄 링크)
- variant 조건: 이 정의가 존재하는 키워드·플랫폼 조건(§3.9 `profileMask`)
- 매크로면 전개 결과, 구조체면 필드 표(타입, semantic)
- 사용처 상위 N개와 전체 개수(xref), 호출하는 함수 / 호출되는 함수
- 소스의 문서 주석 자동 추출. **핵심 심볼에는 검수를 거친 1~3문장 설명**(처음 목표는 약 200개)을 추가한다. 검수는 정의 코드와 대조해 맞다고 판단한 것만 통과시키며, Claude에게 맡긴다(2026-12-09 사용자 결정). 이것이 가장 큰 차별점이다
- 정의 코드: 에디터 영역에 정의 범위(함수 본문 전체)를 정적 렌더링한다

**5) 메타데이터와 크롤링**
- `title`: `GetMainLight — URP 17.6 HLSL function | <사이트명>` (60자 이내)
- `description`: 대표 시그니처, 정의 파일, 오버로드 수, 사용처 수
- `canonical`: 자기 경로
- 로케일: UI 문자열만 다른 `/en/`, `/ja/`, `/zh/` 변형은 심볼·파일 페이지를 따로 색인하지 않는다. 검색어가 영어 식별자이므로 색인 언어를 하나로 정한다(§8)
- 구조화 데이터: `SoftwareSourceCode`(programmingLanguage `HLSL`, runtimePlatform `Unity 6000.6`, license) + `BreadcrumbList`(패키지 → 폴더 → 파일 → 심볼)
- sitemap index를 심볼·파일·폴더로 나누고, `lastmod`는 패키지 갱신일로 한다(`docs/guides/UNITY_PACKAGE_UPDATE.md` §3.6과 연계)
- 내부 링크는 일반 `<a href>`로 만든다(정의, 사용처, 타입, 호출 관계). JavaScript 없이도 크롤러가 심볼 그래프를 따라 사이트 전체를 발견할 수 있다

**6) 범위와 품질 기준**
- 페이지 수 추정: 심볼 3~5천 + 파일 294 + 폴더. Cloudflare Pages 무료 플랜 파일 수 한도(20,000) 안에 들어가도록 Phase 4의 청크 정책과 함께 점검한다
- thin content 방지: 사용처가 0이고 문서 주석도 없는 내부 심볼, include guard, 내부 전용 매크로는 페이지를 만들지 않는다

**7) 성능 (Core Web Vitals)**
- 첫 화면(LCP)은 SSR된 코드와 심볼 패널이다. Monaco(CDN)는 첫 렌더 후 지연 로드한다
- Monaco 컨테이너 크기를 SSR 뷰와 같게 고정해 레이아웃 이동(CLS)을 없앤다
- 수천 줄짜리 파일은 SSR에서 정의 주변만 렌더링하고, 전체는 Monaco 로드 후에 보여준다

**8) 운영**
- Google Search Console에 등록하고 sitemap을 제출한 뒤 색인 커버리지를 모니터링한다. Bing Webmaster / IndexNow는 선택이다
- 패키지를 갱신하면 sitemap과 페이지를 재생성한다

### 3.11 시맨틱 토큰 재설계: 한 프로파일, 한 출처 선택, 한 파일 뷰 (2026-11-25 추가, 같은 날 개정)

> 현황 진단(3.11.1), 완료 기준(3.11.8), 지운 것(3.11.10)은 끝난 작업이라 기록 문서로 옮겼다(2026-12-02).

사용자 보고(2026-11-25): `<URP>/Shaders/LitForwardPass.hlsl`에서 같은 `inputData`가 `#if` 안에서는 색이 없고 밖에서는 색이 있다. 원인을 추적하면서 시맨틱 토큰 경로와, 같은 결과를 쓰는 다른 기능(흐리기, hover, 정의, 참조, 아웃라인, 진단)까지 점검했다. 이 절은 그 결과와 새 구조다. 작업 단계는 기록 문서 §9 Phase 5 "ST"에 있다.

한 줄 요약: 지금은 기능마다 키워드 상태를 따로 읽고 출처(색인 또는 워커)를 따로 고른다. 그래서 같은 화면에 서로 다른 프로파일의 결과가 섞인다. 새 구조는 **프로파일을 한 값으로 정하고(§3.11.3), 출처 선택을 한 함수에 모으고(`route`), 파일 전체 결과를 한 묶음(파일 뷰)으로 한 번에 적용한다.** 정합성은 검사 스크립트와 고정 기준선으로 지킨다(§3.11.7).

#### 3.11.2 설계 원칙

- P1 **한 프로파일**: 한 파일 화면의 모든 결과(시맨틱 토큰, 비활성 범위, 비활성 구간 토큰, 진단, 아웃라인, hover, 정의, 참조, completion, signature)는 같은 프로파일의 분석에서 나온다
- P2 **파일 뷰**: 파일 전체 결과는 한 번의 분석에서 한 묶음으로 나오고, 한 번에 적용된다. §3.6 2를 구조로 보장한다
- P3 **투영과 범례는 코어에 하나**: 색인과 런타임이 같은 함수로 투영한다(D12). 뷰어는 코어 범례를 그대로 Monaco에 넘긴다
- P4 **정확한 출처만 쓴다**: 색인은 기본 프로파일(키워드 없음, 기본 문맥)에서만 정확하므로 그때만 쓴다. 나머지는 워커 재분석으로 답한다. 화면을 근사(`rowInProfile`)로 칠하지 않는다. 근사가 남는 곳(§3.11.9)은 근사라고 밝힌다
- P5 **통째로 바꾼다**: 새 뷰가 오기 전까지 이전 뷰를 그대로 둔다(토큰만 또는 장식만 바뀌는 순간이 없다). 늦게 온 응답은 (문서 버전, 프로파일 키)로 버린다(D13)
- P6 **새 기능을 넣는 자리는 둘뿐이다**: 파일 전체 결과면 파일 뷰의 항목으로, 위치 질의면 `route()`를 거치는 질의로 넣는다. 자기만의 요청·캐시·적용 시점을 가진 경로는 만들지 않는다
- P7 **정합성은 검사로 지킨다**: 출처가 바뀌어도 결과가 같다는 것(색인 = 런타임)과 화면이 한 프로파일이라는 것을 검사 스크립트와 고정 브라우저 기준선으로 확인한다(§3.11.7). 사람이 눈으로 확인하는 것에 기대지 않는다

#### 3.11.3 구조

```
 선택 키워드(정렬) + 분석 문맥(호스트 .shader·Pass, 기본값은 색인 context) ──► ProfileKey
                                    │   currentProfile() 한 곳에서 만든다
                                    ▼
 [메인] route(fileId, profile) ── 출처 선택은 여기 하나
          ├ 패키지 파일 + 기본 프로파일 ──► IndexClient.unit ──► fileViewFromIndexUnit()  [코어]
          └ 그 밖(워크스페이스, 키워드 선택, 호스트 변경) ──► 워커 fileView ──► fileViewFromUnits()  [코어]
                                    │
 [메인] FileViewController ── (파일, 문서 버전, 프로파일 키)마다 뷰 하나
          ├ 요청 중복 제거(같은 키는 진행 중인 요청 재사용), 버전·프로파일 가드
          ├ store: fileId → 적용된 뷰 { view, docVersion, profileKey, source }
          └ semanticTokensFor(fileId): 뷰를 받는 그 틱에 흐리기 장식·진단을 적용하고 토큰을 돌려준다
                                    │
 Monaco semantic tokens provider = semanticTokensFor만 부른다(직접 분석·요청 없음)
 위치 질의(hover·정의·참조·completion·signature)와 아웃라인 = 같은 route()로 출처를 고른다
```

- 파일 뷰(코어 `services/file-view.ts`, ST1 완료)
  - `type FileView = { fileId; tokens: SemanticToken[]; inactive: InactiveRange[] }`(줄·열은 1부터). ST5에서 비활성 구간 토큰, ST6에서 진단(워크스페이스)이 같은 묶음에 들어온다
  - 코어 뷰는 순수 데이터다. 프로파일 키·출처·문서 버전은 메인의 store가 붙인다(같은 뷰를 생성기·검사·워커가 함께 쓰기 위해서다)
  - `fileViewFromUnits(units, fileId)`: `.shader`는 패스별 unit을 합친다(같은 위치는 먼저 나온 것, 비활성 범위는 합집합). `fileViewFromIndexUnit(fileId, unit)`: 색인 unit 행에서 같은 규칙으로 만든다
  - 두 함수 모두 `projectOccurrence(symbolId, role)` 하나로 토큰 종류와 modifier를 정한다(D12). `SEMANTIC_LEGEND`·`ROLE_CODE`도 여기서 내보낸다
- 패키지 파일의 분석 단위(코어 `unit/package-units.ts`, ST1 완료): `PackageUnits.unitsFor(fileId, context, keywords, line?)`가 색인 `context`(호스트 패스·자기 패스·단독)대로 unit을 고른다. 생성기·`check:file-view`·워커가 같은 코드를 쓴다. ST4에서 호스트 선택(S6)을 받는다
- 워커(ST2 완료): `fileView` 메서드 하나. 패키지 파일은 `PackageUnits`, 워크스페이스 파일은 편집기 텍스트로 `WorkspaceAnalyzer`를 쓴다
- 메인(ST3): `bootstrap/file-view-controller.ts`(새 파일)가 `preprocess-presentation-controller.ts`의 장식 코드와 브리지의 토큰·비활성 함수를 대신한다. 추적 이벤트 `file-view-loaded`(출처, 걸린 시간), `file-view-applied`(출처, 프로파일 키, 토큰 수, 비활성 줄 수)
- 프로파일 키(ST3에서 키워드, ST4에서 문맥까지): `currentProfile()` 한 곳에서 만든다. 키워드는 `highlightEnabledMacros`, 문맥은 분석기 브리지 설정(`hostShaderFileId`)에서 읽는다. 지금 브리지에 흩어진 `selectedKeywords`·`hasSelectedKeywords`를 대신한다

설계 결정은 §3.2의 D15~D18이다.

#### 3.11.4 기능별 출처와 프로파일 (목표 표)

화면의 모든 기능이 이 표를 따른다. "기본"은 키워드 없음·기본 문맥, "선택"은 그 밖이다.

| 기능 | 패키지 파일, 기본 | 패키지 파일, 선택 | 워크스페이스 파일 | 단계 |
|---|---|---|---|---|
| 시맨틱 토큰, 비활성 범위 | 색인 unit → 파일 뷰 | 워커 `fileView` | 워커 `fileView`(편집기 텍스트) | ST3 |
| 비활성 구간 토큰(`inactive`) | 색인의 다른 단일 키워드 프로파일 행 + 이름 조회 | 같은 규칙(현재 선택에서 꺼진 구간) | 이름 조회 | ST5 |
| 진단 | 없음(읽기 전용, 거짓 경고 방지) | 없음 | 파일 뷰에 포함 | ST6 |
| 아웃라인 | 색인 | 워커(같은 프로파일) | 워커 | ST4 |
| hover, 정의 | 색인 | 워커 | 워커 | ST4 |
| 참조 | 색인 `xref` | 파일 안: 워커. 파일 밖: `xref` + 프로파일 마스크(여러 키워드는 근사, §3.11.9) | 파일 안: 워커 | ST4 |
| completion, signature | 없음(읽기 전용) | 없음 | 워커 | ST4(경로만 통일) |

모든 행의 출처 선택은 `route()`에서만 한다. 표에 없는 새 기능은 P6에 따라 이 표에 한 줄을 더하는 방식으로 넣는다.

#### 3.11.5 새 기능: 비활성 구간 토큰 (S5 회귀 복원)

v2에서는 비활성 분기 안의 식별자도 종류별 색에 `inactive`(회색)를 얹어 보여줬다. 새 코어는 비활성 구간을 파싱하지 않아 이 기능이 사라졌다. 새 구조에서는 이름 짐작이 아니라 **그 구간을 켜는 프로파일의 해석 결과**로 되살린다.

- 파일 뷰에 비활성 구간 토큰을 더한다. 활성 토큰과 같은 `SemanticToken`이고 modifier에 `inactive`가 붙는다. 비활성 범위 밖에는 절대 붙지 않는다
- 출처(정확한 것부터)
  1. **다른 프로파일의 해석**: 색인 행의 프로파일 마스크로, 현재 선택에는 없고 다른 단일 키워드 프로파일에는 있는 행 중 현재 비활성 범위 안의 것. 예: 키워드 없음에서 `#if defined(_NORMALMAP)` 안의 `inputData`는 `_NORMALMAP` 프로파일 행으로 칠한다. 패키지 파일은 런타임 분석 없이 바로 나온다
  2. **이름 조회(대체)**: 1로 못 칠한 식별자는 현재 unit의 전역 심볼(함수, 매크로, 타입, 전역 변수, 구조체 필드 이름)을 이름으로 찾아 칠한다. 지역 변수·오버로드는 정하지 않는다(종류만). 워크스페이스 파일도 이 경로를 쓴다
- 출처 1이 정확하다는 전제는 검사로 확인한다: 색인의 단일 키워드 프로파일 행 = 그 키워드로 런타임 분석한 결과(§3.11.7 `check:file-view --profiles`)
- 표시: "비활성 전처리 및 동작 흐리게 표시"는 `inactive` 토큰을 회색 계열로 칠하고(종류 구분은 채도·밝기로 남김), "비활성 브랜치 구간 흐리게 표시"는 지금처럼 줄 전체 불투명도를 낮춘다. 두 설정은 함께 또는 따로 쓸 수 있다. 정확도 향상 모드(v2 전용 스위치)는 지운다
- hover·정의 이동도 같은 출처 순서를 따른다(비활성 구간에서는 "이 블록을 켜는 키워드" 안내와 함께, §3.9 4) 소비 규칙)

#### 3.11.6 새 기능: 워크스페이스 진단을 파일 뷰에

- 워크스페이스 파일의 진단을 워커 `fileView` 응답에 싣고, 토큰·흐리기와 같은 틱에 마커로 적용한다. 진단 별도 요청과 캐시(`lastDiagnostics`)는 지운다
- 패키지 파일은 진단을 내지 않는다(지금과 같음)

#### 3.11.7 정합성 보장

출처가 바뀌어도, 기능이 달라도, 화면은 한 프로파일이어야 한다. 다음으로 지킨다.

- **출처 일관성 검사 `check:file-view`**(ST1 완료, ST5에서 확장)
  - 기본: 분석하는 패키지 파일 462개 모두에서 색인 뷰 = 런타임 기본 프로파일 뷰(토큰, 비활성 범위). 하나라도 다르면 실패한다
  - `--keywords K`: 런타임 쪽만 키워드를 켠다. 영향받는 파일은 반드시 불일치로 잡혀야 한다(검사가 실패할 수 있다는 확인)
  - `--profiles`(ST5): 색인 manifest의 단일 키워드 프로파일마다, 색인 행 중 그 프로파일 마스크에 든 것 = 그 키워드로 런타임 분석한 결과. 비활성 구간 토큰 출처 1과 참조의 프로파일 마스크가 정확하다는 보장이다
- **화면 일관성**: provider가 받는 토큰과 장식·진단은 같은 store 항목에서 같은 틱에 나온다(구조로 보장). 위치 질의는 같은 `resolveProfile()`를 쓴다(ST4). 늦게 온 응답은 (문서 버전, 프로파일 키)로 버린다
- **추적 이벤트**: `file-view-applied`는 적용된 뷰의 출처(`viewSource`)와 프로파일 키를 기록한다. 키워드를 한 번 바꾸면 이 이벤트가 한 번 나와야 한다
- **고정 브라우저 기준선**(단계마다 같은 값으로 확인한다. 줄 단위 대조는 `pnpm check:file-view`가 한다. `docs/guides/VERIFICATION_COMMANDS.md` §5)
  - `LitForwardPass` 프리셋 `lit-default`(뷰어 기본값): 출처 분석, 시맨틱 토큰 254개, 비활성 54줄, 글자 범위 15개(NC4 전 11개). 93·95·106·114행에 색이 있고, 97·104·108·111·112행은 색 없이 흐리다. 줄별 토큰과 장식을 대조해 어긋난 줄이 0이다
  - `LitForwardPass` 프리셋 `baseline-none`(키워드 없음): 출처 색인, 시맨틱 토큰 217개, 비활성 67줄. 위 줄들이 정반대가 된다(93·95·104·106·111·112행 흐림, 97·108·114행 색)
  - 토큰 수는 NC1(2026-11-26)에서 223→254, 180→217로 바뀌었다. 꺼진 매크로 이름과 키워드 선언에도 `macro` 토큰이 생겼기 때문이다. 비활성 줄 수는 그대로다
  - 이전 기록의 "비활성 54줄"은 `lit-default` 값이고, "토큰 180개"는 ST3 전 시맨틱 토큰이 프리셋과 무관하게 색인 기본 프로파일이었던 값이다(S1)
  - F12 `OUTPUT_LIGHTMAP_UV` → `Lighting.hlsl:18`, hover(`InitializeInputData` 74줄)
  - 워크스페이스 파일 `virtual:Assets/WorkspaceCheck.shader`: 시맨틱 토큰 22개
- **회귀 검사**: `pnpm test:core`, `pnpm check:index`, `pnpm check:file-view`, `pnpm check:runtime`, `pnpm check`를 ST 단계마다 돌린다

#### 3.11.9 알려진 한계와 선택 개선 (ST 뒤로 미룸)

- 한계: 여러 키워드를 함께 켰을 때 **파일 밖 참조**는 색인의 단일 키워드 마스크 근사다(전체 패키지를 그 조합으로 재분석하지 않는다). 참조 결과에 "근사" 표시를 붙이는 것을 선택 개선으로 둔다
- modifier 보강: `defaultLibrary`(intrinsic 호출·객체 메서드, 바인더 `calls`의 `intrinsic: true`), `readonly`(const, cbuffer 상수)
- S7 매크로 인자 대체 해석: §3.12(NC2)로 옮겼다. 버려진 인자를 글자 단위 비활성 범위로 다룬다
- 색인에 프로파일별 비활성 범위 저장: 키워드 선택 상태에서도 첫 화면을 색인으로 즉시 그리려는 경우. 지금 재분석 비용으로는 필요 없다
- `.shader` 첫 뷰 시간: `Lit.shader` 첫 방문 806ms → NC3 측정 751ms(목표 500ms). 워커가 패키지 파일을 처음 적재하는 비용이다. 적재를 앞당기거나(페이지 유휴 시) 첫 뷰만 색인으로 먼저 그리는 방법이 있다
  - 결정(사용자, 2026-11-26): 751ms는 허용한다. 개선 작업은 하지 않는다. 크게 나빠지면(예: 1초 초과) 다시 본다
- 현재 프로파일 표시: 파일 상단 또는 상태 표시줄에 적용된 뷰의 프로파일과 출처(색인·분석)를 보여준다. 프로파일 UI(후순위 "전처리 우측 패널")에서 함께 한다

### 3.12 현재 프로파일에서 컴파일되지 않는 코드 표시, 우클릭 정리 (2026-11-26 추가, Phase 7보다 먼저)

> 현황 진단(3.12.1), 완료 기준(3.12.4)은 기록 문서로 옮겼다(2026-12-02). 후속 결함(3.12.6)은 NC4~NC6에서 고쳤고, 코드 주석이 가리키므로 여기 둔다.

사용자 보고(2026-11-26) 세 가지를 조사했다. 그중 둘은 원인이 같다. 현재 프로파일에서 컴파일되지 않는 코드가 **흐리게 보이지 않고 흰 글자로** 남는다. 비활성 `#if` 구간은 ST5에서 해결했다. 줄 단위가 아닌 두 경우가 남았다.

#### 3.12.2 원칙

- **C1 한 규칙**: 현재 프로파일에서 컴파일되지 않는 코드는 종류와 상관없이 보이되 흐리게 표시한다. 세 단위를 같은 토글("비활성 전처리 및 동작 흐리게 표시")로 켜고 끈다.
  - 줄 단위: 비활성 구간(ST5)
  - 글자 단위: 버려진 매크로 인자(N1)
  - 이름 단위: 꺼진 매크로(N2)
- **C2 분석 데이터로 판단한다**: 알려진 매크로인지는 분석 결과로 정한다. 상세 설정의 매크로 목록은 쓰지 않는다. 그 목록은 프리셋과 사용자 추가 항목이 섞인 UI 상태이기 때문이다. 기준은 두 가지다.
  - 파일 unit이 선언한 키워드(`#pragma multi_compile`/`shader_feature`)
  - 패키지의 `#define`

  어디에도 없는 이름은 지금처럼 흰색으로 둔다. 그래야 오타와 오류가 가려지지 않는다.
- **C3 같은 경로**: 새 표시도 파일 뷰(§3.11)의 한 묶음에 들어간다. 색인 출처와 런타임 출처가 같은 결과를 내야 하고, `check:file-view`가 이를 검사한다(D15~D17).
- **C4 Monaco 기본 동작을 덮지 않는다**: 우클릭의 포커스·커서·선택은 Monaco가 처리한다. 우리 코드는 Monaco에 없는 동작만 붙인다(예: Ctrl+클릭 정의 이동).

#### 3.12.3 설계

- **꺼진 매크로(N2)**
  - **키워드 심볼**: 파일 unit의 `#pragma multi_compile`/`shader_feature` 키워드마다 매크로 심볼을 만든다.
    - ID: `fileId#keyword:NAME`
    - 선언 위치: pragma 안의 키워드 토큰
    - 토큰 종류: `macro`
  - **조건 사용의 해석 순서**:
    1. 정의가 있으면 지금처럼 그 매크로에 연결한다.
    2. 정의가 없으면 이름으로 unit의 키워드 심볼을 찾는다.
    3. 그래도 없으면 패키지 매크로 정의(색인 search 행의 macro)를 찾는다.
    4. 2나 3에서 찾으면 그 심볼에 연결하고 `disabled` modifier를 붙인다. 못 찾으면 토큰을 만들지 않는다.
  - **켜진 키워드**도 키워드 심볼에 연결한다(`disabled` 없음). 그러면 켜졌을 때와 꺼졌을 때 hover와 F12가 같은 곳을 가리킨다.
  - **hover**:
    - 키워드: "셰이더 키워드(`multi_compile`, Lit.shader:NN), 현재 프로파일에서 켜짐/꺼짐"
    - 패키지 매크로: 정의 위치와 "현재 프로파일에서 정의되지 않음"
  - **F12**: 키워드는 pragma 줄로 간다. 매크로는 `#define` 줄로 가고, 정의가 여러 개면 목록을 보여 준다.
  - **modifier**: 범례(`SEMANTIC_TOKEN_MODIFIERS`)에 `disabled`를 비트 5로 추가한다. `inactive`와 뜻이 다르므로 따로 둔다.
    - `inactive`: 이 코드 구간이 컴파일되지 않는다.
    - `disabled`: 이 매크로 이름이 현재 꺼져 있다.
  - **색인**: 생성기가 정의 없는 조건 행도 저장한다.
    - 역할: `condition`
    - ref: 키워드 심볼 또는 패키지 매크로 심볼
    - 켜짐/꺼짐: 프로파일 마스크로 구분

    키워드 심볼은 unit `symbols`에 넣는다. 심볼 페이지와 검색 노출에는 넣지 않는다.
- **버려진 매크로 인자(N1)**
  - **전처리기**: `substitute`는 매크로 본문이 어떤 파라미터 번호를 쓰는지 안다. 호출 이름 토큰이 그 파일의 원본에 있는 호출만 본다. 본문에 없는 파라미터에 해당하는 인자의 범위를 `droppedArgs`로 기록한다. 범위는 첫 토큰 시작부터 마지막 토큰 끝까지이며, 둘이 같은 파일에 있을 때만 기록한다. 비활성 `#if` 안의 호출과 다른 매크로 전개 결과 안의 호출은 제외한다.
  - **파일 뷰**: `FileView.inactiveSpans`(글자 범위, 정렬·중복 제거)를 추가한다. 색인 unit에도 기본 프로파일의 `inactiveSpans`를 저장한다.
  - **표시**:
    - 글자 범위에 비활성 구간과 같은 장식 클래스(`shader-ide-inactive-branch-range`)를 단다. 흐리기 토글을 따른다.
    - 범위 안 식별자에는 비활성 구간 토큰(§3.11.5)과 같은 순서로 `inactive` 토큰을 만든다. 먼저 다른 프로파일의 색인 행을 보고, 그다음 이름으로 찾는다(파일 안에서 해석된 이름, 그다음 패키지 전역).
    - 예: `output`은 지역 변수, `probeOcclusion`은 패키지 필드로 칠한다.
  - **hover**: 범위 안에서는 "현재 프로파일에서 `OUTPUT_SH4`가 이 인자를 쓰지 않는다"를 보여 준다(NC6에서 효력 있는 정의 위치, 빈 본문, 같은 파일의 다른 정의를 덧붙였다, §3.12.6). 정의 이동은 이름으로 찾은 결과가 있을 때만 된다.
- **우클릭(N3, N4)**: `monaco-editor-actions.ts`에서 오른쪽 버튼 mousedown 분기와 `onContextMenu` 처리기를 지운다. Ctrl/Cmd+클릭 정의 이동은 그대로 둔다.

#### 3.12.5 알려진 한계

- 매크로 본문 안에 쓰인 호출의 인자는 원본 위치가 호출 파일에 없으므로 따로 표시하지 않는다. 그 인자가 원본 호출의 인자에서 왔다면 원본 호출의 인자로 표시된다(§3.12.6 G1).
- 다른 매크로를 거쳐 버려진 인자의 hover는 원본에 쓰인 매크로(`UNITY_SETUP_INSTANCE_ID`)를 말한다. 실제로 인자를 버린 안쪽 매크로(`DEFAULT_UNITY_SETUP_INSTANCE_ID`)는 말하지 않는다.
- 조건 안의 산술식(`#if FOO > 1`)에 쓰인 정의 없는 이름도 N2와 같이 처리한다. 컴파일러 기본 정의(`SHADER_API_*`, `UNITY_VERSION` 등) 가운데 패키지에 `#define`이 없는 이름은 흰색으로 남는다. 필요하면 플랫폼 기본 정의 목록을 키워드 심볼처럼 추가한다.

#### 3.12.6 후속 결함 (2026-11-26 분석)

사용자 질문(2026-11-26): `Lighting.hlsl`은 `#if`와 `#else` 양쪽에 `OUTPUT_LIGHTMAP_UV`를 정의한다. 그런데 `LitForwardPass.hlsl` 200행에서는 "이 프로파일에서 컴파일되지 않는다"는 표시와 함께 인자가 비활성처럼 보인다.

- **판단: 표시는 맞다.** 현재 프로파일은 `LIGHTMAP_ON`이 꺼져 있다. 그래서 호출 시점에 효력이 있는 정의는 `#else` 쪽(18행)이고, 그 본문은 비어 있다. 세 인자 모두 컴파일되지 않는다.
- **문제는 hover다.** 어느 정의 때문인지 말하지 않아 오해를 부른다(F1).
- 같은 조사에서 찾은 결함
  - **G1** 다른 매크로를 거쳐 버려지는 인자를 놓친다.
    - `UNITY_SETUP_INSTANCE_ID(input)`의 본문은 `DEFAULT_UNITY_SETUP_INSTANCE_ID(input)`이다. 그 매크로가 비어 있으므로 `input`은 컴파일되지 않는다.
    - N1은 호출된 매크로의 본문만 봤으므로 이것을 놓쳤다. 예: `LitForwardPass` 164·166·233·234행
  - **G2** 평가하지 않은 조건의 이름에 토큰이 없다.
    - 앞 가지가 이미 선택된 `#elif`의 조건 이름은 전처리기가 읽지 않으므로 흰색이다.
    - `#elifdef`·`#elifndef`는 평가해도 이름을 기록하지 않았다.
- 문제가 없던 것
  - 오버로드 해석: `GetMainLight` 4종, `GetAdditionalLight`(int→uint), `LinearToSRGB`, `SafeNormalize` float/half, `GlobalIllumination` 5·6인자
  - 참조: 오버로드별로 따로 잡히고, 범위와 가림(shadowing)도 맞다
  - 중첩 매크로와 조건: `PASS(PASS(x))`, `CALL_TWICE`, `#if HIGH` → `LEVEL`, `#undef` 뒤 재정의
- **설계**
  - **G1(NC4)**: 전처리기가 출력 토큰마다 어느 원본 토큰에서 왔는지(`origin`)를 기록한다.
    - 매크로 본문 토큰은 매크로 이름 토큰에서 온 것으로 본다.
    - 원본에 쓰인 함수형 매크로 호출의 인자를 모두 후보로 둔다. 전개가 끝난 뒤, 토큰이 하나도 출력에 닿지 않은 후보가 버려진 인자다.
    - 닿은 것으로 보는 것: `#`·`##`로 쓰인 인자, 빈 결과로 펼쳐진 매크로의 이름(`APPLY(EMPTY, x)`의 `EMPTY`)
    - 버려진 인자 안에 있는 버려진 인자는 바깥 것에 합친다.
    - 글자 범위가 담는 것
      - 효력 있는 정의 `definition: {fileId, line}`
      - 그 본문이 비었는지 `emptyBody`
      - 같은 파일의 다른 `#define` 줄 `otherLines`
    - 색인 행: `[startLine, startCol, endLine, endCol, macro, defFileId, defLine, emptyBody, otherLines]`
  - **G2(NC5)**: 평가하지 않은 조건의 식별자도 매크로 사용으로 기록한다(`defined` 제외).
    - 대상은 부모가 활성인 체인에서, 이미 선택된 가지 바로 뒤의 `#elif`·`#elifdef`·`#elifndef` 줄이다. 그 줄은 비활성 구간 밖이다. 그다음 `#elif` 줄들은 비활성 구간 안이다.
    - 평가한 `#elifdef`·`#elifndef`의 이름도 기록한다.
    - 비활성 구간 안의 지시어는 지금처럼 다른 프로파일 행으로 칠한다(NC3).
  - **F1(NC6)**: 버려진 인자의 hover가 효력 있는 정의를 말한다.
    - 효력 있는 정의의 위치(파일:행)를 보여 준다.
    - 본문이 비었으면 그렇다고 말한다.
    - 같은 파일에 다른 정의가 있으면 그 줄을 말한다(이 호출에는 쓰이지 않는다).

### 3.13 분석 파싱 결함 (2026-11-26 추가)

> 발견 경위·원인·수정(3.13.1~3.13.3, PA0)은 기록 문서로 옮겼다(2026-12-02). 오류 현황(3.13.4)은 코드 주석이 가리키므로 여기 둔다.

#### 3.13.4 파싱 오류 현황 (PA1~PA6 해결, 2026-12-02 재측정)

package code는 Unity에서 컴파일된다. 따라서 남은 오류는 모두 분석 쪽 빈틈이다. PA1~PA5는 분석기 결함이라 고쳤고, PA6은 고칠 대상이 아닌 문맥 부족으로 확정했다(기록 문서 "우선 작업 PA"). 코드 주석이 ID로 이 표를 가리킨다.

| ID | 종류 | 상태 |
|---|---|---|
| PA1 | include 해석: 패키지 패스 unit이 Unity 내장 CGIncludes를 찾지 못함(`ShaderApiReflectionSupport.hlsl`, 289개 분석) | 해결. 내장 `.hlsl` 헤더를 펼친다 |
| PA2 | 파서: 네임스페이스로 한정된 타입의 지역 선언(`SphericalHarmonics::ScalarL2 output;`) | 해결. `N::T`는 마지막 이름으로 판단한다(`parser.ts` `startsType`, 바인더 `lookup`) |
| PA3 | 전처리기: `##` 피연산자인 매크로 인자(`GBufferOutput.hlsl:11` `SV_Target##idx`) | 해결. FXC처럼 `#`·`##` 피연산자 인자를 먼저 펼친다. 한계: `#pragma use_dxc` 패스도 FXC 방식(패키지에는 없다) |
| PA4 | 렉서: 파일 앞 BOM(`Vrs*.hlsl:1`) | 해결. U+FEFF를 토큰으로 만들지 않는다(`lexer.ts`) |
| PA5 | 패키지 `.shader`의 CGPROGRAM 패스(`FallbackShader.shader:18` 등) | 해결. 내장 `.cginc`를 펼치고 CGPROGRAM 앞에 Unity의 자동 include(`<unity>/CGProgramPrologue.hlsl`)를 둔다 |
| PA6 | 문맥 부족: include 없이 쓰는 단독 분석 파일 | 고치지 않는다(파서 결함이 아니다). 워크스페이스 진단도 숨기지 않는다 |

- **회귀 방지**: 패스 unit(`.shader` 패스, 키워드 프로파일 포함)에 파싱 오류가 있으면 `build:index`가 실패한다(종료 코드 1, `current.json`을 쓰지 않음). 단독 분석 파일은 경고만 낸다
- **2026-12-02 재측정**(`Packages/` 6000.6.11f1, `build:index --parse-errors`): 패스 unit 오류 0. 경고는 단독 분석 46개·41곳(PA6 확정 때 42개·37곳). 늘어난 4곳은 단독으로 분석되는 내장 `.cginc`(`TerrainEngine.cginc:38`, `SpeedTreeVertex.cginc:28`, `TerrainSplatmapCommon.cginc:23`의 `UNITY_VERTEX_INPUT_INSTANCE_ID`·`UNITY_FOG_COORDS`, `GraniteShaderLib3.cginc:2439`의 `gra_Float2`)이고, 모두 같은 문맥 부족이다. 남은 41곳의 분류:
  - `real`·`real3` 등(Common.hlsl 미포함): `CommonLighting.hlsl:21`, `AreaLighting.hlsl:14`, `CommonShadow.hlsl:8`, `NormalSurfaceGradient.hlsl:33`, `PerPixelDisplacement.hlsl:27`, `Refraction.hlsl:26`, `SixWayLighting.hlsl:11`, `Tessellation.hlsl:7`, `Packing.hlsl:28`, `SampleUVMappingInternal.hlsl:7`, `SampleUVMappingNormalInternal.hlsl:1`
  - `CBUFFER_START`·`TEXTURE2D`·`SAMPLER` 매크로(API 헤더 미포함): `*.cs.hlsl:9` 6곳, `STP.cs.hlsl:14`, `ShaderDebugPrint.hlsl:35`, `GlobalSamplers.hlsl:7`, `TerrainTextureNode.hlsl:3`
  - 다른 헤더의 타입·매크로(`UnifiedRT::`, `SurfaceData`, `BvhNode`, `TriangleData`, `GroupBallot`, `STP_STATIC` 등): `TraceRayPathTracing.hlsl:11`, `ComputeRaygenShader.hlsl:13`, `HardwareRaygenShader.hlsl:6`, `TerrainRayMarching.hlsl:84`, `LightSampling.hlsl:1023`, `PathTracing.hlsl:19`, `Estimation.hlsl:30`, `PunctualLightSampling.hlsl:11`, `bvh2il.hlsl:215`, `RayQuerySoftware.hlsl:261`, `ThreadingEmuImpl.hlsl:271`, `ThreadingSM6Impl.hlsl:154`, `Stp.hlsl:988`, `VFXLitPixelOutput.hlsl:42`
  - 내장 `.cginc`(UnityCG·UnityInstancing 미포함): 위 4곳
  - `IrradianceCompression.hlsl:21`: 상대 include `"Common.hlsl"`이 `SurfaceCache/Common.hlsl`로 해석된다(Unity도 같다)
  - `GraniteShaderLibBase.hlsl:452`·`GraniteShaderLib3.cginc:2439`: `gra_Float2`가 플랫폼 조건(`GRA_HLSL_5` 등) 안에서만 정의된다
- **다시 잴 때**: `node --import ./tools/_lib/ts-register.mjs tools/build-index.mjs --out <임시 폴더> --parse-errors`. 위 분류에 없는 곳이 나오면 분석기 결함인지 먼저 본다

---

## 4. 제거 대상

모두 지웠다. §4.1 명세·문서와 §4.2 학습 문서 사이트는 Phase 0, §4.3 v2 분석 코드는 Phase 5(V1~V4)에서 지웠다. 목록은 기록 문서 §4.

## 5. 단계별 작업 계획

모든 단계를 끝냈다. 단계별 범위·예상 기간·완료 조건은 기록 문서 §5, 체크리스트·커밋·측정값은 기록 문서 §9에 있다. 요약은 §9 "끝낸 단계"를 본다.

## 6. 검증 전략

### 6.1 골든 케이스 (Phase 3부터 CI에 포함)
`tools/checks/golden/*.json`에 "위치 → 기대 대상"을 정의한다. 최소 다음을 포함한다.

| 입력 위치 | 기대 결과 |
|---|---|
| `LitForwardPass.hlsl`의 `InitializeStandardLitSurfaceData(` 호출 | `LitInput.hlsl:248` 단일 |
| `LitInput.hlsl:250`의 `_BaseMap` | `SurfaceInput.hlsl:10`의 `TEXTURE2D(_BaseMap)` 호출 위치 |
| `TEXTURE2D_ARGS` 위 | 해당 `#define` |
| `inputData.positionWS` | `Input.hlsl`의 `InputData.positionWS` 필드 |
| `input.positionOS` (Attributes, `: POSITION` semantic 포함) | 해당 패스 파일의 Attributes 필드 |
| `GetMainLight(shadowCoord)` | `RealtimeLights.hlsl:121` (인자 1개 오버로드) 단일 |
| `DistanceAttenuation(...)` 호출 (17.6.0) | 기본 프로파일에서는 `RealtimeLights.hlsl:58`(인자 2개), `UNITY_PLATFORM_META_QUEST` 프로파일에서는 `:56`(인자 3개)으로 이동. 같은 함수의 시그니처가 variant마다 다른 사례 |
| `real3` 변수의 hover | 프로파일에 따라 `half3`(`Common.hlsl:158` `#define real half`) 또는 `float3`(`:178`)로 해소 |
| `_BaseMap.Sample(...)` hover | `float4 Texture2D<float4>::Sample(SamplerState, float2)` |
| `color.rgb` 타입 | `half3` / `float3` (원 타입 기준) |
| `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"` | `<URP>/ShaderLibrary/Core.hlsl` |
| 비활성 분기 안의 식별자 | 비활성 표시, 정의 이동은 해당 분기 프로파일에서만 |
| `Common.hlsl:140`의 `#if REAL_IS_HALF` (데스크톱 프로파일) | 비활성. `real` → `float`(`Common.hlsl:178`) |
| 같은 위치 (모바일 프로파일) | 활성. `real` → `half`(`Common.hlsl:158`) |
| `#if (SHADERPASS == SHADERPASS_MOTION_VECTORS ...)` | Pass의 `#define SHADERPASS` 값에 따라 정확히 판정 |
| `multi_compile _ A B` 그룹 | A와 B를 동시에 켤 수 없음. `_` 선택 시 둘 다 비활성 |
| 다른 variant에만 있는 정의로 이동 | "다른 variant에서 정의됨" 안내와 필요한 키워드 표시 |

### 6.2 정답 기준 대조와 커버리지
- `pnpm check:oracle`: 기준 셰이더 범위에서 분석 결과를 Unity 전처리 출력과 DXC AST에 대조한다. 정확/오답/모호/미해석 비율, 활성 줄 일치율, 타입 일치율과 상위 실패 목록을 출력한다(§2.3.2, §2.3.3). 완료 판정에 쓴다
- `pnpm check:coverage`: 정답 기준이 없는 나머지 패키지 파일 전체에서 resolved, ambiguous, unresolved 비율과 unresolved 상위 200개 목록을 출력한다. 진척 관찰용이며, 정확도 판정에는 쓰지 않는다

### 6.3 단위 테스트
analysis-core는 순수 TS이므로 Node 테스트 러너(`node --test`)로 렉서, 전처리기, 파서, 타입 체커 단위 테스트를 작성한다. 기존의 "TS를 컴파일해서 픽스처 실행" 방식은 폐기한다.

### 6.4 성능
`pnpm check:perf`가 §2.3.5의 상황별 시나리오를 헤드리스 Chrome에서 실행해 p50/p95를 기록한다. 시나리오 예: 패키지 `Lit.shader` 열기, 워크스페이스에 `Lit.shader` 사본을 만들어 첫 분석, 1,000자 편집 후 재분석, 키워드 토글, `LitForwardPass.hlsl`에서 F12 50회. 같은 실행에서 `check:oracle`도 함께 돌려, 성능 개선이 정확도를 떨어뜨리지 않았는지 확인한다.

### 6.5 E2E
브라우저 자동화 의존성(Playwright)은 들이지 않는다(§8 9). 주요 흐름(파일 열기 → 정의 이동 → 참조 찾기 → 키워드 토글 → 비활성 표시 변화, 워크스페이스 저장)은 `tools/_lib/headless-chrome.mjs` 기반 수동 도구(S7)나 브라우저 확인(§3.11.7 고정 기준선)으로 본다. `pnpm verify`에는 넣지 않는다.

---

## 7. 리스크와 대응

| 리스크 | 대응 |
|---|---|
| 매크로 전개 후 위치 매핑이 복잡하다 | origin 스택을 처음부터 토큰에 내장한다(D3). 전개 결과에서 원본 위치를 찾는 일반 함수를 Phase 1에 둔다 |
| 프로파일에 따라 분석 결과가 갈려 사용자가 헷갈린다 | 프로파일을 항상 UI에 노출한다. 비활성 분기도 hover로 "다른 프로파일에서 정의됨"을 안내한다 |
| 전체 패키지 분석 성능(생성 시간, 런타임 첫 분석) | include 단위 전처리 결과를 `(fileHash, 입력 define 집합)` 키로 캐시한다. 런타임은 패키지 파일을 생성 결과로 응답하고 열린 파일만 분석한다 |
| Cloudflare Pages 파일 수·크기 한도 | v5 청크 정책을 Phase 4에서 `check:cf-pages-limits`로 검증한다. `builds/` 누적을 금지한다(D11) |

---

## 8. 결정이 필요한 사항

1. ~~`/ide/files/**` 검색 엔진용 소스 페이지를 유지할지 여부~~ → §3.10에 따라 새 파일 경로로 옮긴다. 하위 호환은 깨도 되므로 검색 결과에 있는 예전 URL만 301 리다이렉트한다(2026-11-26)
2. ~~IDE 도움말 문서를 유지할지, 축소할지~~ → 유지한다. 문서는 en·ko·zh·ja 4개 언어로 쓰고, 그 밖의 언어(R9)는 UI만 번역하고 문서는 영어를 보인다(→ 2026-12-03 R9-4에서 나머지 6개 언어도 문서를 옮겨 10개 언어 모두 문서가 있다. 번역이 없는 문서는 여전히 영어로 보인다). 스크린샷은 언어마다 찍지 않고 영어판 한 벌을 모든 언어가 함께 쓴다(2026-12-02, 작업 S1)
3. ~~지원할 Unity/URP 버전 범위~~ → 최신 버전 하나만 둔다. 새 LTS가 나오면 `UNITY_PACKAGE_UPDATE.md` 절차로 갈아타고, 여러 버전을 함께 두지 않는다. 지금은 Unity 6000.6.11f1. 명세에 남은 옛 버전 표기(17.6.0, 6000.6.8f1 등)를 최신으로 고친다(2026-12-02, 작업 S2)
4. ~~`PackageLoader/` fallback을 계속 쓸지~~ → 쓰지 않는다. 색인은 `Packages/`만 읽는다(이미 그렇다). 문서에서 fallback을 지우고, `rendering-environment.ts`의 주석은 값의 출처 기록으로만 둔다. 1.9GB 폴더 삭제는 사람 작업(2026-12-02, 작업 S3)
5. ~~사용자가 만든 `.shader`의 기본 프로파일 규칙~~ → 그룹마다 첫 키워드(Unity 기본 변형, 패키지 색인 D4와 같은 규칙). 첫 키워드가 `_`면 꺼진 상태다. 지금 구현을 확인하고 다르면 맞춘다(2026-12-02, 작업 S4)
6. ~~검색 색인 언어~~ → 파일·심볼 페이지는 영어 하나로 색인한다. 언어별 페이지는 IDE 주요 화면과 도움말 문서만 두고 hreflang으로 잇는다. 화면 UI 언어는 사용자가 고른 언어를 따른다(2026-12-02, 작업 S5)
7. 라이선스: Unity 패키지 소스 전문을 공개 웹에 게시하는 것이 Unity Companion License 조건에 맞는지 확인한다(현재도 게시 중인 기존 리스크). 내장 CGIncludes(`<BUILTIN>`) 소스도 포함한다. — 확인함(사용자 2026-12-02: 게시가 허용된다, 오픈소스)
8. ~~사이트 이름과 도메인 브랜딩~~ → 정식 이름은 "Unity Shader Web IDE" 하나. `site-config.ts`의 책 시절 이름을 바꾸고, 사이트 설명·제목 접미사·구조화 데이터·OG 카드를 이 이름에 맞게 다시 쓴다. 미리보기(OG) 이미지도 새로 만들어도 된다. 저장소 이름·도메인은 그대로(2026-12-02, 작업 S6)
9. ~~브라우저 자동화 도구(Playwright) 도입~~ → 들이지 않는다. 필요한 동작 확인은 기존 `tools/_lib/headless-chrome.mjs`를 넓혀 수동 실행 도구로 만들고 `pnpm verify`에는 넣지 않는다. Firefox·Safari 확인이 필요해지면 다시 본다(2026-12-02, 작업 S7)
10. 완전한 ShaderLab 파서: 나중에 고려한다. Properties 블록 호버·자동완성, 머티리얼 속성과 HLSL 변수 연결, render state 검사 같은 기능을 넣기로 할 때 시작한다(2026-12-02)

---

## 9. 진행 현황

작업 브랜치: `ide-rebuild/unity-6.6-packages`. 항목을 끝낼 때마다 체크하고 커밋 해시를 적는다.

**Phase 마무리 점검(2026-11-25부터)**: 큰 Phase의 기능 항목이 끝나면 다음 Phase로 넘어가기 전에 점검 항목을 따로 진행하고 별도 커밋으로 체크한다. 점검 내용: 리팩터링과 구조 개선, 임시 연결 코드·죽은 코드 정리, 로직 일관성(같은 규칙을 두 곳에서 다르게 구현하지 않았는지), 프로토콜 규약(워커 메시지·색인 데이터 형식·URL 규칙), 이름·코드 컨벤션.

### 끝낸 단계

| 단계 | 결과 | 기록 |
|---|---|---|
| 준비 | 계획, 완료 조건, 패키지 동기화 스크립트, Unity 6000.6.8f1 / URP·Core 17.6.0 갱신 | 준비 |
| Phase 0 정리 | 옛 명세·학습 문서 사이트 삭제 | Phase 0 |
| Phase 0.5 정답 기준 | Unity 전처리 오라클과 기준선(`check:oracle`) — `440dcf95` | Phase 0.5 |
| Phase 1 렉서·전처리기 | 토큰 기반 전처리기, 매크로 전개, 원본 위치 — `dc83f102` 외 3개 | Phase 1 |
| Phase 2 파서·ShaderLab | 오류 허용 파서, 건너뛴 토큰 0.185% — `d0674b37` 외 2개. 완전한 ShaderLab 파서는 보류(§9 남은 작업) | Phase 2 |
| Phase 3 바인더·타입 체커 | 스코프 해석, 타입, builtins — `8a0801a2` 외 5개. 표본 수동 검토(사람)가 남음 | Phase 3 |
| Phase 4 서비스·생성기 v5 | 정의·참조·hover·시맨틱 토큰, Index v5 — `fa0261d4` 외 3개 | Phase 4 |
| Phase 5 워커·Monaco 전환 | 새 코어 워커, 시맨틱 토큰 재설계(ST0~ST7, §3.11), v2 삭제(V1~V4) | Phase 5 |
| Phase 6 프로파일·그래프·인덱스 | 색인 다중 프로파일, Graph·Index 재연결. 프로파일 패널 UI는 R6으로 옮김 | Phase 6 |
| 우선 작업 NC | 컴파일되지 않는 코드 표시, 우클릭 정리(NC0~NC6, §3.12) | 우선 작업 NC |
| 우선 작업 PA | 분석 파싱 결함(PA0~PA6, §3.13). 파싱 오류가 있는 분석 456 → 42개, 패스 unit 오류는 생성 실패로 처리 | 우선 작업 PA |
| Phase 7 검색 노출 | 파일·폴더·심볼·빌트인 페이지, sitemap 분할, 301, 배포 빌드에서 색인 생성 빼기. 사람 작업이 남음 | Phase 7 |
| 점검 A~C | 워크스페이스·Index·Graph가 새 분석 기반으로 동작(결과는 기록 문서 §9 점검 A). 브라우저 자동화는 §8 9에서 결정 | 점검 |
| 검증·빌드 속도 정리 | 전체 검증 약 17분 → 약 3분(`pnpm verify`) — `a3c0ebcb`, `34ec2f84`, `0c0a4164` | 검증·빌드 속도 정리 |
| `#define` 본문 속 매크로 이름 연결 | 전개되지 않는 본문의 매크로 이름 822곳 연결 — `e26a79e1` | 버그 |
| 계획 문서 정리 | 끝난 단계의 기록을 기록 문서로 옮김(1,802 → 998줄) — `6ff05a34` | — |
| R1 색인 캐시 | 색인 폴더 이름 = 내용 해시, 버전 정합성 — `0101bbd5`. 배포본 응답 헤더 확인이 남음(사람) | R1 |
| R2 진행 상태 표시 | 색인 로드·파일 열기·분석 대기 표시 — `98be1fce` | R2 |
| R3 패키지 순서 | URP → CORE → BUILTIN(`src/lib/package-order.mjs`) — `0e431cbe` | R3 |
| R4 좌측 파일 패널 | 필터·아웃라인·폭 조절 — `b6e9cc0a`, `cc17fbf3`, `a688e83b` | R4 |
| R7 Files 탭·Index | 상단 Files 탭(`/ide/files/`), Index 재디자인 | R7 |
| R5 설정 옵션 점검 | 확인표, 효과 없는 옵션 숨김(기록 문서 §9 R5) | R5 |
| R6 전처리 우측 패널 | 키워드·분석 문맥 패널(기록 문서 §9 R6) — 2단계 `276e382f` | R6 |
| R8 Documents 탭 | 재디자인, ko·en 문서 10편 재작성, `pnpm shots:help` | R8 |
| R10 의존성 업데이트 | Astro 7, Monaco 0.58(npm ESM), TS 6, lucide 1.x, 쓰지 않는 의존성 제거·검사, pnpm 11.7.0 고정. TS 7은 `@astrojs/check`가 지원하지 않아 보류 | R10 |
| R11 렌더링 환경 | Unity 주입 define 재검토, URP 에셋 방식 설정 모델, 프리셋 점검, `Packages/` 6000.6.11f1 | R11 |
| 워크스페이스 W1~W7 | 공유 링크가 덮어쓰지 않음, 남은 편집 반영, 저장 실패 알림, IndexedDB 저장소, 여러 탭 3방향 합치기 — `d82084e9` … `e73f9e8c` | R10 "작업 저장·워크스페이스 검토" |
| 폴더 이름 | `src/scripts/shader-ide` → `src/scripts/shader-ide` — `f48cc200` | R10 끝 |

"기록" 열은 기록 문서 §9의 절 이름이다. R1~R11·W1~W7은 기록 문서 "남은 작업 R1~R11과 워크스페이스 W1~W7" 아래에 있다.

### 남은 작업

순서대로 한다. 단계마다 커밋 하나, 큰 단계 뒤 마무리 점검은 따로 커밋한다(§9 머리말).

| 순서 | 작업 | 내용 |
|---|---|---|
| 1 | ~~계획 문서 압축~~ | 끝(2026-12-02, 1,431 → 816줄). 끝난 기록·계획 시점 진단·조사 메모를 기록 문서로 옮겼다 — `d6853676`, `f831d4c5`, `15d55f19`, `5a33d048`, `7328af5f`, `2acb358e`. §2.3(완료 조건·성능 예산)과 §3의 설계 규칙은 지금 코드가 따르므로 남겼다. 코드 주석이 가리키는 §3.12.6·§3.13.4도 남겼다 — `1bfd16f9` |
| 2 | ~~S2·S3·S4·S5~~ | 끝(2026-12-02) | §8 결정의 작은 반영(아래) |
| 3 | ~~V2 이름 정리와 Monaco 객체 타입~~ | 끝(2026-12-02, 아래) |
| 4 | ~~S6 브랜딩~~ | 끝(2026-12-02, 아래) |
| 5 | ~~S1 도움말 zh·ja~~ | 끝(2026-12-02, 아래) |
| 6 | ~~정리: 구조·정크 코드·검사·정크 파일·문서 싱크~~ | 끝(2026-12-02, 아래 "정리 단계") |
| 7 | ~~R9 지원 언어 10개와 i18n 검수~~ | 끝(2026-12-03, 아래) |
| 7a | 분석기 설정 UI 정리 | 사용자 요청(2026-12-02, 스크린샷): ① 우측 상단 "상세 설정" 버튼(`layout.highlightSettings.button`) 제거 ② "직접 매크로 연결"(`layout.highlightSettings.macros.title`) → "매크로 연결" ③ 탭 "프리셋"(머티리얼·셰이더 설정)과 "렌더링 환경"은 같은 위계라 한 탭으로 합치고 이름도 함께 보이게 ④ "개별 매크로"(사용자 지정)는 지금처럼 따로. 10개 언어 문구 함께. 위치: 버튼 `ui/layout-markup.ts` 200~212줄(`data-ide-highlight-settings-button`, 버튼을 누르는 코드와 `button.*` 키도 함께 지운다), 탭 491~520줄(`data-ide-highlight-settings-macro-tab-presets/-environment/-individual`), 패널 521~550줄(`…-macro-panel-presets`·`-environment`를 한 패널로). 탭 전환 코드는 이 data 속성으로 찾는다. R9 번역보다 먼저 해도 된다(작은 작업) |
| 7b | 프리셋을 재질·셰이더와 환경으로 나누기 | 사용자 요청(2026-12-03): 렌더링 환경이 생겼으니 "Lit + Forward+" 같은 섞인 프리셋 대신 셰이더 자체 설정과 환경 설정으로 나눈다 |
| 7c | 셰이더 프리셋 추가와 Shader Graph 매크로 | 사용자 요청(2026-12-03): Unlit 같은 빠진 셰이더 프리셋, Shader Graph 미리보기(`SHADERGRAPH_PREVIEW`) 같은 매크로를 켜고 끄는 항목 |
| 7d | 설정·분석기 탭 패널 겹침 정리 | 사용자 요청(2026-12-03): 상자 안의 상자를 걷어 낸다. 구분선과 소제목으로 나누고 상자는 한 겹까지 |
| 7k | 로딩 진행률 숫자 표시 | 완료(2026-12-03). 사용자 요청: 남은 양을 숫자와 %로. 아래 "7k~7n" |
| 7l | 시그니처 도움말 보강 | 사용자 요청(2026-12-03): 편집 중 매개변수 정보와 오버로드 보기. 아래 |
| 7m | 탐색기 드래그 앤 드롭과 워크스페이스 조작 UX | 사용자 요청(2026-12-03, VS Code 기준). 7i와 함께 한다. 아래 |
| 7n | 우클릭 메뉴 디자인 | 완료(2026-12-03). 사용자 요청. 7i의 "새 셰이더 ▸" 하위 메뉴가 이 작업의 하위 메뉴 지원을 쓴다. 아래 |
| 8 | 심볼 설명 목록과 본문 | 사용자 요청(2026-12-02), 범위 변경(2026-12-09): 목록 수집과 **설명 본문 작성을 이 작업에서 함께 한다**. ① 외부 자료(Unity 매뉴얼·스크립팅 레퍼런스, URP 문서, HLSL 문서)에서 주요 심볼의 이름과 근거 주소를 모으고, 심볼 페이지가 있는 이름만 남겨 대상을 고른다(약 200개, §3.10 4) ② 정의 코드와 근거 문서를 확인해 심볼마다 1~3문장 설명 초안을 쓴다. 원문 문장은 옮기지 않고 새로 쓴다. 초안과 목록은 `docs/reviews/`에 표로 둔다 ③ 초안을 정의 코드와 대조해 검수한다(Claude가 함, 2026-12-09 사용자 결정: "너가 직접 검수하고 올바른 내용이라고 판단되면 넣도록 하라") ④ 통과한 글만 `src/data/symbol-descriptions.json`에 넣고 빌드해 심볼 페이지 본문·meta를 확인한다(`symbol-pages.mjs`). 설명 언어는 영어(2026-12-09 사용자 결정). 진행: 목록 200개와 초안 200개를 `docs/reviews/symbol-descriptions-2026-12-09.md`에 둠(1차 48개 1d5253ab, 나머지 152개 c2109f00). 200개를 검수해 14개를 고쳐 넣고, 사용자 추가 요청("몇백개정도 더")으로 283개를 더해 모두 483개 — 이 커밋 |
| 9 | S7 동작 확인 도구 | |
| 보류 | 완전한 ShaderLab 파서 | §8 10 |

7a 분석기 설정 UI 정리(사용자 요청 2026-12-02):
- [x] 상세 설정 버튼과 팝오버 제거 — `a577b86a`. 버튼은 분석기·표시 설정을 팝오버로 한 번 더 여는 길이었다(같은 패널이 왼쪽 레일의 도구로도 열린다). 버튼을 지우면 팝오버를 열 길이 없어 함께 지웠다: 팝오버 머리·닫기·탭, 열림 상태(`highlightSettingsPopoverOpen`, `highlightSettingsActiveTab`), 위치 계산, 여닫기 호출 20여 곳, CSS 규칙 25개, 문구 키 11개(10개 언어). 패널은 도구가 닫혀 있을 때 숨은 보관 영역(`data-ide-tool-parking`)에 있다. 문서 이미지 확대 창의 닫기 버튼이 상세 설정 닫기 문구를 빌려 쓰던 것을 `docs.lightbox.close`로 바꿨다. 확인: `tsc`(`--noUnusedLocals` 포함), `check:runtime`, `build`, 브라우저(헤더에 버튼 없음, 분석기·표시 설정 도구가 열림, 콘솔 오류 없음)
- [x] "직접 매크로 연결" → "매크로 연결", 프리셋과 렌더링 환경 탭 합치기 — `1888bdf1`. 탭은 "프리셋 · 렌더링 환경"과 "개별 매크로" 둘이다(`HighlightSettingsMacroTabId = "presets" | "individual"`). 합친 패널은 프리셋 선택·JSON 내보내기/가져오기 다음에 "렌더링 환경" 소제목과 설정을 잇는다. 문구 키 `macros.tabs.environment`는 패널 소제목 `environment.title`로 옮겼고, 개별 매크로 패널 안에서 그룹 제목을 되풀이하던 줄은 뺐다. zh-cn의 "单个宏/单独宏" 표기를 "单独宏"으로 맞췄다. 확인: `tsc`, `check:i18n`, `check:runtime`, `build`, 브라우저(탭 둘 전환, 합친 패널 안에 환경 설정 9개 항목)

7b~7d 프리셋과 패널 정리(사용자 요청 2026-12-03):
- [x] 7b 프리셋을 재질·셰이더 프리셋과 환경 프리셋으로 나누기 — `ae7164e3`. 셰이더 프리셋(`HIGHLIGHT_MACRO_PRESETS`)은 재질·오브젝트 키워드(`macroNames`)와 대상 Pass만 가진다: 없음, Lit, ComplexLit, Terrain Lit, Lit + Lightmaps, Lit + DOTS Instancing, Lit + Motion Vectors, Lit + XR Single Pass(8개). 환경이 섞였던 8개(Forward+, Deferred, Deferred+, 데칼, 반사 프로브, APV L1/L2, Mobile)는 지웠다. 그중 렌더링 경로와 Mobile은 환경 프리셋(`RENDERING_QUALITY_PRESETS`: PC Forward+, PC Forward, PC Deferred, PC Deferred+, Mobile Forward, 끔)으로 옮겼고, 나머지는 환경 설정 하나로 만든다. 셰이더 프리셋을 골라도 환경은 그대로다(`presetSelection(environment, presetId)`), 프리셋 판별은 환경 키워드를 빼고 비교한다. 오라클 사례 생성기(`environment-cases.mjs`)는 사례마다 셰이더 프리셋과 환경 프리셋을 함께 적고, 다시 만든 결과가 예전과 바이트 단위로 같다(82건). 쓰지 않던 프리셋 설명 키 17개를 지우고 ko의 "None/Custom"을 "없음/사용자 지정"으로 옮겼다. 도움말(en·ko·ja·zh-cn) "재질 · 셰이더 프리셋" 절을 새 표로. 확인: `tsc`, `test:core`, `check:runtime`, `check:keywords`(프리셋 8), `check:environment-oracle`, `check:i18n`, `build`, 브라우저(셰이더 프리셋 8개 + 사용자 지정, 환경 프리셋 6개, 서로 바꿔도 다른 쪽이 그대로)
- [x] 7c 셰이더 프리셋 추가와 Shader Graph 매크로 — `8d78e731`. 셰이더 프리셋 6개 추가(14개): Unlit(Unlit Pass, GPU 인스턴싱), SimpleLit(노멀·스페큘러·이미션 맵), BakedLit(노멀 맵, 라이트맵), Particles Unlit(반투명, 소프트 파티클), Particles Lit(반투명, 노멀 맵, 소프트 파티클), SpeedTree8(가장 높은 바람 품질, EFFECT_BUMP, 색조 변화). 2D Sprite 셰이더는 URP Asset이 아니라 2D Renderer를 쓰므로 이번에 넣지 않았다. 개별 매크로에 "Shader Graph" 구역: `SHADERGRAPH_PREVIEW`, `SHADERGRAPH_PREVIEW_MAIN`(`SHADER_GRAPH_DEFINES`, `unity-pass-unit.ts`). 근거는 Shader Graph 17.6 소스: 모든 미리보기에 `Fields.IsPreview`가 `SHADERGRAPH_PREVIEW`를 정의하고(`Generator.cs` 440, `Fields.cs` 21), 메인 미리보기에만 `#define SHADERGRAPH_PREVIEW_MAIN`(`Generator.cs` 1124). 패키지 Pass에는 선언이 없으므로 Unity 설정 define처럼 켜면 이름으로 정의한다(`NAMED_DEFINE_SET`). `SHADERPASS`처럼 값이 있는 생성 define은 켜고 끄는 항목이 아니라서 넣지 않았다. 확인: `tsc`, `test:core`(87, Shader Graph define 테스트 추가), `check:keywords`(프리셋 14), `check:runtime`, `check:environment-oracle`, `check:i18n`, `build`, 브라우저(프리셋 목록 14 + 사용자 지정, Shader Graph 구역 두 항목, 토글 켜짐)
- [x] 7d 설정·분석기 탭 패널 겹침 정리 — `35018a27`. 분석기 탭은 상자가 네 겹이었다(매크로 연결 카드 → 구역 카드 → 목록 상자 → 행). 이제 구역은 위쪽 선 하나와 접기 머리, 목록은 행 사이 선뿐이고 행은 마우스를 올릴 때만 배경이 생긴다. 상자로 남긴 것은 결과를 보여 주는 두 곳(브리지 요약, 환경이 켜는 키워드)뿐이다. 표시 설정 탭은 모든 행이 카드였고 비활성 흐림 행은 카드 안의 카드였다. 카드를 걷어 내고 행을 평평하게 했으며, 구획은 Debug 소제목과 구분선이 나눈다. 같은 선택자를 두 번 정의하던 CSS(`macro-group`, `macro-group-title`, `macro-list`, `macro-row`)를 한 규칙으로 합치고, 쓰지 않게 된 `group-children`, `row--nested`, 도구 패널용 덧규칙을 지웠다. 확인: `tsc`, `check:runtime`, `check:cf-pages-limits`, `build`, 브라우저(계산된 스타일: 매크로 연결·구역·목록·행에 테두리·배경 없음, 표시 설정 행 테두리 없음, 콘솔은 site-counter 404만)
- [x] 7e 작은 UI 요청(2026-12-03) — `db750486`. ① 파일 페이지 하단 "Full source" 띠의 "Open in IDE"를 접힌 본문 안에서 "Show source" 오른쪽(요약 줄)으로 옮겨 소스를 숨겨도 보이게 했다(`IdeFileSourcePanel.astro`). ② "JSON 내보내기/가져오기"를 "매크로 설정 내보내기/가져오기"로 바꾸고(7개 언어, 도움말 ko·en·ja·zh-cn), 두 탭 모두의 설정을 담으므로 "매크로 연결" 머리 바로 아래, 탭 위로 옮겼다. 확인: `tsc`, `check:runtime`, `build`, 브라우저(소스 접힘 상태에서 버튼이 토글 오른쪽 8px, 버튼이 탭보다 위)

7f~7j 워크스페이스 탐색기·템플릿·통합 탐색기(사용자 요청 2026-12-03, 검토: `docs/reviews/workspace-explorer-2026-12-03.md`):
- [x] 7f 검토 문서 — `81fa7c56`. VS Code 탐색기·Unity Project 창·Rider를 기준으로 탐색기 머리, 우클릭 메뉴, 워크스페이스 선택, 템플릿 11종, Shaders·워크스페이스·Graph 통합 방향을 정리했다. 목표 모델은 한 탐색기에 `Assets`(편집 가능)와 `Packages`(읽기 전용)를 함께 두는 Unity Project 창 방식
- [x] 7g 우클릭 메뉴 그룹·구분선과 템플릿의 URP 17.6 부합 수정 — `db1a04b5`. 메뉴: 공용 `showContextMenu`에 `group`(바뀌면 구분선)을 더하고 워크스페이스 메뉴를 만들기 | 열기 | 잘라내기·복사·붙여넣기·복제 | 경로 | 이름 바꾸기·삭제 | 접기·펼치기 순으로. 템플릿(검토 §4.1): forward는 APV(`ProbeVolumeVariants.hlsl` + `SampleProbeVolumePixel`), `shadowMask`, 소프트 섀도 단계, SSAO, 라이트 레이어, Meta의 `EDITOR_VISUALIZATION`. fullscreen은 Core `Blit.hlsl`의 `Vert`. particles는 17.6 원본에 없는 `never_use_dxc` 제거. 확인: `check-workspace-file-templates`, `tsc`, `check:runtime`, 브라우저(Assets 우클릭: 새 파일·새 폴더 | 붙여넣기 | 상대 경로 복사 | 모두 접기·펼치기)
- [x] 7h 템플릿 종류 정리 1(검토 §4.2) — `a5319e55`. URP Unlit.shader 모양의 `shader-urp-unlit`(텍스처·색·알파 클립·포그를 템플릿 안에 직접 쓰고, DepthOnly·DepthNormalsOnly는 패키지 패스 재사용)을 더해 `.shader` 기본값과 새 파일 대화상자 기본 선택으로 삼았다. forward 템플릿은 `shader-urp-simplelit` "URP Simple Lit, Blinn-Phong"으로 이름을 밝혔다(id 교체, 별칭 없음). 목록 순서를 Unlit → Simple Lit → Fullscreen → UI → Particles → Shader Graph → HLSL → Compute → Unified RT → HLSLI → CGINC → TXT로. 라벨 7개 언어, 도움말 `workspaces.md` 표(en·ko·ja·zh-cn). 확인: `check-workspace-file-templates`, `tsc`, `check:runtime`, 브라우저(새 파일 대화상자 첫 항목·기본 선택이 Unlit, 만든 `NewUnlit.shader` 1~124줄 진단 0, 파일 우클릭 메뉴 그룹)
- [x] 7h-2 템플릿 종류 정리 2 — `ab201319`. particles를 패키지 사본(패스 본문이 전부 패키지 include)에서 파일 안에 직접 쓴 짧은 셰이더로 바꿨다: 정점 색, `_SrcBlend`/`_DstBlend` 프로퍼티, 포그, `DeclareDepthTexture.hlsl` 소프트 파티클(URP `Particles.hlsl` `SoftParticles()`와 같은 깊이 계산), 다음 단계 주석(플립북, `ParticleInstancingSetup`, Lit 파티클). 주석 안내: Simple Lit의 PBR 전환, Full Screen Pass Requirements, uGUI `_TextureSampleAdd`. hlsli 정규화를 +Z 치우침 없는 `rsqrt` 방식으로, cginc의 `h` 접미사 정리. 라벨 설명 7개 언어, 도움말 표 4개 언어. 확인: `check-workspace-file-templates`, `tsc`, `check:runtime`, 브라우저(Particles 117줄·Fullscreen 49줄·Simple Lit 259줄을 만들어 끝까지 진단 0)
- [x] 7h-3 탐색기 머리 정리 — `d805a35e`. 아이콘을 VS Code 순서로 새 파일·새 폴더·모두 접기·⋯(더 보기)로, ZIP 불러오기·내보내기는 ⋯ 메뉴로 옮겼다. 도구줄 "내보내기"(`Ctrl(Cmd)+Shift+S`)는 모든 페이지에서 지금 파일(Documents는 `.md`)을 내보내고 워크스페이스 ZIP과의 중복을 없앴다(`files.mode.workspace.export*` 키 삭제). 우클릭 메뉴 항목 오른쪽에 이미 동작하던 단축키를 표시한다(`ContextMenuAction.shortcut`, Mac은 ⌘). 도움말(editor-navigation·shortcuts·workspaces, 4개 언어)과 단축키 안내 문구 7개 언어. 확인: `tsc`, `check:runtime`, 브라우저(머리 아이콘 4개, ⋯ 메뉴 ZIP 두 항목, Assets 우클릭의 `Ctrl+V`·`Ctrl+Shift+C` 표시, 도구줄 내보내기 제목 "현재 파일 내보내기")
- [x] 7i 인라인 이름 입력(새 파일·이름 바꾸기), 우클릭 "새 셰이더 ▸" 하위 메뉴, `Assets` 루트 줄을 워크스페이스 전환기로. 나눔: ① 인라인 입력(새 폴더·이름 바꾸기) ② 새 파일 인라인 + "새 셰이더 ▸"(템플릿 대화상자 대체) ③ 루트 줄 전환기
  - [x] 먼저 고친 버그(W4) — `7a6e2b14`. 같은 사이트를 연 탭이 둘이고 보는 상태(고른 폴더·접힌 폴더·마지막 파일·연 워크스페이스)가 다르면, 한쪽이 저장한 뒤 서로 동기화하며 자기 보기 상태를 다시 저장하고 그 저장이 상대에게 알려져 끝없이 저장했다(초당 약 100번, 탐색기도 그만큼 다시 그림). 7i ①을 브라우저에서 확인하다 찾았다. 이제 동기화 직후에는 보기 상태만 다른 것을 저장된 것으로 친다(`treatViewAsSaved`). 보기 상태는 다음 실제 변경 때 함께 저장된다. 검사: `check-workspace-persistence`에 "보기가 다른 두 탭: 동기화만으로는 저장하지 않고 상대에게 알리지 않으며, 뒤에 바꾼 보기는 저장" (수정 전 코드에서 실패 확인)
  - [x] ① 인라인 입력(새 폴더·이름 바꾸기) — `9047a026`. 대화상자 대신 트리 안에서 이름을 친다(VS Code 방식). 새 폴더는 부모 줄 바로 아래(검색으로 부모가 가려졌으면 맨 위)에, 이름 바꾸기는 그 줄 자리에 입력란이 생긴다. `Enter` 확정, `Esc` 취소, 밖을 누르면 맞는 이름은 저장하고 틀리거나 빈 이름은 버린다. 이름 바꾸기는 확장자를 뺀 부분을 골라 둔다. 입력란 아래 안내: 빈 이름, 같은 폴더에 같은 이름, 저장될 이름이 다를 때 "{이름}(으)로 저장됩니다"(영문자·숫자·`. _ -`만 남는 규칙, `resolveVirtualEntryName`). 안내는 첫 입력 뒤에만 보인다. 키보드로 끝내면 초점이 새(또는 원래) 줄로 간다. 상태는 `state.workspaceInlineEdit`이고 트리 그리기가 입력란을 그린다(동기화로 다시 그려도 이어짐). 폴더 이름 대화상자 코드는 지웠다.
    - 함께 고친 것 둘: (가) 탐색기에서 `F2`가 이름 바꾸기에 닿지 않았다. 에디터의 창 전역 단축키(캡처 단계)가 IDE 어디서나 `F2`/`F12`를 "정의로 이동"으로 가로챘다. 이제 에디터에 초점이 있을 때만. (나) 줄을 누르면 목록을 다시 그리며 초점이 `body`로 빠져 키가 트리에 닿지 않았다. 다시 그릴 때 초점이 있던 줄(`data-entry-key`)에 초점을 돌려준다.
    - 확인(브라우저, 두 탭): 우클릭·헤더 버튼으로 새 폴더, 클릭 → `F2` → 이름 일부 선택, 같은 이름 오류, `Esc` 뒤 초점, `Enter` 뒤 새 줄 초점, 밖을 눌러 저장, 다른 탭 동기화, 저장 뒤 다시 그리기 없음.
  - [x] ② 새 파일 인라인 + "템플릿으로 새로 만들기 ▸" — `3f2a3644`. "새 파일..."(우클릭, 헤더 버튼)은 빈 입력란에서 시작하고, 내용은 확장자의 기본 템플릿(.shader → URP Unlit, .hlsl → URP 도우미 include, …, .txt → 빈 파일). 하위 메뉴는 템플릿 11개를 확장자별 묶음으로 보이고(빈 .txt는 뺌, 항목 툴팁에 설명), 고르면 그 템플릿의 파일 이름(`NewUnlit.shader`)으로 시작해 확장자 앞부분을 골라 둔다. 고른 템플릿은 확장자를 유지할 때만 쓰고, 다른 확장자로 바꿔 치면 그 확장자의 기본 템플릿(검사 추가). 확장자가 없거나 지원하지 않으면 `.hlsl`이 붙는다는 안내를 따로 둔다(문자 규칙 안내와 구분). 템플릿 대화상자(`promptWorkspaceFileNameWithTemplate`)와 그 문구 9개는 지웠다. 공유 메뉴에 항목 툴팁(`title`) 추가.
    - 확인(브라우저): 하위 메뉴 묶음, Unlit 선택 → `NewUnlit` 골라 둠 → "Water" → `Assets/Water.shader`가 Unlit 내용으로 열리고 초점은 새 줄, 헤더 버튼 → "Notes" → 확장자 안내, `Esc` 취소 뒤 폴더 줄 초점.
  - [x] ③ 루트 줄 워크스페이스 전환기 — `b0799699`. 파일 패널 머리의 워크스페이스 `<select>`와 그 옆 `⋮` 메뉴를 지우고, `Assets` 줄 오른쪽에 지금 워크스페이스 이름 버튼(▾)을 둔다(예전 "workspace" 꼬리표 자리). 누르면 메뉴: 워크스페이스 목록(지금 것에 체크, 고르면 전환) | 만들기·이름 바꾸기 | 삭제(하나뿐이면 비활성). 이름은 트리 그리기가 함께 그리므로 따로 있던 `renderWorkspaceSwitcher`와 호출 14곳을 지웠다(이름이 바뀌는 이름 바꾸기·삭제 뒤에는 트리를 다시 그린다). 대화상자나 다시 그리기로 초점이 `body`로 빠지면 버튼으로 돌려준다. 쓰지 않게 된 문구 2개(`layout.workspaceSwitcher.menu.title`, `…delete.disabled.title`)와 레이아웃 요소 4개, CSS를 지웠다. 만들기·이름 바꾸기 대화상자는 그대로 둔다(인라인 이름 바꾸기·검색·파일 수는 7m ⑧).
    - 도움말 "워크스페이스"(10개 언어): 시작하기 2번(트리에서 이름 입력), 워크스페이스 여러 개(루트 줄 버튼), 확장자 규칙과 새 파일·템플릿으로 새로 만들기, `F2` 제자리 이름 바꾸기, 우클릭 메뉴 항목을 지금 UI에 맞췄다(ja·zh-cn은 영어로 적혀 있던 메뉴 이름을 화면 문구로).
    - 확인(브라우저): 버튼 → 메뉴(체크, 하나뿐이면 삭제 비활성) → 만들기("Workspace 2"로 전환) → 메뉴에 둘 → 삭제 확인 → "Workspace 1"로 돌아옴, 키보드로 버튼 `Enter` → 첫 항목 초점 → `Esc` → 버튼 초점, 이름 바꾸기 뒤 새 이름과 버튼 초점.
- [x] 7o Graph 페이지 UI/UX(사용자 요청 2026-12-08, 7j 전에). 살펴본 것(1280×800, 루트 `DBufferClear.shader`, 깊이 7, 노드 44): 처음 맞춤 배율이 0.36이라 노드 글자를 읽을 수 없다. 확대·축소는 휠뿐이고(빈 곳 더블클릭 = 맞춤은 숨은 기능) 배율 표시가 없다. 그래프 컨트롤 패널이 `Esc`로 닫히지 않고 자기 여닫기 버튼을 덮으며, 그 버튼에 접근 가능한 이름이 없다. 패널은 탐색 설정과 물리 시뮬레이션 손잡이(중심·반발·링크·방사·링크 거리·FPS)를 같은 무게로 늘어놓고, 상태 줄은 "다운스트림 · BFS · 깊이 7 · 노드 44/1000 · 엣지 59 · 시뮬 6%"처럼 내부 용어다. 노드 클릭은 이웃 강조 고정이고 더블클릭은 아무 일도 없다(루트 바꾸기는 노드의 작은 버튼뿐). 도구줄에는 그래프에서 뜻이 없는 보기/편집 선택과 꺼진 내보내기가 있다. 나눔:
  - ① 패널 `Esc` 닫기(검색·그래프 컨트롤), 여닫기 버튼 이름
  - ② 확대·축소 단추(−, 배율 %, +, 맞춤, 루트로), 휠은 deltaY에 비례(트랙패드 과속 방지)
  - ③ 처음 보기와 루트 바꾼 뒤: 전체 맞춤이 읽을 수 없는 배율이면 루트를 가운데 두고 읽히는 배율로
  - ④ 축소했을 때 노드는 파일 이름만 크게(종류·경로 줄 숨김)
  - ⑤ 노드 더블클릭 = 루트로 삼기
  - ⑥ 그래프 컨트롤 정리: 탐색(방향·참조선·깊이) 위, 레이아웃 조정·FPS는 접힌 "고급"; 상태는 사람 말로 캔버스 아래 요약 띠에
  - ⑦ 그래프 페이지 도구줄에서 보기/편집 선택과 내보내기 숨김
  - ⑧ 범례(루트, 순환 참조선, 7j 뒤 워크스페이스 노드)와 도움말 graph(10개 언어)
  - [x] ①②③ 패널 닫기·확대 단추·처음 보기 — f407af2f. `Esc`가 열린 패널(그래프 컨트롤, 다음으로 검색)을 닫고 그 여닫기 버튼에 초점을 돌려준다. 그래프 컨트롤 버튼 글자는 "그래프 컨트롤" 하나(켜짐은 `aria-expanded`와 강조색이 말함 — `controls.settings.off/on` 10개 언어에서 삭제). 패널은 버튼 아래에 머물고 남은 높이만큼만 커져 안에서 스크롤한다(전에는 위로 밀려 버튼을 덮었음, 세로 이동 `--rg-settings-panel-shift-y` 삭제). 캔버스 오른쪽 아래 확대 묶음: −, 배율 %(누르면 100%), +, 전체 맞춤, 루트를 가운데로(`zoom.*` 10개 언어), 끝 배율에서 −/+ 꺼짐. 단추·휠·맞춤이 `render.ts`의 `zoomViewportBy`/`resetViewportZoom`/`centerViewportOnRoot`를 같이 쓰고, `MIN_VIEW_SCALE`/`MAX_VIEW_SCALE`는 runtime-types 하나만. 휠은 `exp(-deltaY·0.0015)`(줄 단위는 16px로, 한 번에 0.5~2배)라 트랙패드의 작은 delta도 고르게. 묶음 위에서 누르기·더블클릭은 팬·맞춤이 아님. 새 그래프(처음, 루트 바꾼 뒤, 방향 바꾼 뒤)는 전체 맞춤이 `READABLE_VIEW_SCALE` 0.7보다 작으면 루트를 가운데 두고 0.7로. 확인(브라우저, 1280×800, `DBufferClear.shader`): 처음 70%에 루트 가운데, + → 88%, 맞춤 → 34%, 휠 −100 → 40%, −4 스무 번 → 45%, 루트 단추 → 70%; 패널이 버튼 아래에 열리고 `Esc` → 닫힘·초점 버튼; 검색 열고 `Esc` → 닫힘.
  - [x] ④⑤ 멀리서 이름만·두 번 눌러 루트 — cdde39ca. 배율이 `FAR_VIEW_SCALE` 0.55 밑이면 루트 요소에 `is-zoomed-out`: 카드에는 가운데 큰(24px) 이름 하나만(확장자 없이, 16자 넘으면 가운데 `…` — 카드 색이 종류를 말함), 종류·경로·점수·작은 단추들은 숨김. 노드를 빠르게 두 번 누르면(400ms, `NODE_DOUBLE_PRESS_MS`) 그 노드가 루트. 노드 누르기는 캔버스가 포인터를 잡아서(`setPointerCapture`) 브라우저가 노드에 click/dblclick을 보내지 않는다 — 드래그 문턱 아래의 놓기(`stopNodeDrag`)가 곧 클릭이라 거기서 앞의 누름(`lastNodePress`)과 비교한다(터치 두 번 탭도 같음). 노드 툴팁에 "더블클릭: 루트로 삼기", 노드 `aria-label`도 번역(`node.aria`·`node.doubleClickHint` 10개 언어, 전에는 영어 고정 "focus node, relevance"). 고친 것: 새 그래프의 첫 보기가 노드의 지금 위치(이전 그래프에서 옮겨 오는 애니메이션의 출발점)를 겨냥해 새 루트가 옆으로 치우쳤다 → 맞춤·루트 가운데가 레이아웃 목표 위치(`"layout"`)를 겨냥. 정리 거리(7o 정리에서): 노드의 `click` 처리기는 같은 이유로 마우스에서 불리지 않는다. 확인(브라우저): 맞춤 34%에서 이름만(DBufferClear, Core, Blit, SpaceTransforms…), `Color.hlsl` 두 번 누름 → 루트·URL `?file=`·70%, `ACES.hlsl` 두 번 누름 → 가운데에서 (9, −20)px.
  - [x] ⑥⑦⑧ 컨트롤 정리·도구줄·범례·도움말 — 74e0e852. 그래프 컨트롤: 위에 탐색(방향, 모든 include 선, 깊이 — 깊이는 레이아웃 칸에서 옮김), 그 아래 "읽는 법"(범례: 루트·.shader·.hlsl·.compute 카드 색, include 선, 트리에서 빠진 include 선 — 캔버스와 같은 색), 레이아웃 조정 5개와 FPS는 접힌 `<details>` "고급: 배치와 움직임". 말 바꿈: 다운스트림/업스트림 → "include하는 파일"/"include하는 곳", "참조선: 켬/끔" → 고정 이름 "모든 include 선"(켜짐은 `aria-pressed`, 툴팁이 무엇인지 — 코어의 `isCycle`은 순환이 아니라 대표 트리에 들지 않은 간선). 키 정리(10개 언어): `controls.reference.on/off` → `controls.reference`·`.title`, `status.direction.*` 삭제(방향 이름은 `controls.direction.*` 하나), `controls.section.advanced`, `legend.*` 4개. 상태는 패널 안 회색 줄에서 캔버스 왼쪽 아래 띠로: "Lit.shader · include하는 파일 · 깊이 1 · 파일 16개"(전에는 "다운스트림 · BFS · 깊이 7 · 노드 44/1000 · 엣지 59 · 시뮬 6%"); 시뮬 열기를 빼서 매 프레임 갱신(`refreshGraphGeometry`의 `syncStatusText`)도 뺌. 잘림은 " · 처음 1000개만 표시". ⑦ 그래프 페이지 도구줄에서 보기/편집 선택·내보내기·임베드를 숨김(`hidden`, 툴바 왼쪽의 `[hidden]`은 `display: none`) — 전에는 꺼진 채 "Shaders 페이지는 읽기 전용" 같은 엉뚱한 툴팁. 쓰지 않게 된 `files.mode.graph.exportDisabledTitle` 10개 언어 삭제. ⑧ 도움말 graph 10개 언어 다시 씀(루트 고르기에 더블클릭, "화면 옮기기" 절 새로: 확대 단추·처음 보기·멀리서 이름만·상태 띠, 노드 한 번 누르기 = 강조 고정, 컨트롤의 새 이름·읽는 법·고급, `Esc`), 그림 `graph.webp`는 `pnpm shots:help -- --only graph`로 다시 찍음(찍기 순서에 맞춤 단추 누르기를 더해 루트가 패널 밑에 숨지 않게). 확인(브라우저): 패널 위 탐색·읽는 법, 고급 접힘(펼치면 슬라이더 6개, 셰브런), 방향 바꾸면 띠 "ACES.hlsl · include하는 곳 · …", 도구줄은 뒤로·앞으로·공유만.
  - [x] 7o 정리 — 8f086e6e. 노드의 `click` 처리기를 지웠다: 캔버스가 포인터를 잡아 pointerup이 캔버스(`section`)로 가고 노드에는 click이 오지 않는다(브라우저에서 document 캡처로 pointerdown·pointerup만 잡힘을 확인). 그 처리기만 읽던 `lastDraggedNode`와 `NODE_DRAG_CLICK_SUPPRESS_MS`도 삭제 — 노드 누르기는 `stopNodeDrag` 한 곳. 쓰는 곳이 없던 `node.remove.current`("현재 루트는 제거할 수 없습니다")를 루트의 휴지통 버튼에 붙였다(`aria-disabled`, 흐리게, 커서 기본 — 전에는 일반 "제거" 이름에 눌러도 조용히 무시). 그 밖에 그래프 모듈은 `--noUnusedLocals`로 깨끗, GRAPH_TEXT 키는 모두 쓰임. 확인(브라우저): 한 번 누름 → 강조 고정·루트 그대로, 두 번 누름 → 루트, 루트 휴지통의 이름·`aria-disabled`.
- [x] 7j (R9 이후) 트리 모델 통합(`Assets` + `Packages`)과 Graph 워크스페이스 overlay(워크스페이스 include 간선을 `ReferenceGraphManifest`로 합치기, "그래프에서 보기"·"탐색기에서 보기"). 사용자 요청(2026-12-08): 하는 김에 Graph 페이지 UI/UX 개선도 함께 → 7o로 따로 적고 먼저 한다. 나눔: ① 워크스페이스 overlay(워크스페이스 파일 노드와 그 include 간선 — 분석 워커가 해석한 include를 manifest 모양으로 — , 다른 색, 누르면 워크스페이스 페이지의 그 파일) ② "그래프에서 보기"(워크스페이스·Shaders 트리 우클릭) / "탐색기에서 보기"(그래프 노드) ③ 트리 모델 통합(`Assets` + `Packages`) — ①② 뒤 범위를 다시 정한다.
  - [x] ① 워크스페이스 overlay — c5710133. 편집기에는 이미 워크스페이스 include 간선(`state.virtualIncludeEdgesBySource`)이 있었지만 해석이 분석 워커와 달랐다: 경로가 맞지 않으면 패키지 include 리터럴과 파일 이름 끝을 맞춰 보고 점수로 고르는 추측(`collectIncludeTargetCandidates`·`rankIncludeTargetCandidate`, 예: `#include "Lighting.hlsl"` → URP의 Lighting.hlsl). 새 `state/workspace-include-edges.ts`: `createWorkspaceIncludeResolver`는 코어 `createIncludeResolver`에 워커와 같은 `exists`(`virtual:` id는 워크스페이스 파일, 나머지는 패키지 파일)를 붙이고, `collectWorkspaceIncludeEdges`는 인덱스 빌드와 같은 include 줄 정규식으로 간선을 만든다(.shader는 `embedded-hlsl`). 편집기의 간선 계산이 이것을 쓰도록 바꾸고 추측 해석기를 지웠다 — 그래프·편집기·진단이 같은 include를 본다. 그래프: 마운트할 때 manifest에 워크스페이스 파일(`workspace: true`, `displayPath` = `Assets/...`)과 그 간선을 더한다(그래프 페이지는 페이지 로드마다 한 번 읽음). 워크스페이스 노드는 `is-workspace` — 초록 점선 테두리(종류 색 채움은 그대로, 루트·강조 테두리가 이김), 경로 줄은 `virtual:` 없는 `Assets`, 화살표 버튼은 `/ide/workspaces/?file=…`("Workspaces에서 열기"). 범례에 "워크스페이스 파일". 키 `legend.workspace`·`node.openWorkspace`(10개 언어), 도움말 graph 노드 절에 한 줄(10개 언어). 테스트 2개(패키지·상대 include, 이름만 같은 파일은 잇지 않음, 주석 줄, 자기 include). 확인(브라우저): `?file=virtual:Assets/NewUnlit.shader` → 루트가 워크스페이스 노드(점선), 아래로 패키지 파일 43개; `Core.hlsl` include하는 곳 177개 중에 NewUnlit; 검색 "NewUnlit" → 결과; 화살표 → Workspaces 페이지에 NewUnlit. 남은 것: 분석 컨텍스트 브리지(`analysis-context-bridge-candidates.ts`)에 같은 추측 해석기의 사본이 있다(`resolveIncludeTargetForLiteral`, `includeLiteralToTargets`) — 7j 정리에서.
  - [x] ② 그래프에서 보기 — 5232a86f. Shaders 트리·탭의 우클릭(`context.viewer.show-in-graph`)과 워크스페이스 트리의 파일 우클릭(`context.workspace.show-in-graph`, "열기" 다음): 그 파일을 루트로 한 Graph(`buildWorkbenchNavigationUrl("graph", {fileId})`로 페이지 로드 — 기능 내비와 같아 그래프가 지금의 워크스페이스를 읽고, 떠날 때 편집이 커밋됨). Graph 페이지 안에서는 페이지 로드 없이 루트만 바꿈. "탐색기에서 보기"는 ①의 노드 화살표(Shaders/Workspaces에서 열고 트리가 그 줄로 스크롤)로 갈음. 고친 것: 워크스페이스 우클릭 "열기"(`open-file`)는 처리기가 없어 아무 일도 없었다 → 컨트롤러에서 연다. 코어: `#include "Assets/..."`(Unity의 프로젝트 기준 경로, 도움말 workspaces가 된다고 적은 형식)를 분석 워커가 해석하지 못했다 — 예전 편집기 추측 해석기만 잡았고 ①에서 그것을 지우며 그래프에서도 빠졌다. `createIncludeResolver`가 `Assets/`로 시작하는 리터럴을 `virtual:Assets/...`(있으면)로 — 진단·정의 이동·그래프가 함께 고쳐짐. 테스트: 분석기 1개(정의가 그 파일로, 없는 파일은 미해석), 간선 1줄. 도움말 files-and-search·workspaces 메뉴 목록(10개 언어). 확인(브라우저): 워크스페이스 "열기" → 탭 열림(전에는 그대로), "그래프에서 보기" → `NewUnlit.shader` 루트, Graph 페이지 트리 우클릭 → 같은 문서에서 루트만 `DBufferClear.shader`, Shaders 탭 우클릭 → Graph 루트 `Lighting.hlsl`.
  - [x] 7j 정리 — c3ac5fd2. 분석 컨텍스트 브리지(`analysis-context-bridge-candidates.ts`, .hlsl을 호스트 셰이더의 pass 문맥으로 읽을 때 include 사슬을 따라감)의 추측 해석기 사본(`resolveIncludeTargetForLiteral`·`collectIncludeTargetCandidates`·`rankIncludeTargetCandidate`)을 지우고 같은 해석기로. `bootstrap/runtime-include-resolver.ts`의 `createRuntimeIncludeResolver(state)` 하나를 편집기 간선과 브리지가 함께 쓰고, include 줄 정규식도 `INCLUDE_LINE_RE` 하나(인덱스 빌드와 같은 모양). 추측에만 쓰이던 `includeLiteralToTargets`와 `runtime-state-include-literals.ts` 삭제. 이제 IDE 안의 include 해석은 코어 `createIncludeResolver` 한 곳(빌드 인덱스·분석 워커·편집기 간선·그래프 overlay·컨텍스트 브리지). 확인(브라우저): `Lighting.hlsl` 분석기 — 기본 호스트 Lit.shader의 HLSLPROGRAM 4개가 Pass 선택지에 그대로. 
  - [x] ③ 트리 모델 통합 — 범위 다시 정함(2026-12-09). 원래 뜻(7f 검토 §5-1): 한 탐색기에 `Assets`(편집)와 `Packages`(읽기 전용) 두 루트, Shaders·Workspaces 페이지가 같은 트리 컴포넌트. ①② 뒤 남은 빈틈: (가) Graph 페이지 파일 패널은 패키지 트리만 보여 워크스페이스 파일을 루트로 고르려면 검색이나 Workspaces의 "그래프에서 보기"를 거친다 — 그래프에 이미 워크스페이스 노드가 있으니 패널에도 `Assets`가 있어야 맞다. (나) Shaders ↔ Workspaces 이동은 ①②(노드 화살표, 그래프에서 보기, 워크스페이스로 로컬화)로 한 번 누르기가 되었다. 두 페이지는 읽기 전용/편집이라는 역할이 달라 트리를 합치는 이득이 작고, 두 트리 컴포넌트(패키지 트리·워크스페이스 트리)를 하나로 바꾸는 비용은 크다. 제안: ③을 (가)로 줄이고(Graph 파일 패널에 `Assets` 루트, 누르면 루트로), 두 페이지 트리 통합은 하지 않는다 — 사용자 결정(2026-12-09): "Graph 패널만 하기" — (가)만 하고 두 페이지 트리는 합치지 않는다. 구현: Graph 페이지 파일 패널이 워크스페이스 파일(`virtual:Assets/...`)을 패키지 앞에 넣어 `Assets` 루트로 보여 준다(Unity Project 창처럼 맨 위). 루트 이름은 `virtual:` 접두를 떼서 만들고, 패키지 필터는 이들을 빼며, 워크스페이스 파일이 있으면 부제가 "워크스페이스와 Unity 패키지 소스"(`files.mode.graph.subtitle`, 10개 언어). 도움말 graph "루트 고르기"에 한 줄(10개 언어). 확인(브라우저): Graph 패널 Assets → 테스트 파일 → URP… 순서, 누르면 그 파일이 그래프 루트(`is-workspace` 노드). — 이 커밋.

7k~7n 진행률·시그니처 도움말·탐색기 조작·우클릭 메뉴(사용자 요청 2026-12-03). 순서: R9(de, 도움말 6개 언어, 언어별 확인과 정리) → 7k → 7i·7m·7n(탐색기 묶음) → 7l → 7j.

- [x] 7k 로딩 진행률 숫자 표시. 배포 사이트에서는 인덱스를 Cloudflare에서 인터넷으로 받으므로 localhost보다 훨씬 오래 걸린다. 확인은 브라우저 네트워크 제한(느린 4G 등)으로 한다.
  - 지금: 툴바 activity는 끝을 모르는 바와 최신 작업 이름 하나(`viewer/activity.ts`). "심볼 불러오는 중"은 따로 뜬다. 키워드 재분석 카드의 "분석 단계: {count}"는 카운터(`highlightAnalysisPreloadStepCount`)를 올리는 코드가 없어 늘 0이다(버그).
  - 측정: 파일을 열면 워커가 include 소스를 찾을 때마다 하나씩 받는다(`Lit.shader`는 include 그래프상 최대 125개, 기본 키워드에서 약 60개). 찾아야 다음을 요청하는 직렬 체인이라 가장 긴 대기다. 첫 진입은 `search.json`(원본 1MB, gzip 160KB)과 `manifest.json`(330KB).
  - 원칙: 전체 양을 알 때만 %와 끝이 정해진 바, 모르면 개수만. 남은 시간(ETA)은 넣지 않는다. 200ms 지연 유지, 갱신은 초당 10번 이하, 숫자는 늘기만 하고 끝나면 100%. `role="progressbar"`와 `aria-valuenow`/`aria-valuemax`, 낭독은 작업이 바뀔 때만.
  - ① `trackActivity`에 `total`·`advance`를 더하고, 툴바에 `[바] Lit.shader 분석 중 · include 23/125 · 18%`. 작업이 여럿이면 "+2" 배지와 마우스 올림 목록.
  - ② 워커가 `{type:"progress", id, done, total}`을 보낸다. `total`은 manifest `includeGraph`로 구한 상한이라 일찍 끝나며 100%로 뛸 수 있다. 단계는 "include 불러오기 n/N" → "분석 중".
  - ③ 첫 진입: 빌드 때 `current.json`에 원본 바이트 크기를 적고(압축 전송이라 `Content-Length`가 없다) `response.body` 리더로 센다. "심볼 불러오는 중" 표시는 activity로 합친다.
  - ④ 재분석 카드: 늘 0인 "분석 단계"를 지우고 ②의 진행을 카드 안 바와 "파일 n/N"으로.
  - ⑤ ZIP 가져오기·내보내기: 파일 수 n/N.
  - 넣지 않음: 문서(작다), 그래프(이미 시뮬레이션 %), 200ms 안에 끝나는 작업(ZIP, ⑤에서 잼).
  - 진행
    - [x] ① activity에 양 — `f820b7bf`. `trackProgress(label, unit, run)`: `run`이 받은 `report(done, total?)`로 양을 알린다(`unit`은 개수 `count` 또는 바이트 `bytes`). 양은 늘기만 하고 전체를 넘지 않는다. 툴바: 이름(라이브 영역이라 작업이 바뀔 때만 다시 쓴다), 양(`23/125 · 18%`, `1.2/3.4 MB · 35%`, 전체를 모르면 `23`. `aria-hidden`, 고정폭 숫자), 다른 작업 수 `+N`(이름은 `title`), 아래 가장자리 바는 전체를 알면 비율만큼 채우고(`role="progressbar"`, `aria-valuenow`/`aria-valuemax`) 모르면 지금처럼 미끄러진다. 양 갱신은 100ms에 한 번까지. 검사 `tools/checks/check-activity-progress.mjs`(`check:runtime` 묶음): 서식, 200ms 지연, 단조·상한, 바 값, `+N`, 양만 바뀔 때 이름을 다시 쓰지 않음
    - [x] ② 워커 include 불러오기 진행 — `46230cc0`. 워커가 manifest `includeGraph`로 파일·호스트(색인 문맥의 `shader`, 고른 호스트)의 정적 include 닫힘을 구하고, 아직 받지 않은 소스 수를 요청마다 센다(`{type:"progress", id, done, total}`, 소스를 하나 받을 때마다). 워크스페이스 파일은 include가 manifest에 없어 개수만. 툴바: 첫 진행이 오면 "Lit.shader include 불러오는 중… 16/33 · 48%"(새 문구 `activity.analyze.includes`, 10개 언어), 전체에 닿으면 "분석 중"으로. 전체는 상한이라(키워드가 꺼서 안 받는 include) 일찍 끝나면 바가 100%를 150ms 보이고 사라진다. 요청 시간 제한 15초를 "응답도 진행도 없이 15초"로 바꿨다(느린 망에서 include가 많으면 15초를 넘겨 결과를 버리던 것). 툴바가 좁으면(600px 이하) 양이 있을 때 작업 이름을 시각적으로만 숨기고(라이브 영역 글자는 남김, 마우스 올림 `title`) 보기/편집 선택이 줄지 않게 했다. 확인: `tsc`, `check:runtime`, `build`, 브라우저(Lit.shader 새로 열기: 7/33 → 16/33 후 끝, TerrainLit.shader: 1/25 → 7/25 → 25/25 · 100% → 사라짐, `aria-valuenow`/`aria-valuemax`가 같이 움직임, 568px 툴바에서 모드 선택 너비 89px 유지)
    - [x] ③ 첫 진입 바이트 진행 — `6aa9b2e7`. `build-index`가 `current.json`에 색인 폴더 맨 위 파일들의 원본 바이트 크기(`sizes`)를 적는다. 뷰어는 크기를 아는 파일(`manifest.json` 330KB, `search.json` 995KB 등)을 `response.body` 리더로 읽으며 "심볼 목록 불러오는 중… 80/995 KB · 8%"로 보인다(압축 전송이라 길이 헤더 대신 이 크기를 쓴다). 툴바의 "심볼 불러오는 중" 표시와 따로 있던 다시 시도 버튼을 지웠다: 불러오는 동안은 위 진행이, 실패하면 activity 알림 "심볼 로드 실패 · 인텔리센스 제한됨 [다시 시도]"가 대신한다. 색인 자체를 못 불러왔으면 색인 알림만 뜨고 그 다시 시도가 심볼도 다시 불러온다. 쓰는 곳이 없던 상태(`projectSymbolRefreshFailed`, `projectSymbolLastFailure*`)와 문구 10개(10개 언어)를 지웠다. 고친 것: `IndexClient`가 실패한 불러오기(거부된 promise, 실패해 null이 된 unit)를 계속 들고 있어 다시 시도가 요청을 보내지 않았다(예전 버튼도 같았다). 이제 실패한 불러오기는 캐시에서 빠진다. 검사 `tools/checks/check-index-client-retry.mjs`(`check:runtime` 묶음). 끝날 때 마지막 양이 아직 다시 그려지기 전이어도("99%"에서 사라지던 것) 전체를 알면 100%를 150ms 보인다. 확인: `tsc`, `check:runtime`, `check:file-view`, `check:i18n`, `build`, 브라우저(초당 400KB로 보내는 로컬 서버: search.json 8% → 99% → 100% → 사라짐, `aria-valuenow`가 바이트로 움직임; search.json이 500이면 오류 알림과 다시 시도, 서버를 되살리고 누르면 다시 받아 100% 후 사라짐). 첫 진입에 manifest가 실패하면 IDE 시작 자체가 실패 화면이 되는 것은 전과 같다
    - [x] ④ 재분석 카드 — `addf31d5`. 원인: 카드는 키워드 적용(`applyAnalysisProfileChange`, 편집기에 토큰을 다시 달라고 알리기만 한다)만 기다려 180ms 뒤 사라지고, 실제 워커 분석은 그 뒤에 따로 돌았다. "분석 단계: 0"은 올리는 코드가 없었다. 이제 카드는 현재 파일의 새 프로파일 뷰(`file-view-controller` `viewFor`, 편집기 요청과 같은 promise)가 올 때까지 따라간다: 200ms 뒤에 뜨고, 워커가 소스를 받는 동안 "include 불러오는 중 16/33 · 48%"와 채워지는 바(브리지 `onFileViewProgress`), 그 밖에는 "분석 중…"과 미끄러지는 바, 끝나면 100%를 150ms 보이고 사라진다. 키워드를 또 바꾸면 같은 카드가 새 분석을 이어받는다. 색인 뷰(기본 프로파일)나 워커에 캐시된 분석은 200ms 안에 끝나 카드가 뜨지 않는다. 설정 컨트롤을 막는 `highlightAnalysisBusy`는 선택을 적용하는 동안만이다(분석을 기다리지 않는다: 늦게 온 다른 프로파일의 뷰는 버려지므로 바로 다시 바꿔도 된다). 문구: 제목 "{file} 다시 분석 중", 설명 "고른 키워드를 적용합니다. 끝날 때까지 지금 강조가 그대로 있습니다."(`loading.reanalyze.*`, 10개 언어, 옛 `loading.popup.*` 3개 대체). 제목 대문자 변환과 스피너를 지웠다(파일 이름이 대문자가 되고, 바와 겹친다). 쓰는 곳이 없던 상태 7개(`highlightAnalysisPopup*`, `ProgressToken`, `PreloadStepCount`)와 `progressToken`·`popupMode` 옵션을 지웠다. 확인: `tsc`, `check:runtime`, `check:ide-layout`, `check:i18n`, `build`, 브라우저(느린 로컬 서버, Lit.shader에서 `_NORMALMAP` 켜기: 275ms에 카드 "분석 중…" → "include 17/17 · 100%" → 698ms에 사라짐; 끄기(색인 뷰)와 같은 키워드 다시 켜기(워커 캐시)는 카드 없음)
    - [x] ⑤ ZIP 가져오기·내보내기 — `a4dac90b`. 재 보니 진행 표시가 필요 없다("200ms 안에 끝나는 작업"): 가장 큰 경우로 URP·Core 전부(521개, 4.4MB, ZIP 1.1MB)를 써서, 내보내기 `zipSync` 118ms(Node), 가져오기 확장자 대화상자까지 30ms, 확인 뒤 파일 521개 새로 만들고 첫 파일을 열기까지 68ms(브라우저). 둘 다 동기 작업이라 중간에 그릴 수도 없다. 넣지 않음에 옮긴다. 대신 찾은 버그를 고쳤다: ZIP 가져오기가 파일을 만든 뒤 뷰어에 등록하지 않고(`documentState.filesById`) 바로 열어 "ZIP 가져오기 실패 · Unknown file entry: virtual:…"로 끝났다(파일은 저장됐는데 실패로 보이고 열리지 않음). 다른 작업처럼 `finalizeWorkspaceMutation({ syncOptions: { preferredOpenFileId } })`로 등록하고 연다. 확인: `tsc`, `check:runtime`, `build`, 브라우저(위 521개 ZIP: "ZIP 가져오기 완료 · 파일 521개", 첫 파일이 열림)
    - [x] 정리 — `af4c7676`. 재분석 카드의 그리기를 한 함수로(끝의 100% 표시가 같은 코드를 쓴다), 브리지의 색인 경로·404 처리 중복을 `indexRel`·`noteIndexStatus`로, 쓰는 곳이 없던 카드 `background` 옵션과 CSS를 지웠다. 도움말 문제 해결(10개 언어)에 "도구 막대에 무엇을 얼마나 불러왔는지(예: `16/33 · 48%`) 보입니다"를 더했다(용어는 기존 문서의 "도구 막대"·"Werkzeugleiste"). 전체 확인(느린 로컬 서버): 첫 진입 "파일 색인 불러오는 중… 332/332 KB · 100%" → "심볼 목록 불러오는 중… 80/995 KB · 8%" → Lit.shader "include 불러오는 중… 1/99 → 82/99"(나머지 17개는 키워드가 꺼서 받지 않아 100%로 끝남) → 키워드 바꾸면 카드 "분석 중…" → 100% → 사라짐. 카드 진행은 일부러 남긴 로그로 확인했다: 소스가 워커에 이미 있으면 분석이 거의 동기로 돌아 진행(0/17)이 끝 무렵에야 오고, 그 전에는 "분석 중…"이 맞다. `tsc`, `check:runtime`, `check:site`(cf-pages-limits 포함), `check:i18n`, `build`
- [x] 7l 시그니처 도움말 보강. 이미 있는 것: 편집 모드의 워크스페이스 파일에서 `(`·`,`를 치면 Monaco 시그니처 도움말이 뜬다(`monaco-provider-registry.ts` `registerSignatureHelpProvider` → 워커 `signature`). 같은 이름의 함수 오버로드를 모두 보여 주고(인자 타입 키로 중복 제거), 이미 친 인자가 단순 변수 이름이면 그 타입으로 맞는 오버로드를 고르며, 쉼표 수로 현재 매개변수를 정한다. 비어 있는 것:
  - ① 매개변수 이름이 없다. `BoundSymbol.params`가 타입만 가져서 `half3 F(half3, half)`처럼 보인다. 바인더가 이름(가능하면 `in`/`out`/`inout`, 기본값)도 담게 한다.
  - ② 현재 매개변수 강조가 틀릴 수 있다. 매개변수 라벨을 문자열로 넘겨서 Monaco가 라벨 안의 첫 일치를 칠한다(`float, float`면 늘 첫째). `[start, end]` 오프셋 라벨로 넘긴다.
  - ③ 함수형 매크로가 빠졌다. URP API는 매크로가 많다(`SAMPLE_TEXTURE2D(tex, sampler, uv)`, `TRANSFORM_TEX`, `UNITY_SETUP_INSTANCE_ID` 등). 전처리기의 `macro.params`로 `SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`를 보여 주고, 같은 이름의 정의가 여럿(플랫폼·키워드별)이면 오버로드처럼 넘겨 보게 하며 현재 프로파일에서 쓰이는 것을 활성으로.
  - ④ HLSL 내장 함수(`lerp`, `saturate`, `mul`, `tex.Sample` 메서드 등)는 반환 타입 규칙만 있고(`types/builtins.ts`) 시그니처 목록이 없다. 이름 있는 시그니처 표를 데이터로 둔다(근거: Microsoft HLSL intrinsic 문서, 문장은 옮기지 않는다).
  - ⑤ 활성 오버로드 고르기는 인자가 변수 이름일 때만 타입을 안다. 바인더의 식 타입(`tokenTypes`)을 써서 `a.xyz * 2` 같은 식도 판단.
  - ⑥ 뒤로 훑는 스캔이 문자열·주석 안의 괄호와 쉼표를 센다. 렉서 토큰으로 바꾼다.
  - ⑦ 각 시그니처 위 주석을 문서로 보여 준다(호버와 같은 출처).
  - ⑧ 단축키: Monaco 기본 `Ctrl+Shift+Space`(매개변수 힌트 다시 열기)와 위젯이 열렸을 때 `↑`/`↓`·`Alt+↑`/`Alt+↓`(오버로드 넘기기)가 이 IDE에서 동작하는지 확인하고, 단축키 목록(`layout.shortcuts.*`)과 도움말 shortcuts·editor-navigation에 적는다. 호버에도 "오버로드 n개"와 넘겨 보기를 더한다.
  - 진행
    - [x] ①②⑥ 매개변수 이름·범위 라벨·토큰 스캔 — c87287d7. 바인더가 매개변수마다 보여 줄 글자(`params.labels`: `in`/`out`/`inout`/`uniform`/`const` 수식어, 타입, 이름, 배열 크기는 이름 뒤 `weights[4]`, 기본값 ` = 1.0`은 토큰을 원래 띄어쓰기대로)를 담는다(`params.types`는 그대로라 색인 출력은 바뀌지 않음). 시그니처 계산을 워커에서 `analysis-core/services/signature-help.ts`로 옮겼다: `enclosingCall`이 커서까지 렉서로 토큰을 만들어 거꾸로 훑으므로 주석·문자열 안의 괄호·쉼표는 세지 않고, `#` 지시문 줄·`[` 안·문장 끝(`;` `{` `}`)에서는 멈춘다. 라벨은 매개변수마다 `[start, end)` 범위로 넘겨 `float, float`도 맞는 쪽이 칠해진다. 테스트 `tests/analysis-core/signature-help.test.ts` 5개(`test:core` 92개 통과). 확인(브라우저): 새 Unlit 셰이더의 `MixFog(color, |` 에서 `Ctrl+Shift+Space` → "1/2 · half3 MixFog(half3 fragColor, half fogFactor)", 둘째 매개변수 강조.
    - [x] ③ 함수형 매크로 — aa0f7526. 같은 이름의 함수가 없으면 단위의 파일들에서 `#define NAME(...)` 정의를 모두 찾아(건너뛴 분기 포함) 오버로드처럼 보여 준다. 쓰이는 정의는 전처리가 끝났을 때의 정의(`finalMacros`)라서, URP `Core.hlsl`이 `#undef` 뒤 다시 정의한 `SAMPLE_TEXTURE2D`(전역 밉 바이어스)가 플랫폼 헤더의 것 대신 활성이 된다. 시그니처 문서에 정의 위치를, 쓰이지 않는 정의에는 "현재 프로필에서 쓰이는 정의가 아닙니다."(`signature.notInEffect`, 10개 언어)를 붙인다. 가변 매크로는 마지막 `...`를 넘어도 그것이 현재 매개변수. 한계: 후보는 단위에 들어온 파일에서만 찾는다(다른 플랫폼 API 헤더는 include되지 않으면 안 보임). 테스트 3개 추가(`test:core` 95개). 확인(브라우저): `SAMPLE_TEXTURE2D(_BaseMap, |` → "1/2 · `<URP>/ShaderLibrary/Core.hlsl:197`", `↑`로 "2/2 · `<CORE>/ShaderLibrary/API/D3D11.hlsl:122`" + 쓰이지 않는다는 안내. 위젯에서 `↑`/`↓`는 넘겨지고 `Alt+↑`는 넘겨지지 않는다(⑧에서 다룸).
    - [x] ④ 내장 함수·객체 메서드 — e99334ca. `types/builtin-signatures.ts`에 이름 있는 시그니처 표(반환 타입 규칙이 있는 내장 함수 전부, 테스트로 확인)와 텍스처·버퍼 메서드(`Sample`/`SampleLevel`/`SampleBias`/`SampleGrad`/`SampleCmp`/`SampleCmpLevelZero`/`Load`/`Gather*`/`GetDimensions`/`CalculateLevelOfDetail`, 텍스처 차원별 좌표·오프셋 타입, RW·MS 텍스처, (RW)ByteAddressBuffer·StructuredBuffer·Append/Consume)를 둔다. 표기: `T`는 스칼라·벡터·행렬 중 하나로 한 시그니처 안에서 같은 타입, `floatN` 벡터, `floatNxM` 행렬. 선택적 매개변수는 접두 길이마다 오버로드 하나(`Sample(s, location)`, `+ offset`, `+ clamp`, `+ status`). 순서: 사용자 함수 → 함수형 매크로 → 내장 함수, `x.Name(`은 `x`(지금은 단순 이름만)의 객체 타입 메서드. 활성 오버로드는 매개변수 수와 이미 친 인자의 모양(스칼라/벡터/행렬)으로 고른다(`mul(float4x4, |` → `floatN mul(floatNxM x, floatM y)`). 문서 줄: "HLSL 내장 함수 …"(`signature.intrinsic`), "`Texture2D`의 메서드."(`signature.method`), 10개 언어. 테스트 3개 추가·1개 갱신(`test:core` 98개). 확인(브라우저): `lerp(color.rgb, ` → "T lerp(T x, T y, T s)" 둘째 강조, `0.5,` 치면 셋째로; `_BaseMap.SampleLevel(sampler_BaseMap, input.uv,` → "1/3 · float4 SampleLevel(SamplerState s, float2 location, float lod)", "Texture2D의 메서드.".
    - [x] ⑤ 식 타입으로 오버로드 고르기 — f1b4f816. 이미 친 인자를 식으로 타입을 매긴다(`services/argument-type.ts`): 최상위 이항 연산자로 나눈 피연산자마다 이름·리터럴·괄호·캐스트 `(half)x`·생성자 `float3(...)`·호출 결과, 뒤이어 `.멤버`·`.메서드(...)`·`[i]`를 따라가고 `commonType`으로 합친다(비교·논리 연산은 bool 모양, `c ? a : b`는 `a`). 이름마다 바인더가 준 타입(`UnitServices.valueTypeAt`)을 먼저 쓰고, 호출이 아직 열려 있어 파서가 못 읽은 경우는 선언 타입·구조체 필드·스위즐 규칙·내장 함수 반환 규칙으로 대신한다. 사용자 함수(`conversionCost`)와 내장 함수(모양) 고르기 모두 이것을 쓴다. 테스트 2개 추가(`test:core` 100개). 확인(브라우저): 닫지 않은 `MixFog(input.positionWS.xyz * 2,` → "2/2 · float3 MixFog(float3 fragColor, float fogFactor)"(전에는 half3 쪽).
    - [x] ⑦⑧ 주석 문서·단축키·호버 오버로드 — 64f7b26e. `text/doc-comment.ts` `docCommentAbove`: 선언 바로 위의 `//` 줄들 또는 위 줄에서 끝나는 `/* */` 하나(빈 줄·코드·지시문이 끼면 없음, `// ----` 같은 구분선은 뺌). 시그니처 도움말(함수·매크로 정의마다 `doc`)과 호버가 같은 함수를 쓴다: 워커 호버는 `UnitServices.hover`의 `doc`, 색인 경로 호버는 브리지가 `indexSourceText`로 원문을 읽어 붙인다. 화면에서는 문장부호를 이스케이프하고 줄바꿈을 살린 마크다운. 호버: 함수 제목이 `params.labels`(매개변수 이름 포함), 단위 안 오버로드가 둘 이상이면 "오버로드 n개"(`hover.overloads`)와 Monaco 호버 상세도 `+`/`−`로 전부 펼치기/접기(워커 경로만: 색인 행에는 단위별 오버로드가 없음). 단축키: `Ctrl(Cmd)+Shift+Space`(다시 열기), 위젯이 열렸을 때 `↑`/`↓`(오버로드). `Alt+↑`/`Alt+↓`는 이 편집기에서 줄 이동이 먼저라 오버로드를 넘기지 않음 — 그대로 두고 문서에 적음. 단축키 목록 `layout.shortcuts.signature`, 도움말 shortcuts(편집 표 2줄)·editor-navigation(호버 문단, "매개변수 힌트" 절) 10개 언어. 테스트 `doc-comment.test.ts` 3개, 시그니처 1개, 호버 제목·오버로드 갱신(`test:core` 104개). 확인(브라우저): 워크스페이스 `TransformObjectToHClip(` 힌트에 "Transforms position from object space to homogenous space", `MixFog` 호버 "오버로드 2개" → `+`로 두 시그니처, Shaders 페이지 `SpaceTransforms.hlsl:108` 호버에 같은 주석, 도움말 두 페이지.
    - [x] 7l 정리 — 88dd5d36. 텍스처·버퍼 메서드 이름 목록(`builtins.ts` `TEXTURE_METHODS`/`BUFFER_METHODS`)을 지우고 멤버 완성도 시그니처 표에서 낸다(`builtin-signatures.ts` `methodNames`: 그 타입에 있는 메서드만 — RW 텍스처에 `Sample` 없음 — , 자세히 칸은 첫 오버로드의 매개변수). 함수·구조체 메서드 완성의 자세히 칸도 매개변수 이름(`params.labels`). `enclosingCall`은 모듈 안으로(쓰지 않던 `nameStart` 삭제), 프로바이더의 쓰지 않는 `token` 인자 정리. 확인(브라우저): `_BaseMap.` 완성 → `CalculateLevelOfDetail · float(SamplerState s, float2 location)`, `Gather*`, `Load`, `Sample*`(`Store` 없음).
- [x] 7m 탐색기 드래그 앤 드롭과 워크스페이스 조작(VS Code 기준). 이미 있는 것: 파일·폴더 하나를 폴더로 끌어 옮긴다(`virtual-workspace-panel.ts`, 자기 하위 폴더로는 금지, 표시 `is-drop-target`/`is-drop-forbidden`).
  - ① 여러 개 선택한 채 끌기(지금은 잡은 하나만 옮긴다). 끄는 모양에 "항목 3개".
  - ② `Ctrl`(Mac은 `Alt`)을 누른 채 놓으면 복사(복제).
  - ③ 접힌 폴더 위에 0.5초 머무르면 펼침, 목록 위아래 끝에서 자동 스크롤.
  - ④ 놓을 곳 표시를 VS Code처럼 대상 폴더 영역 전체로(파일 줄에 놓으면 그 부모 폴더 전체를 칠한다). 빈 곳에 놓으면 선택된 폴더가 아니라 루트로.
  - ⑤ 이름 충돌: 바꾸기·둘 다 두기·취소를 묻는다(지금은 실패 문구).
  - ⑥ 바깥(바탕화면) 파일·폴더·ZIP을 탐색기에 놓으면 가져오기(`.shader`·`.hlsl` 등 읽을 수 있는 것만, 폴더 구조 유지). 탐색기 파일을 편집기·탭 줄로 끌면 열기.
  - ⑦ 이동·이름 바꾸기·삭제 실행 취소(`Ctrl+Z`, 탐색기에 초점이 있을 때)와 삭제 뒤 "실행 취소" 알림. 삭제 확인 창은 실행 취소가 생기면 여러 개일 때만.
  - ⑧ 워크스페이스 만들기·전환: 7i의 `Assets` 루트 줄 전환기를 목록 + 검색 + 파일 수·마지막 수정 시각으로. 만들기는 빈 것 / 시작 셰이더(Unlit) / ZIP에서 고른다. 루트에서 `F2`로 인라인 이름 바꾸기, 워크스페이스 복제, 비었을 때 안내 화면(새 셰이더·ZIP 가져오기·Shaders에서 복사하는 법).
  - 진행
    - [x] ①②④ 여러 개 끌기·복사 놓기·놓을 곳 — `f685b2e5`. 고른 줄을 끌면 고른 것 전부(루트와, 고른 폴더 안에 든 것은 빼고), 고르지 않은 줄은 그것만 끈다. 둘 이상이면 끄는 모양이 "항목 3개". `Ctrl`(Mac은 `Alt`)을 누른 채 놓으면 복사(같은 폴더면 옆에 사본). 놓을 곳은 폴더 줄이면 그 폴더, 파일 줄이면 그 파일의 폴더, 빈 곳이면 루트이고, 그 폴더와 아래에 보이는 줄 전체를 VS Code의 놓기 색으로 칠한다(빨간 금지 표시는 없애고 커서만 금지). 폴더는 자기 안으로 못 가고, 이동은 이미 그 폴더에 있는 것만 있으면 받지 않는다. 드래그 상태는 모듈에 두어 끄는 중에 다른 탭 동기화로 다시 그려도 이어진다. 놓은 뒤 옮긴(복사한) 항목들이 선택되고, 열린 탭은 옮긴 파일을 따라간다. 상태 문구 "항목 2개 이동 · Assets/My_Folder" 등 5개(10개 언어). 함께 고친 것: 폴더 이름 바꾸기와 잘라내기-붙여넣기로 폴더를 옮길 때 파일 ID 재매핑을 넘기지 않아 그 안의 열린 탭이 닫혔다.
      - 확인(브라우저, 드래그 이벤트를 직접 보냄): 파일+폴더 고르고 끌어 `My_Folder`로 → 둘 다 옮겨지고 선택, 열린 Water.shader 탭이 새 경로로; 같은 폴더로 이동·폴더를 자기 아래로(복사도) 거부; 빈 곳에 `Ctrl`로 놓기 → 루트에 둘 다 복사; 다른 폴더의 파일 줄 위 → 그 폴더와 아래 줄 4개가 칠해짐; `dragend`로 표시가 모두 지워짐.
    - [x] ③⑤ 펼침 지연·자동 스크롤·이름 충돌 — `2a43555e`. 끄는 중 접힌 폴더 줄 위에 0.5초 머무르면 펼친다(타이머는 모듈에 두어 다시 그려도 이어지고, 다른 줄로 가거나 목록을 벗어나거나 놓으면 취소). 스크롤되는 목록의 위아래 28px 안에서는 가까울수록 빠르게(`dragover`마다 최대 14px) 스크롤한다. 이동(끌기, 잘라내기-붙여넣기)이 같은 이름에 부딪히면 한 번 묻는다: 바꾸기(빨강, 기본 초점) / 모두 유지(옮기는 쪽이 `_1` 이름) / 취소. 복사는 묻지 않고 늘 새 이름. 옮기는 폴더를 담고 있는 폴더는 바꾸지 않는다(모두 유지로). 같은 이름 둘을 한꺼번에 끌면 처음 것만 바꾼다. 대화상자에 세 번째 버튼(`data-ide-workspace-dialog-alternate`, `openChoice`)을 더했고, 초점이 다른 버튼에 있을 때 `Enter`는 그 버튼을 누른다(전에는 취소에 초점이 있어도 확인이 눌렸다). 문구 5개(10개 언어). 함께 고친 것: 동기화가 지운 파일을 재매핑 뒤에 정리해, 바꾸기로 같은 ID를 이어받은 파일의 탭·모델·선택까지 지울 뻔했다 — 지운 파일을 먼저 정리하고, 같은 ID로 살아 있는 파일의 선택은 남긴다. 폴더 삭제가 그 안 파일 ID를 넘기지 않던 것도 넘긴다.
      - 확인(브라우저, 드래그 이벤트를 직접 보냄): `Water.shader`를 같은 이름이 있는 `My_Folder`로 → 대화상자(빨강, "Replace"에 초점); 모두 유지 → `Water_1.shader`로 옮겨 선택·열림; 표시를 넣은 사본을 끌어 바꾸기 → 원래 것의 탭이 닫히고 옮긴 파일이 열려 첫 줄이 표시, 선택 유지; 폴더 끌기 후 `Esc` → 아무것도 안 바뀜; 폴더 잘라내기-붙여넣기 후 바꾸기 → 기존 폴더 대신 들어감; 접힌 폴더 위 0.2초 → 그대로, 0.7초 → 펼쳐지고 끄는 표시·놓을 곳 칠이 이어짐; 높이 330px에서 아래 끝 → 17px 내려가고 가운데에선 멈추고 위 끝 → 0으로.
    - [x] ⑥ 바깥 파일 놓기·편집기로 끌기 — `d0d96b1b`. 바깥(바탕화면) 파일·폴더를 트리에 놓으면 놓은 폴더 아래로 가져온다(폴더 구조 유지, 빈 폴더도). 워크스페이스 형식(`.shader`·`.hlsl` 등)만 들이고 나머지는 건너뛰어 상태 줄에 센다. 그런 것만 든 폴더는 만들지 않는다. 맨 위의 `.zip`은 원래 ZIP 가져오기로 간다. 이름이 부딪히면 이동과 같은 질문(바꾸기 / 모두 유지 / 취소)이므로 그 질문을 `promptWorkspaceReplace`(`file-prompts.ts`)로 옮기고 문구를 "바꿀까요?"로 줄였다(키 `prompt.workspace.replace.*`). 놓은 맨 위 항목이 선택되고, 파일 하나면 연다. 폴더를 걷는 일은 `workspace/dropped-files.ts`(drop 이벤트 안에서 항목을 잡고, `webkitGetAsEntry`로 하위까지 읽는다). 트리에서 파일을 끌어 편집기나 탭 줄에 놓으면 연다(여럿이면 모두, 마지막 것이 앞). 끄는 데이터에 파일 ID를 `application/x-shader-ide-files`로 싣고, 편집기·탭 줄은 캡처 단계에서 받아 Monaco가 경로 글자를 끼워 넣지 못하게 한다. 받는 동안 편집기는 덮개, 탭 줄은 배경을 놓기 색으로. 트리 밖에 바깥 파일을 놓으면 받지 않는다(전에는 브라우저가 그 파일을 열어 IDE를 떠났다). 문구 3개(10개 언어; 영어·유럽어는 "files: 1"처럼 수를 뒤에 둬 복수형을 피함). 함께 고친 것: 탭 줄이 그릴 때마다 드래그 리스너를 더 붙이던 것을 속성으로; 여러 개 끌 때 "항목 3개" 모양을 `body`에 붙여 스타일이 안 먹던 것을 뷰어 루트로.
      - 확인(브라우저, 합성 드래그 이벤트): `Dropped.hlsl`+`image.png`를 `Renamed`에 → `.hlsl`만 들어와 열리고 영역 칠, "skipped 1"; 같은 이름 다시 → 질문, 모두 유지 → `Dropped_1.hlsl`; `.png`·`.txtx`만 → 가져온 것 없음; 탭 줄 위 바깥 파일 → 기본 동작 막힘; 두 파일 골라 편집기로 → 둘 다 탭으로, 마지막이 앞, 편집기 글자 그대로, 덮개 색 확인 후 사라짐; 트리 파일을 탭 위로 → 탭 줄 칠, 순서 표시 없음, 열림; 탭 순서 바꾸기는 그대로. 폴더 놓기(`webkitGetAsEntry`)는 합성 이벤트로 만들 수 없어, 폴더 걷기만 Node에서 가짜 항목으로 확인(하위 폴더·나눠 읽기·빈 폴더 → `Pack/Sub/B.shader`, 폴더 `Pack`·`Pack/Sub`·`Pack/Empty`). 실제 바탕화면에서 폴더를 놓는 것은 사람이 확인해야 한다.
    - [x] ⑦ 실행 취소 — `a1e14207`. 탐색기에 초점이 있을 때 `Ctrl(Cmd)+Z`가 탐색기의 마지막 이동(끌기·잘라내기-붙여넣기)·이름 바꾸기·삭제를 되돌린다(편집기의 `Ctrl+Z`는 그대로). 한 동작이 한 단계(최대 50, 워크스페이스를 바꾸면 그 전 단계는 버림). 스냅숏이 아니라 거꾸로 하기(`workspace/explorer-undo.ts`): 옮긴 뒤 고친 글자는 이동을 되돌려도 남고, 지운 파일은 지울 때의 글자로 돌아온다(지우기 전에 편집기 글자를 먼저 저장). 바꾸기로 지운 것도 같은 단계에 들어가 함께 돌아온다. 되돌리면 돌아온 항목이 선택·초점, 열린 탭은 파일을 따라간다. 상태에 경로가 정확히 비면 그 자리로, 그새 다른 파일이 차지했으면 번호 이름으로(`relocateVirtualFile`/`relocateVirtualFolder`, 이름 바꾸기·이동과 꼬리 코드를 `setVirtualFilePath`로 합침). 삭제는 선택 전체(대상이 선택에 들 때, 고른 폴더 안의 것은 빼고)를 지우고, 하나면 묻지 않고 지운 뒤 도구 막대에 "… 삭제됨 [실행 취소]"를 10초 띄운다(다음 동작이나 되돌리기에서 사라짐). 여럿이면 이름 몇 개와 함께 한 번 묻는다. 하나짜리 확인 문구는 지웠다. 문구 6개(10개 언어). 만들기·복사·가져오기는 되돌리지 않는다(지우면 된다). 다시 하기(`Ctrl+Y`)는 없다.
    - [x] ⑧ 워크스페이스 만들기·전환 (일부) — `493e1d64`. 루트 줄 전환기 메뉴 위에 검색 칸(열면 초점, 입력하면 워크스페이스 줄만 이름으로 거름, 맞는 게 없으면 "맞는 워크스페이스가 없습니다", `Enter`는 첫 결과, `↓`/`↑`로 목록과 오감, 줄에서 글자를 치면 칸으로). 각 줄 오른쪽에 "파일 n개 · 5분 전"(`Intl.RelativeTimeFormat`). 공용 메뉴에 `detail`(단축키 자리의 흐린 글자)과 `search` 선택을 더했다. "워크스페이스 만들기"는 하위 메뉴: 빈 워크스페이스 / 시작 셰이더 포함(Unlit, `NewUnlit.shader`를 만들어 연다) / ZIP에서…(고른 ZIP 이름으로 새 워크스페이스를 만들고 평소 ZIP 가져오기). "워크스페이스 복제"는 "<이름> 사본"(겹치면 번호)으로 지금 워크스페이스를 통째로 복사해 같은 파일을 연다(`duplicateVirtualWorkspace`). 만들기·복제·ZIP은 `enterNewWorkspace` 하나로 이전 탭을 닫고 들어간다. 문구 10개(10개 언어). 인라인 이름 바꾸기와 빈 워크스페이스 안내는 다음 커밋.
    - [x] ⑧ 나머지 — `35b5f148`. 워크스페이스 이름은 루트 줄에서 바로 친다: `Assets` 줄에서 `F2`, 루트의 오른쪽 클릭 "이름 바꾸기"(이제 루트에서도 켜짐), 전환기 메뉴의 "워크스페이스 이름 바꾸기" 모두 이름 버튼 자리에 입력 칸을 띄운다(`rename-workspace` 인라인 편집, 이름 전체 선택, `Enter` 저장·`Esc` 취소·벗어나면 저장, 비었거나 다른 워크스페이스와 겹치면 칸 아래 오류). 이름 바꾸기 대화상자와 그 문구 3개는 지웠다. 비어 있는 워크스페이스(루트만 있고 이름을 치는 중이 아닐 때)는 루트 줄 아래에 안내: "이 워크스페이스는 비어 있습니다." + [새 셰이더](루트에 Unlit 템플릿 이름 입력) [ZIP 가져오기…] + Shaders에서 "워크스페이스로 로컬화"로 복사하는 법과 끌어 놓기 안내. ZIP 고르기는 `openZipPicker` 하나로 모았다. 문구 4개(10개 언어). 7m 끝.
    - [x] 정리 — 1442a980. 컨트롤러가 밖으로 내던 `createWorkspaceFolderAt`·`createWorkspaceFileAt`는 쓰는 곳이 없어 지웠다(안에서는 mutations의 것을 그대로 씀). 아이콘 타입 별칭(`side-views`의 `IconNode`, 탐색기 패널의 `TreeIconNode`, `docs-sitemap`의 `Parameters<typeof createLucideIcon>[0]` 캐스트)을 `shared/ui/lucide-icon`의 `IconNode` 하나로(참조 그래프는 자체 `createLucideIcon`이 있어 그대로). 도움말 workspaces(10개 언어)의 "워크스페이스 여러 개"와 "파일 트리 다루기"를 다시 썼다: 전환기 검색·파일 수·최근 수정, 만들기 세 가지, 복제, 루트 인라인 이름 바꾸기, 빈 워크스페이스 안내, 삭제(하나는 바로 + 실행 취소 알림, 여럿은 확인), `Ctrl(Cmd)+Z`, 여러 개 선택 시 삭제·끌기는 전부, 끌어 놓기(선택 전체, `Ctrl`/`Option` 복사, 닫힌 폴더 열기, 가장자리 스크롤, 바꾸기·모두 유지, 컴퓨터에서 끌어 오기·ZIP 풀기, 편집기·탭 줄에 놓아 열기), 루트는 옮기거나 지울 수 없고 이름을 바꾸면 워크스페이스 이름. 버튼·메뉴 이름은 각 언어 UI 문구 그대로. 확인: `tsc`, `check:i18n`, `check:runtime`, `check:ide-layout`, `build`, `check:site`(cf-pages-limits 포함)
      - 확인(브라우저): 파일을 루트로 옮긴 뒤 편집기에서 글자 추가 → 트리에서 `Ctrl+Z` → 원래 폴더로, 추가한 글자 그대로, 탭·선택·초점 따라옴; 파일 하나 `Delete` → 묻지 않음, 알림 "Deleted … · Undo" → 누르면 글자째 돌아오고 알림 사라짐; 폴더(내용 3개)+파일+그 폴더 안 파일 골라 `Delete` → "Delete 2 items?" 한 번 → 확인 → `Ctrl+Z` 한 번에 모두 복원; 다시 `Ctrl+Z` → "Nothing to undo"; `F2`로 `Ocean.shader` → `Ctrl+Z` → `Water_1.shader`로, 탭도.
- [x] 7n 우클릭 메뉴 디자인 — `90c15378`. 전(`shared/ui/context-menu.ts`, 75줄): 버튼 목록, 그룹 구분선, 단축키 표시, 화면 밖이면 안으로 밀기. 빠진 것:
  - ① 키보드: 열 때 첫 항목에 초점, `↑`/`↓`/`Home`/`End`, `Enter`, `Esc` 후 원래 줄로 초점 복귀, 글자로 항목 찾기. `role="menu"`/`menuitem`/`separator`.
  - ② 하위 메뉴(▸): 7i "새 셰이더 ▸ Unlit / Simple Lit / …", 마우스 경로를 고려한 지연 닫힘.
  - ③ 모양: VS Code 메뉴 기준 줄 높이·여백·글자 크기(지금 항목 약 30px, 글자 16.5px로 패널 글자보다 크다), 둥근 모서리, 왼쪽 아이콘 칸(새 파일·새 폴더·복사·삭제 등 Lucide 아이콘, 없는 항목은 빈 칸으로 정렬), 마우스 올림 색을 IDE 강조색과 맞추기, 비활성 항목 대비, 위험 항목은 빨간 글자와 마우스 올림만.
  - ④ 위치: 마우스 오른쪽 아래가 기본이고 넘치면 반대쪽으로 뒤집기(지금은 밀어 넣어 커서를 덮을 수 있다). 짧은 페이드.
  - 공용 함수라 Shaders 탭 메뉴(`context.viewer.*`)도 함께 바뀐다.
  - 한 것: `showContextMenu`가 ①~④를 모두 맡는다. 동작(`shared/ui/context-menu.ts`):
    - 초점: 키보드로 열면(1초 안에 포인터 누름이 없었으면) 첫 항목에, 마우스로 열면 메뉴 자체에. 포인터와 키보드는 하나의 강조(초점을 받은 줄)를 쓴다: 마우스를 올리면 그 줄에 초점이 가고, 메뉴 밖으로 나가면 강조가 꺼진다.
    - 키: `↑`/`↓`(돌아감)·`Home`/`End`, 비활성 항목은 건너뜀, `Enter`/`Space` 실행, `→` 하위 메뉴 열기, `←`/`Esc` 하위 메뉴 닫기, 맨 위 메뉴에서 `Esc`·`Tab`은 닫고 원래 자리로 초점을 돌린다. 글자를 치면 그 글자로 시작하는 다음 항목(0.6초 안에 이어 치면 단어로).
    - 초점 복귀: 연 곳은 마지막 포인터 누름 아래의 컨트롤(없으면 열 때의 초점). 탐색기는 우클릭이 줄을 고르며 목록을 다시 그려 그 버튼이 사라지므로, `data-*` 속성(`data-entry-key`)으로 새 줄을 찾아 돌아간다. 동작을 고르면 초점을 돌린 뒤 동작을 부른다(7i 인라인 입력이 초점을 가져갈 수 있게).
    - 하위 메뉴: 항목에 `submenu`를 주면 오른쪽에 ▸(Lucide `ChevronRight`)가 붙는다. 마우스를 올리고 180ms 뒤(누르면 바로) 오른쪽에 열리고, 넘치면 왼쪽으로. 다른 줄로 가면 320ms 뒤 닫혀서 대각선으로 하위 메뉴에 들어가는 동안 닫히지 않는다. 하위 메뉴 패널은 메뉴 요소 안에 붙어(`position: fixed`) 바깥 클릭 판정이 그대로 맞는다.
    - 위치: 왼쪽 위 모서리가 커서에. 오른쪽·아래로 넘치면 커서 반대쪽으로 뒤집고, 그래도 넘치면 여백 8px 안으로.
    - `role="menu"`(+ `aria-orientation`)·`menuitem`·`separator`, 하위 메뉴 항목에 `aria-haspopup="menu"`·`aria-expanded`.
  - 모양(`shader-ide.css`): 줄 높이 1.42rem(23px, 전 30px), 글자 0.64rem, 패널 배경·글자 IDE 변수, 강조는 IDE 버튼 파랑(`--ide-btn`), 열린 하위 메뉴의 부모 줄은 `--ide-active`. 메뉴에 아이콘이 하나라도 있으면 왼쪽 1rem 아이콘 칸을 모든 줄에 둔다. 위험 항목은 빨간 글자(`#f48771`)와 마우스 올림 때만 빨간 바탕, 비활성은 회색 글자(투명도 대신). 90ms 불투명도 페이드(변형을 쓰지 않아 고정 위치 하위 메뉴가 그대로 맞다), 동작 줄이기 설정이면 없음.
  - 아이콘: 탐색기(새 파일 `FilePlus`, 새 폴더 `FolderPlus`, 열기 `FileCode`, 잘라내기 `Scissors`, 복사 `Copy`, 붙여넣기 `ClipboardPaste`, 복제 `CopyPlus`, 상대 경로 `Link`, 이름 바꾸기 `PencilLine`, 삭제 `Trash2`, 모두 접기·펼치기 `ChevronsDownUp`·`ChevronsUpDown`), 탭(닫기 `X`, 모두 닫기 `SquareX`, 상대 경로 `Link`, 내보내기 `Download`, 워크스페이스로 `FolderInput`, 탭 묶음과 파일 묶음 사이 구분선), 더 보기(ZIP `Upload`·`Download`), 워크스페이스 메뉴(`Plus`·`PencilLine`·`Trash2`, 삭제 앞 구분선).
  - 정리: `createLucideIcon`을 `shared/ui/lucide-icon.ts`로 옮겼다(공용 메뉴가 셰이더 IDE UI를 가져오지 않도록. 쓰는 곳 6개도 고쳤다). 한 줄 넘기기만 하던 `showWorkspaceContextMenu`·`showViewerContextMenu`·`hideWorkspaceContextMenu`와 같은 모양의 동작 타입 두 개를 지우고 공용 `showContextMenu`·`hideContextMenu`·`ContextMenuAction`을 쓴다. 문서 `Escape` 처리기를 지웠다(메뉴가 초점을 들고 있어 직접 받는다). 쓰는 곳이 없던 `itemClassName` 옵션도 지웠다.
  - 확인: `tsc`, `check:runtime`, `check:cf-pages-limits`, `build`, 브라우저(탭 메뉴: 23px 줄·아이콘·구분선, `↓`/`End`/글자 찾기, `Esc`·`Tab` 뒤 탭 버튼으로 초점; 키보드로 열면 첫 항목; 탐색기 `Assets` 메뉴: 비활성 붙여넣기 건너뜀, `Esc` 뒤 다시 그려진 `Assets` 줄로 초점; 하위 메뉴는 따로 묶은 시험 페이지에서: 올림 180ms 뒤 열림·부모 줄 정렬, 대각선 이동에 유지, 다른 줄에 머물면 닫힘, `→`/`←`/`Enter`, 비활성 건너뛰고 고른 동작 전달 뒤 원래 버튼으로 초점; 화면 오른쪽 아래 끝에서 열면 메뉴가 커서 왼쪽 위로, 하위 메뉴는 왼쪽으로 뒤집힘)

§8 결정에 따른 작업(2026-12-02 결정, `c0d22bb2`에 기록):
- [x] S1 도움말 문서 zh·ja 판 — `5c11703c`
  - `docs/content/zh/`, `ja/`에 10편씩(영어 원문 기준). 버튼·메뉴 이름은 그 언어의 화면 표기를 따른다. 화면이 아직 영어인 항목(뷰어 텍스트에 zh·ja 키가 없는 것: `Host .shader`, `Auto infer`, `Localize To Workspace`, `Create file`, 분석기 구역 이름 등)은 영어로 쓴다. R9에서 그 키를 번역하면 문서 표기도 함께 맞춘다(맞췄다 — `70e02c3c`)
  - 스크린샷은 영어판 한 벌: `book/public/images/ide-help/<이름>.webp`(언어 폴더 없음). ko 사본 11장을 지우고 ko·en 문서가 같은 파일을 가리킨다. `pnpm shots:help`는 영어 화면만 찍는다
  - 언어 목록을 한 곳으로: `src/lib/locale-codes.mjs` `SUPPORTED_LOCALE_CODES`(빌드 도구·fixture 실행기도 읽도록 순수 JS. `locale-core.ts`가 타입 `LocaleCode`와 함께 다시 내보낸다). `ide-route-config.mjs`의 `IDE_LOCALE_ORDER`·`IDE_PAGE_ROUTES`(기본 언어는 접두어 없음, 나머지 `/<code>/`)와 도움말 `VIEWER_HELP_LOCALES`가 이것을 이어받고, `IdeLocale`·`ViewerLocale`·`ViewerHelpLocale`·`ReferenceGraphLocale`은 모두 `LocaleCode`다. 번역이 없는 문서는 영어로 보이는 규칙은 `help-docs.ts` 한 곳(`VIEWER_HELP_SOURCE_LOCALE`)
  - 언어 추가 때 아직 손으로 하는 곳(R9에서 처리): `normalizeLocaleCode`의 별칭, `getHtmlLangByLocale`·`getOgLocaleByLocale` 같은 언어별 표, 뷰어·그래프·SEO 텍스트의 언어별 객체(`Record<LocaleCode, …>`라 빠지면 tsc가 알려 준다)(R9-0에서 레지스트리와 `src/i18n/<code>/`로 옮겼다)
- [x] S2 명세의 Unity/URP 버전 표기를 최신(6000.6.11f1)으로. 버전 하나만 두는 방침을 명세에 적는다 — `9d7bb784`. `UNITY_PACKAGE_UPDATE.md` 원칙에 "버전은 하나만 둔다"를 넣고 예시 버전을, `README.md`의 에디터 버전을 고쳤다. 이 문서의 17.6.0·6000.6.8f1 표기는 그 시점의 측정값이라 그대로 둔다
- [x] S3 문서에서 `PackageLoader/` fallback 언급 제거 — `5fb17ecc`. 확인해 보니 현행 문서(명세·가이드)에는 이미 없다. 남은 언급은 이력(기록 문서, `docs/reviews/urp-settings-keywords-2026-12-01.md`)과 `rendering-environment.ts`의 값 출처 주석, `.gitignore`뿐이라 그대로 둔다
- [x] S4 기본 프로파일을 "그룹마다 첫 키워드"로 — `857a564f`
  - 확인 결과: 코어 `defaultSelection`은 이 규칙이었지만 아무도 쓰지 않았고, 실제 분석(패스 unit)은 요청한 키워드만 정의했다. 그래서 `multi_compile _POINT _SPOT`, SpeedTree `GEOM_TYPE_*`, `multi_compile LOD_FADE_PERCENTAGE` 같은 패키지 그룹 약 25개가 Unity가 만들지 않는 "아무것도 켜지지 않은" 상태로 분석되었다
  - 고침: `preprocessUnityPass`가 요청 키워드가 없는 그룹의 첫 옵션을 정의한다(`effectiveKeywords`, `PragmaFacts.keywordGroups`). 패키지 색인과 워크스페이스가 같은 경로다. 키워드 패널은 `_`가 없는 그룹에서 "선택 안 함"을 없애고 첫 키워드를 "기본 변형"으로 켜진 상태로 보인다(단일 키워드 `multi_compile`은 끌 수 없다)
  - 검사: `test:core` 87개(새 테스트: 첫 옵션, `_` 우선, `shader_feature` 단일, `dynamic_branch` 제외, 요청 키워드가 그룹 기본을 대체), `check:oracle`·`check:environment-oracle` 수치 그대로(99.96%, 99.982%), `pnpm verify` 7개 통과
- [x] S5 hreflang·sitemap 확인 — `b2e6780c`. 이미 결정대로다: 파일·심볼 진입 페이지는 언어 대체 링크 없이 자기 주소를 x-default로 낸다(`IdeLayout.astro` `isSingleLocaleEntryRoute`, `SourceIndexLayout.astro`). IDE 주요 화면(code·edit·index·graph·docs)만 `IDE_LOCALE_ORDER`의 언어마다 hreflang을 낸다. `check:seo-indexability`가 페이지와 sitemap 양쪽에서 이를 검사한다(파일 페이지가 다른 언어를 광고하면 실패). 코드 변경 없음
- [x] S6 브랜딩 "Unity Shader Web IDE" — `d9ca8cc9`
  - 이름은 `site-config.ts` `SITE_NAME` 한 곳에 둔다. 고유 이름이라 언어마다 같다(옛 책 이름 `SITE_NAME_BY_LOCALE`·`getSiteName`과 "Unity Web Shader IDE" 표기를 모두 이것으로 바꿨다: IDE·목록·파일·폴더·심볼·404 페이지, 빵부스러기, 구조화 데이터, `og:site_name`, 임베드 iframe 제목)
  - IDE 페이지 제목은 영어로 통일하고 홈은 이름을 앞에(`Unity Shader Web IDE — Unity 6 URP Shader Source & IntelliSense`), 나머지는 뒤에 둔다(`HLSL Symbol Index | Unity Shader Web IDE`). 설명(ko·en·zh·ja)은 지금 기능 기준으로 새로 썼다("schema 4.0", "브리지 설정" 같은 옛 표현 제거). 상단 메뉴 설명의 같은 옛 표현도 고쳤다
  - 새 OG 카드 `book/public/images/og-card.jpg`(1200×630): 실제 IDE 화면(호버가 열린 편집기)을 카드에 넣는다. `pnpm shots:og`(`tools/capture-og-card.mjs`)로 다시 만든다. Unity 로고는 쓰지 않고, 부 버전을 적지 않아 패키지 갱신으로 낡지 않는다. 옛 `ogImage.jpg/.webp`(1536×1024, 옛 이름) 삭제
  - 구조화 데이터의 게시자 로고 상수는 `SITE_PUBLISHER_LOGO`로 이름만 바꿨다
- S7 `tools/_lib/headless-chrome.mjs` 기반 수동 동작 확인 도구(페이지 열기·편집기·호버·워크스페이스 저장). `pnpm verify`에는 넣지 않는다

정리 단계(사용자 요청 2026-12-02, S1 다음·R9 전). 항목마다 커밋 하나:
- [x] 저장 키 이름 바꾸기 — `7890aaea`. 사용자가 파괴적 변경을 허락했다(2026-12-02: 옛 데이터를 옮기지 않아도 된다). localStorage·sessionStorage 키 접두어 `shader-viewer-v2.`·`shader-viewer-v2:` → `shader-ide.`·`shader-ide:`, 이름공간 `VIEWER_STORAGE_VERSION_DIR` `urp-17.5.0` → `main`(패키지 버전이 아니다. 테스트는 자기 이름공간을 넘긴다). 워크스페이스 IndexedDB는 `shader-ide.virtual-workspace:main`. 옛 키·세션 키와 옛 DB 두 개(`shader-viewer-v2.virtual-workspace:urp-17.5.0`, `shader-viewer-v2-preprocess-cache`)는 `state/legacy-storage-cleanup.ts`가 브라우저마다 한 번 지운다(옮기지 않음). 확인: `pnpm verify`, 브라우저(옛 키·세션·DB를 넣고 열면 모두 사라지고 새 이름으로 저장)
- [x] 정크 코드 — `34993e9b`. 그래프의 옛 실험 경로를 지웠다: `?rg-layout=v1`(`RadialLayoutVersion`, `layoutVersion`)과 `?rg-primary=legacy`(`enableRepresentativeV2`, `selectPrimaryEdgeIndexesLegacy`, `representativeEdgeScoreLegacy`). 섹터 정보가 없을 때의 단순 배치는 `sectored` 플래그로 그대로 둔다(`buildEvenLayerAngles`). 상태 줄의 "대표 v2"도 뺐다. `?rg-traversal=dfs`는 남긴다(상태 줄에 BFS/DFS로 보이는 탐색 순서). `build-profile.ts`의 `defaultSelection`·`enabledKeywords`·`withKeyword`·`singleToggleProfiles`(앱은 `keyword-selection.ts`를 쓴다. 테스트는 그룹 파싱만 확인하도록 고쳤다), 읽히지 않던 `projectIndexSource`, 다른 파일이 쓰지 않던 export 24개와 그 때문에 남은 지역 선언(`tsc --noUnusedLocals`로 src 0건)을 지웠다. 사용자 텍스트의 내부 용어("청크 로딩", "Index v5")를 바꿨다. 남긴 것: `seo-route-policy`의 `/viewer-v2/`(지운 옛 주소를 sitemap·색인에서 막는 목록), `blockMap`(ShaderLab 블록 경계로 쓰임). 확인: `pnpm verify`, `test:core` 86개, 브라우저 그래프 페이지
- [x] 검사·검증 로직 정리(사용자 요청 2026-12-02) — `68b82adf`. 지운 것: `check:no-v1-runtime`(옛 v1 뷰어 잔재 검사, `check:runtime`에서도 뺐다. 6개 검사), 어느 도구도 불러오지 않던 `tools/_lib/hlsl-intrinsics.mjs`(뷰어의 `language/hlsl-intrinsics.ts`와 겹친 목록), 옛 기록 `tools/checks/oracle/baseline-v2.json`·`result-core-all.json`과 `thresholds.json`의 `baselineV2`(수치는 LOG에 남아 있다). 남긴 것: verify 밖 단독 검사(`check:keywords`·`unity-defines`·`host-bridge`·`perf-core`·`core-preprocess`·`oracle`·`environment-oracle`)는 모두 돌려 보니 지금 코드에서 통과하고 각자 다른 것을 잡는다. `review:sample`은 사람 작업(판정 열 채우기)이 남아 있어 둔다. SEO 검사의 옛 주소 301·잔재 검사는 검색 결과에 남은 주소를 지키므로 둔다. 확인: `check:runtime`, `check:oracle`, `check:environment-oracle`
- [x] 정크 파일·폴더 — `7bcbffc3`. `book/public` → `public/`(책 사이트 시절 이름. Astro 기본값이라 `publicDir` 설정을 뺐다. 색인은 `public/generated/v5/`). git에 잘못 올라가 있던 `.npm-cache/`(16개)와 `output/`(서버 로그·pid·크래시 덤프·옛 스크린샷 9개)를 빼고 `/output/`을 무시 목록에 넣었다. 로컬에서도 지웠다: `output/`, `.npm-cache/`, `.cache/npm`, 남은 vite 캐시 5개(`.cache/vite-site-seo-*`), 빈 `.agents/`, `.playwright-cli/`, 라우트 빈 폴더 `ide/files/[package]`(4개 언어). SEO 검사가 보던 없는 폴더 `docs/runbooks`를 `docs/guides`로. 남긴 것: `PackageLoader/`(사람 작업 목록에 선택 삭제로 있다), `.pnpm-store`, `.astro`, `.node-version`·`.nvmrc`(Cloudflare와 nvm이 각자 읽는다). `.tmp-*` 잔여물은 없었다. 확인: `pnpm verify`(색인 재생성 포함), `dist/`에 `_headers`·`_redirects`·이미지가 들어간다
- [x] 문서 싱크 — `26cd2b92`. 지운 문서: 끝난 보조 계획 `PREPROCESS_PANEL_UI_PLAN.md`(R6)·`SETTINGS_OPTIONS_REVIEW_PLAN.md`(R5), 끝난 검토 `keyword-presets-2026-11-25`·`runtime-check-2026-11-25`·`settings-options-2026-11-27`(내용은 기록 문서 §9에 있다). 남긴 검토: `unity-injected-defines`·`urp-settings-keywords`(코드 주석이 근거로 가리킨다), `rendering-environment-oracle`(기준값과 다시 돌리는 명령), `definition-sample`(사람 작업이 남음). 고친 문서: README(화면 경로 표, 분석 구조에서 v2 워커 설명 제거), 그래프 명세(데이터 출처는 Index v5 manifest, 없는 runbook 링크·URL 옵션 정리), 사이트 카운터 명세(없는 `DocsLayout.astro`·`src/lib/i18n-text.ts`·`ui/layout.ts` 대신 실제 파일), 패키지 갱신 가이드(옛 생성기 문제 해결 행 제거, Unity 실측 3종 다시 뽑기, 버전에 묶인 값 목록), 검증 명령 안내(`check:unity-defines`·`check:environment-oracle` 추가), 기록 문서 머리에 지운 파일 목록. 워크스페이스 템플릿 문구 "Unity 6.5 / URP 17.5"(패키지는 17.6)를 "Unity 6 / URP 17"로 바꿔 패키지를 올릴 때 고칠 곳에서 뺐다. 확인: `tsc`, `check:runtime`, `check:seo-indexability`

V2 이름 정리와 Monaco 객체 타입:
- [x] 이름 정리 — `99b44a41`. `ViewerV2*` 타입·함수 → `Viewer*`, CSS 클래스 `.shader-viewer-v2-*` → `.shader-ide-*`, `src/styles/shader-viewer-v2.css` → `shader-ide.css`, CSS 변수 `--svv2-*` → `--ide-*`, data 속성 `data-svv2-*`·`data-shader-viewer-v2-root` → `data-ide-*`·`data-shader-ide-root`, 루트 수식 클래스 `--v2` → `--ide`, 로그 접두사·Monaco owner `shader-viewer-v2` → `shader-ide`, 테마 `shader-v2-dark` → `shader-ide-dark`, 모델 URI `inmemory://shader-ide/`, 디버그 전역 `__SHADER_IDE_RUNTIME_TRACE__`와 `?ideTrace=1`, 빠른 시작 탭 id `__quick_start__`, 새 헤더 템플릿의 include guard 접두사 `SVV2_` 제거. 쓰이지 않던 옛 v2 데이터 모델 타입 17개를 `types.ts`에서 지웠다(373 → 192줄). 저장 키(`shader-viewer-v2.*`, `shader-viewer-v2:`)와 IndexedDB 이름은 사용자 데이터라 그대로다. 확인: `tsc`, `pnpm verify` 7개, 브라우저(Lit.shader·StencilDeferred.shader: 옛 이름 요소 0, CSS 변수 적용, 분석기 패널)
- [x] 편집기·모델 `any`를 monaco-editor 0.58 타입으로 — `dc6e875d`. `runtime-state-types.ts`에 `MonacoEditor`·`MonacoModel`·`MonacoPosition`·`MonacoUri`를 두고 `state.editor`, `modelState.byFileId`, `model-registry.ts`, `model-lifecycle-controller.ts`, `strict-navigation-controller.ts`, `workspace-runtime-controller.ts`에 썼다. 언어 provider 콜백은 `monaco.languages.register*`의 문맥 타입을 그대로 받는다(주석 제거). 남은 캐스트는 Monaco 비공개 API 두 곳(`_commandService`, `setHiddenAreas`)뿐이고, 둘 다 좁은 타입과 주석이 있다. `routing-help-docs.ts` JSON은 `unknown`으로 받아 좁혀 읽고, `document.fonts`·`MediaQueryList.addListener`는 캐스트 없이 쓴다. `bootstrap/` 아래 `any` 0곳. 확인: `tsc`, `pnpm verify` 7개, 브라우저(Lit.shader 열기·의미 토큰, 콘솔 오류 없음)

#### R9. 지원 언어 10개로 확장과 i18n 검수 (사용자 요청, 2026-11-27)
- **구조 원칙(사용자 요청 2026-12-02)**: R9와 그 전의 i18n 작업(S1 등)은 나중에 10개 언어 모두를 동등하게(UI와 문서 모두) 지원하도록 넓힐 수 있는 구조로 한다. 언어 목록은 한 곳에서 정하고, 언어별 콘텐츠가 없으면 영어로 돌아가는 규칙을 코드 한 곳에 두며, 언어 추가가 "목록에 코드 넣기 + 번역 파일 추가"로 끝나야 한다. ko·en을 특별 취급하는 분기를 새로 만들지 않는다
- 목표 언어: 한국어, English, 简体中文, 繁體中文, 日本語, Русский, Français, Español, Português (Brasil), Deutsch
- 시작 시점(2026-12-02): `SUPPORTED_LOCALE_CODES = ["ko", "en", "zh", "ja"]`(언어 목록은 이 한 곳, S1). 뷰어 텍스트는 ko·en 507키, zh·ja 221키(나머지는 영어로 보인다). 도움말 문서는 4개 언어 모두 10편(S1)
- 조사(2026-12-02, R9 시작): 언어를 나열하는 곳이 `locale-codes.mjs` 말고도 10곳 넘게 흩어져 있다. 경로 접두어(`locale-routing.ts` `LOCALE_PREFIX`), 별칭(`locale-core.ts` `normalizeLocaleCode`), html lang·og locale(`seo.ts`, `check-seo-indexability.mjs`), 언어 선택 목록(`workbench-pages-surface.ts` `syncLanguageSelector`), 언어별 경로 dataset 20개(`IdeLayout.astro` `data-route-<언어>-<페이지>` ↔ `bootstrap/routing-locale.ts`), 언어별 페이지 사본(`src/pages/{en,zh,ja}/` 6개씩), 언어별 문구 표(`i18n-text-<언어>.ts`, 그래프 `reference-graph/i18n.ts`, `ide-noscript-i18n.ts`, `ide-seo.ts`, `IdeLayout.astro` `seoScaffoldTextByLocale`, `help-docs.ts` 절 이름). 클라이언트는 뷰어 문구 4개 언어를 모두 번들한다(R9-0c에서 언어마다 청크로)
- 구조 먼저(R9-0, 번역 전에 한다. 언어 추가 = 레지스트리 항목 + 번역 폴더 + 도움말 폴더)
  - a. 언어 레지스트리: `src/lib/locale-codes.mjs`의 `LOCALES` 한 표에 code·경로 접두어·htmlLang(hreflang)·ogLocale·자기 이름·별칭. 위의 접두어·별칭·seo·검사·선택 목록은 여기서 만든다. 경로 맵은 dataset 하나(`data-locale-routes`, JSON)
  - b. 페이지: `src/pages/{en,zh,ja}/…` 사본을 `src/pages/[locale]/…`(기본 언어를 뺀 `getStaticPaths`)로
  - c. 번역 파일: `src/i18n/<code>/ui.ts`(런타임: 뷰어·그래프·도움말 절 이름)와 `site.ts`(빌드 때만: SEO 설명, noscript, 레이아웃 스캐폴드). 영어만 완전하고 나머지는 부분. 영어로 돌아가는 규칙은 함수 하나. 클라이언트는 영어와 자기 언어 ui만 불러온다(10개 언어를 모두 번들하지 않게)
- 진행(사용자 승인 2026-12-02: 위 설계, 단계마다 커밋)
  - [x] R9-0a 언어 레지스트리 — `b0edc7a9`. `LOCALES`(code·prefix·htmlLang·ogLocale·nativeName·aliases), `getLocaleInfo`, `FALLBACK_LOCALE_CODE = "en"`. 여기서 만든다: `normalizeLocaleCode`(별칭), 경로 접두어(`locale-routing.ts`, `ide-route-config.mjs`), html lang·og(`seo.ts`), SEO 검사의 기대값, 언어 메뉴(문구 키 `language.ko/en/zh/ja` 삭제). 경로 dataset 20개 → `data-locale-routes` JSON 하나. 확인: `tsc`, `check:runtime`, `build` + `check:site`, 브라우저 언어 메뉴(en → ja 이동)
  - [x] R9-0b 페이지 `[locale]` 동적 경로 — `5e6af2fa`. `src/pages/{en,zh,ja}/` 사본 18개 → `src/pages/[locale]/` 6개, `getStaticPaths = prefixedLocalePaths`(`src/lib/locale-pages.ts`, 접두어가 있는 언어마다 한 장. 경로 인자는 접두어, 페이지는 코드를 받는다). 확인: `build`(en 출력 목록 그대로), `check:site`
  - [x] 중국어 코드를 지역 기준으로(사용자 결정 2026-12-02) — `a05890af`. 간체 `zh` → `zh-cn`(`/zh-cn/`, lang `zh-CN`, og `zh_CN`), 번체는 R9-2에서 `zh-tw`(`/zh-tw/`, lang `zh-TW`, og `zh_TW`). 도움말 폴더 `content/zh` → `content/zh-cn`. 호환 유지 없이 바꾼다(사용자 결정): 옛 `/zh/*` 리다이렉트를 두지 않고, 옛 값을 받던 레지스트리 `aliases` 칸도 지웠다(언어 값은 빌드가 넣는 `data-locale`·`<html lang>`뿐이고, 소문자로 바꾸면 코드와 같다). 주소 접두어를 코드로 짐작하던 곳(`seo-route-policy`, sitemap, SEO 검사, 도움말 스크린샷 도구)도 레지스트리의 `prefix`로, hreflang은 코드 대신 `htmlLang`(`zh-CN`)으로 바꿨다(페이지·sitemap·검사). 확인: `tsc`, `build` + `check:site`, `check:runtime`, `test:core`
  - [x] R9-0c 번역 파일(`src/i18n/<code>/ui.ts`·`site.ts`)과 언어별 로딩. 세 커밋으로 나눴다
    - [x] 뷰어 문구 — `cdd9efe6`. `src/scripts/shader-ide/i18n-text-<언어>.ts` → `src/i18n/<code>/ui.ts`의 `VIEWER_TEXT`. 영어만 완전한 표(키를 정한다), 나머지는 `ViewerTextTable`(`Partial`, `src/i18n/types.ts`)이고 zh-cn·ja가 영어를 펼쳐 넣던 것을 지웠다(빠진 키는 `getViewerText`가 영어로). 확인: `tsc`, `build` + `check:site`, `check:runtime`, `test:core`
    - [x] 그래프와 빌드 때 문구 — `66b85370`. 그래프 문구 → `ui.ts`의 `GRAPH_TEXT`. 빌드 때만 쓰는 네 표(SEO 설명 `ide-seo.ts`, noscript `ide-noscript-i18n.ts`, 크롤러 스캐폴드 `IdeLayout.astro`, 도움말 절 이름 `help-docs.ts`) → `site.ts`의 `SITE_TEXT`(묶음 4개: `seoDescriptions`·`noscript`·`scaffold`·`helpSections`). 도움말 절 이름은 빌드 때 카탈로그 JSON에 들어가므로 설계의 ui가 아니라 site에 뒀다. 영어 대체는 `getSiteText`(`src/i18n/site.ts`, 항목 단위) 하나, 자리표시자 채우기는 `fillTextParams`(`src/i18n/text.ts`, 뷰어·그래프 공용). noscript 대표 파일 목록만 `src/lib/ide-noscript.ts`에 남겼다. 확인: `tsc`, `build`(zh-cn 문서·ja 홈 HTML과 ja 도움말 JSON이 바꾸기 전과 같음), `check:site`, `check:runtime`, `test:core`
    - [x] 언어별 로딩 — `5c9c493c`. `src/i18n/ui.ts`: 영어 ui는 본 번들, 나머지는 `UI_LOADERS`(`Record<LocaleCode, …>`라 폴더가 빠지면 타입 오류)의 동적 import로 언어마다 청크 하나. `mountShaderIde`와 그래프 `bootstrapRoot`가 마운트 전에 `loadUiText`를 기다리고, 청크를 못 받으면 영어로 보인다. 빌드 결과: ko 52KB·ja 29KB·zh-cn 23KB 청크가 따로, 본 번들에는 영어만. 확인: `tsc`, `build`, `check:site`, `check:runtime`, `test:core`, 브라우저(ko 홈·zh-cn 워크스페이스·ja 그래프가 자기 언어 청크만 받아 자기 언어로, en은 청크 없음, 콘솔 오류는 예상된 `/api/site-counter` 404뿐)
  - [x] R9-1 `check:i18n` — `2a4c6c1b`. `tools/checks/check-i18n.mjs`(`check:runtime` 묶음에도 넣었다). 실패: 레지스트리와 언어 폴더 불일치(`src/i18n/<code>/`, 도움말 `content/<code>/`), 영어에 없는 키·묶음·문서, 빈 값, `{자리표시자}` 이름 불일치, 도움말의 `section`·`order`가 영어와 다름·빈 `title`/`summary`·없는 `/images/` 경로. 빠진 항목은 실패가 아니라 개수로 알린다(지금 ko 0, zh-cn 286, ja 286). 같은 키를 두 번 쓰는 실수는 `tsc`(TS1117)가 잡는다. 확인: 일부러 틀린 값 6종을 넣어 모두 잡히는지 본 뒤 되돌림, `check:runtime`
  - [x] R9-2 언어 6개 — `8af57572`. 레지스트리에 zh-tw(`/zh-tw/`, `zh-TW`, `zh_TW`)·ru·fr·es·pt-br(`/pt-br/`, `pt-BR`, `pt_BR`)·de를 더하고 `hreflang` 목록 칸을 만들었다(사용자 질문 2026-12-02: Google은 지역 코드와 ISO 15924 문자 코드를 모두 인식한다. 기준 값은 지역 코드). 같은 주소에 zh-cn은 `zh-CN`·`zh-Hans`·`zh-SG`, zh-tw는 `zh-TW`·`zh-Hant`·`zh-HK`(페이지·sitemap·SEO 검사). 새 언어의 `src/i18n/<code>/`는 빈 표(전부 영어로 보인다)이고, 도움말 폴더는 번역할 때 만든다(`check:i18n`은 도움말 폴더가 없어도 통과, 전부 영어로 센다). 페이지(언어마다 6장)와 도움말 카탈로그는 레지스트리에서 저절로 나온다. 확인: `tsc`, `build`, `check:site`(Cloudflare 한도 포함), `check:runtime`, `test:core`, `check:i18n`(빠진 항목 zh-cn·ja 286, 새 언어 645), 브라우저(언어 메뉴 10개, `/de/ide/docs/` 오류 없음)
  - [x] R9-3 용어집과 번역(언어마다 커밋), R9-4 도움말 문서, R9-5 브라우저 확인
    - [x] 용어집 `docs/guides/I18N_GLOSSARY.md` — `e59afedf`. 그대로 두는 말(제품·Unity 고유 이름, 코드 토큰, 자리표시자), 용어 21개 × 10개 언어, 문체(번체는 대만 표기, pt는 브라질 표기)
    - [x] ja 빠진 286키 — `9838ba6d`. 화면 문구 빠진 키 0
    - [x] zh-cn 빠진 286키 — `94d35fd4`. 화면 문구 빠진 키 0
    - [x] zh-tw 화면 문구 — `534a5836`. zh-cn을 대만 표기로 옮겼다(檔案·資料夾·程式碼·設定·載入·巨集·分頁·匯出/匯入·快速鍵·執行階段). 빠진 항목은 도움말 10편뿐
    - [x] ru 화면 문구 — `a6c05992`. 영어 원문에서 옮겼다(용어집: шейдер, ключевое слово, проход, рабочая область). 따옴표는 «», 개수 문구는 "файлов: {count}"처럼 써서 복수형 문제를 피했다. 빠진 항목은 도움말 10편뿐
    - [x] fr 화면 문구 — `88f51267`. 영어 원문에서 옮겼다(용어: shader, mot-clé, passe, espace de travail, préréglage. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 « », 개수 문구는 "Fichiers : {count}"처럼 써서 단수·복수 문제를 피했다. 분석기 탭 이름이 길어 패널 밖으로 넘치던 것을 고쳤다(탭 이름 줄바꿈 허용, 매크로 연결 칸을 패널 너비에 고정). 빠진 항목은 도움말 10편뿐. 확인: `tsc`, `check:i18n`(fr=10), `check:runtime`, `check:cf-pages-limits`, `build`, 브라우저(`/fr/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] es 화면 문구 — `cf646a62`. 영어 원문에서 옮겼다(용어: shader, palabra clave, pase, espacio de trabajo, preajuste. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 «», 개수 문구는 "Archivos: {count}"처럼 썼다. 빠진 항목은 도움말 10편뿐. 확인: `tsc`, `check:i18n`(es=10), `build`, 브라우저(`/es/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] pt-br 화면 문구 — `1f377bb8`. 영어 원문에서 브라질 표기로 옮겼다(용어: shader, palavra-chave, passe, espaço de trabalho, predefinição, arquivo, salvar. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 “ ”, 개수 문구는 "Arquivos: {count}"처럼 썼다. 빠진 항목은 도움말 10편뿐. 확인: `tsc`, `check:i18n`(pt-br=10), `build`, 브라우저(`/pt-br/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] de 화면 문구 — `c2963659`. 영어 원문에서 옮겼다(용어: Shader, Schlüsselwort, Pass, Arbeitsbereich, Voreinstellung, Einstellungen, Analyzer. 존칭 Sie. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 „ “, 개수 문구는 "Dateien: {count}"처럼 썼다. 긴 합성어 탭 이름은 두 줄로 감기고 패널 안에 들어간다. 빠진 항목은 도움말 10편뿐(새 6개 언어 모두 화면 문구 완료). 확인: `tsc`, `check:i18n`(de=10), `build`, 브라우저(`/de/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] R9-4 준비: 원문 도움말을 지금 화면과 맞춤 — `70e02c3c`. 번역 전에 en·ko·ja·zh-cn에서 7a에 지운 "상세 설정" 버튼 언급(getting-started·analyzer-keywords·display-settings·troubleshooting)을 빼고, analyzer-keywords의 구역 표를 지금 이름과 순서로 고쳤다(URP Asset / Renderer, GI / 프로브, 빠져 있던 Renderer Feature, 오브젝트 / 엔진 상태, 머티리얼, Unity Player 설정 등. 순서는 `HIGHLIGHT_MACRO_SECTION_ORDER`). "덮어쓰기 지우기" 위치를 합친 탭 이름으로, ja·zh-cn에 남은 영어 UI 이름(Current Shader Context, Reset Bridge, Enabled by, Add Macro)을 번역된 UI 문구로
    - [x] R9-4 zh-tw 도움말 10편 `921a573f`. 동기화한 zh-cn을 대만 표기로 옮기고(檔案·資料夾·程式碼·設定·巨集·分頁·匯出/匯入·快速鍵·滑鼠·預設·復原), 화면 이름은 zh-tw UI 문구(目前著色器內容, 複製到工作區, 重設橋接 등)와 맞췄다. 확인: `check:i18n`(zh-tw=0)
    - [x] R9-4 ru 도움말 10편 `72adb96a`. en을 옮기고, 화면 이름은 ru UI 문구(Анализатор, Копировать в рабочую область, Сбросить мост, Текущий контекст шейдера 등)와 맞췄다. Rendering / Lighting 같은 URP 검사기 이름과 프리셋·템플릿 이름은 Unity 화면과 같게 영어로 둔다. 확인: `check:i18n`(ru=0)
    - [x] R9-4 fr 도움말 10편 `13727c2a`. 화면 이름은 fr UI 문구(Analyseur, Affichage, Copier dans l'espace de travail, Réinitialiser le pont, Contexte du shader actuel 등)와 맞추고, 콜론 앞 공백 등 프랑스어 표기를 따른다. 확인: `check:i18n`(fr=0)
    - [x] R9-4 es 도움말 10편 `69bb4c75`. tú 말투, «» 따옴표, 화면 이름은 es UI 문구(Analizador, Ajustes de visualización, Copiar al espacio de trabajo, Restablecer puente, Contexto del shader actual 등). 확인: `check:i18n`(es=0)
    - [x] R9-4 pt-br 도움말 10편 `86df870d`. você 말투, “ ” 따옴표, 화면 이름은 pt-br UI 문구(Analisador, Configurações de exibição, Copiar para o espaço de trabalho, Redefinir ponte, Contexto do shader atual 등). 확인: `check:i18n`(pt-br=0)
    - [x] R9-4 de 도움말 10편 `5a9b450e`. Sie 존칭, „ “ 따옴표, 화면 이름은 de UI 문구(Analyzer, Anzeigeeinstellungen, In Arbeitsbereich kopieren, Brücke zurücksetzen, Aktueller Shader-Kontext 등). 확인: `check:i18n`(모든 언어 0)
    - [x] R9-5 언어별 확인과 마무리 점검 — `9e626250`. 확인: `tsc`, `check:runtime`, `build`(3,680쪽), `check:site`(Cloudflare 한도 포함), `check:seo-indexability`, 도움말 10편 × 9개 언어가 영어와 같은 front matter(`section`·`order`·`aliases`)·링크·제목 수·표 줄 수인지 스크립트로 대조, 브라우저(`/ru/`·`/fr/`·`/zh-tw/` 홈과 `/<언어>/ide/docs/`를 ru·fr·es·pt-br·de·zh-tw로 열어 `lang` 속성·번역 제목·가로 넘침 없음, 375px 폭 de 분석기 문서의 표는 자기 상자 안에서만 가로로 밀림, 콘솔 오류는 예상된 `/api/site-counter` 404뿐). 정리: fr·es·pt-br·de `ui.ts`에만 있던 단계 번호 머리 주석을 지웠다(규칙은 용어집에 있다). 용어집에 말투·따옴표와 도움말 규칙(front matter는 영어와 같게, 화면 이름은 그 언어 `ui.ts` 문구, 그대로 두는 URP 검사기 묶음·프리셋·템플릿 이름)을 적었다. 인수인계의 "문서 사이드바 머리는 zh·ja에서 영어" 줄은 이미 번역돼 지웠다. 페이지 `<title>`은 일부러 모든 언어에서 영어다(`ide-seo.ts`)
- 할 일
  1. 검수 먼저: 키 누락·빈 값·자리표시자(`{name}`) 불일치를 찾는 `check:i18n` 검사를 만든다. `src/i18n/<code>/ui.ts`(뷰어·그래프)와 `site.ts`(SEO·noscript·스캐폴드·도움말 절 이름) 모두
  2. 언어 코드와 주소: zh-tw·ru·fr·es·pt-BR·de 추가. 주소 접두어(`/zh-tw/` 등)와 hreflang, sitemap, 언어 선택 목록. 파일 페이지(3,500여 개)는 언어별로 늘리지 않는다(Cloudflare 파일 수 한도, `check:cf-pages-limits`)
  3. 번역: 뷰어 507키 × 6개 언어와 zh·ja의 빠진 286키. 용어집(Pass, 키워드, 셰이더, 호스트 등)을 먼저 정해 일관되게
  4. 문서(R8)를 10개 언어로. 번역이 없는 언어는 이미 영어 문서를 보인다(`help-docs.ts`)
  5. 검증: 언어마다 주요 화면을 브라우저로 열어 넘침·잘림을 확인한다

#### 사람 작업
- Search Console·Bing 등록과 sitemap 제출
- `npx wrangler login`, Cloudflare Pages의 git 자동 빌드 끄기(배포는 로컬 `pnpm deploy:pages`)
- (선택) 로컬 `PackageLoader/`(1.9GB, git 제외) 삭제. 쓰는 곳이 없다(§8 4)
- `docs/reviews/definition-sample-2026-11-21.md` 판정 열 채우기(§2.3.3)

### 인수인계 (2026-12-02 갱신)
- 현재 상태
  - Phase 0~7, 우선 작업 NC·PA, 점검 A~C, R1~R8·R10·R11, 워크스페이스 W1~W7이 끝났다(위 "끝낸 단계"). 남은 개발 작업은 위 "남은 작업"이다
  - 뷰어는 v2 워커·v2 데이터 없이 동작한다. 패키지 파일은 Index v5, 워크스페이스 파일은 새 코어 워커가 답한다
  - 워크스페이스는 IndexedDB(`state/workspace-store.ts` `WorkspaceStore`)에 파일 단위로 저장되고, 여러 탭은 revision과 `BroadcastChannel`로 서로 덮어쓰지 않고 합친다. 분석기는 메모리 상태를 동기로 읽는다
  - 소스 폴더는 `src/scripts/shader-ide`. 이름표, 저장 키, 그래프 실험 경로의 V2도 정리했다
  - 검증은 `pnpm verify` 하나로 돈다(약 3분, 7개 검사). 상황별 조합은 `docs/guides/VERIFICATION_COMMANDS.md`
  - 남은 확인: R1 배포본 응답 헤더(배포 뒤). W4 충돌 사본(같은 파일을 두 탭이 동시에 고침)은 fixture로만 확인했고, 브라우저에서는 번갈아 고치는 경우만 봤다
  - `navigator.storage.persist()`는 넣지 않았다(Firefox가 권한 창을 띄운다). 넣는다면 사용자가 무언가 저장할 때 한 번
  - 시작하기 화면의 주제 카드 목록은 `bootstrap/quick-start.ts` `TOPICS`(없는 경로는 빠진다)
- 작업 규칙과 주의
  - 큰 단계가 끝나면 마무리 점검(리팩터링·정리·규약)을 별도 커밋으로 한다(§9 머리말)
  - 새 기능은 파일 뷰 항목이나 `route()`를 거치는 질의로만 넣는다(§3.11.2 P6)
  - 브라우저 확인 기준은 §3.11.7 고정 기준선이다. 참조 검색 액션은 이 Monaco 빌드에 없다
  - 비활성 범위 장식은 `inlineClassName`(`shader-ide-inactive-branch-range`)을 쓴다. `className`만 보면 0줄로 잘못 센다
  - 브라우저 저장 키는 `shader-ide.*`, 이름공간은 `main`(`VIEWER_STORAGE_VERSION_DIR`). 워크스페이스는 IndexedDB `shader-ide.virtual-workspace:main`에 있다(localStorage에만 있던 워크스페이스는 처음 열 때 옮기고 지운다). 옛 `shader-viewer-v2` 데이터는 한 번 지운다
  - v5 색인(`public/generated/v5/`)은 git에 없다. `pnpm build`·`pnpm dev`가 입력이 바뀌었을 때만 만든다(약 36초, `tools/_lib/index-build.mjs`). 무조건 다시 만들려면 `node tools/ensure-index.mjs --force`
  - `pnpm deploy:pages`는 실제로 배포한다. 검증 목적으로 돌리지 않는다
- 코드 위치
  - 코어: `services/file-view.ts`(`fileViewFromIndexUnit`·`fileViewFromUnits`·`projectOccurrence`·`SEMANTIC_LEGEND`·`ROLE_CODE`), `unit/package-units.ts`(`PackageUnits.unitsFor`), `services/semantic-tokens.ts`
  - 워커 `worker/analysis-v5-worker.ts`: `fileView`(패키지 `packageUnitsFor`, 워크스페이스 `allUnits`), `keywordContext`
  - 브리지 `bootstrap/index-v5-bridge.ts`: 프로파일 `resolveProfile`·`profileKey`, 파일 뷰 `indexFileView`·`workerFileView`, 위치 질의 `definitionAt`·`referencesAt`·`hoverAt`·`outlineOf`
  - 메인 `bootstrap/file-view-controller.ts`, provider `bootstrap/monaco-provider-registry.ts`, 키워드 변경 `preprocess-analysis-controller.ts` `applyAnalysisProfileChange`
  - 좌측 패널: `ui/files-panel.ts`(코드 보기 목록), `ui/docs-sitemap.ts`, 워크스페이스 트리(`bootstrap/workspace-runtime-*`), 그리는 곳 `bootstrap/workbench-pages-surface.ts` `renderFilesList`
- 색인 행 형식
  - occurrence `[line, col, length, refIndex, role, mask?]`. 역할 코드는 코어 `ROLE_CODE`(`decl 0, read 1, write 2, call 3, type 4, use 5, condition 6, off 7`)
  - 마스크는 `encodeProfileMask`/`rowInProfile`(비트 0 = 기본 변형: 요청 키워드 없음, 그룹마다 첫 옵션. 비트 k = 단일 키워드 프로파일)
  - 색인 `inactive`(줄 범위)와 `inactiveSpans`(버려진 매크로 인자, `[startLine, startCol, endLine, endCol, macro, defFileId, defLine, emptyBody, otherLines]`)는 기본 프로파일 것만 있고, `.shader`는 모든 패스의 합이다
  - 꺼진 매크로의 선언 위치 표는 `macro-declarations.json`이다(§3.12.3)
- 브라우저 확인 방법
  - `astro preview`(포트 4323, `dist`를 서빙)라서 코드를 바꾸면 `pnpm build` 뒤에 새로 고친다
  - 줄별 대조: `monaco.editor.getEditors()[0].getModel()`에서 `tokenization.getLineTokens(n)`(시맨틱 색이 섞인 결과)와 `inlineClassName` 장식을 줄마다 비교한다
  - 재분석 비용: `performance.getEntriesByType('resource')`로 `analysis-v5-worker` URL을 찾아 새 Worker를 만들고 `{id, method: "fileView", fileId, keywords}`를 보내 시간을 잰다

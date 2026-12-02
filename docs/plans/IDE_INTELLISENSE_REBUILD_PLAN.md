---
title: Shader IDE 인텔리센스·하이라이트 재구축 계획
status: in-progress
created: 2026-11-21
updated: 2026-11-26
scope: src/analysis-core/**, src/scripts/shader-ide/**, src/pages/**, tools/build-index.mjs, tools/checks/**, book/public/generated/v5/**, docs/**
---

# Shader IDE 인텔리센스·하이라이트 재구축 계획

> 재구축의 기준 문서다. 설계(§2·§3·§6)와 남은 작업(§9)을 둔다.
> 끝난 단계의 상세 기록(계획 시점 진단, 제거 목록, 단계별 계획, 체크리스트·커밋·측정값)은 `IDE_INTELLISENSE_REBUILD_LOG.md`(기록 문서)로 옮겼다(2026-11-26). 절 번호는 두 문서가 같다.
> 관련 지침: Unity 셰이더 패키지 갱신 `docs/guides/UNITY_PACKAGE_UPDATE.md`, 검증·빌드 명령 `docs/guides/VERIFICATION_COMMANDS.md`.
> 진행 현황은 §9에 적는다. 새 작업의 체크리스트·커밋 해시는 §9에, 끝난 뒤의 상세 기록은 기록 문서 §9에 둔다.

## 0. 요약

- **문제(2026-11-21, v2)**: 정규식 줄 스캐너, 생성기와 워커의 서로 다른 파서, 자기 출력을 다시 읽는 생성기, 문자열 타입, 이름 기반 후보 병합, 매크로 미전개, 매크로 값을 보지 않는 분기 판정, 메인 스레드 조정 코드 약 9,400줄. 상세는 기록 문서 §0·§1
- **방향**: Node(생성기)와 브라우저(워커)가 같은 TypeScript 분석 코어를 쓴다. 전처리기(매크로 전개, 원본 위치 추적), 오류 허용 재귀 하강 HLSL 파서, 바인더, 타입 체커로 "빌드 프로파일"(활성 define 집합) 단위의 결정적 분석을 한다. 메인 스레드는 Monaco 어댑터 수준으로 줄인다
- **결과(2026-11-26)**: Phase 0~7과 우선 작업 NC·PA를 끝냈다
  - 분석 코어 `src/analysis-core`, 생성기 `tools/build-index.mjs` → Index v5(`book/public/generated/v5/`), 워크스페이스 분석 워커 `analysis-v5-worker`
  - v2 생성기·워커·생성 데이터·조정 코드를 지웠다
  - 파일·폴더·심볼 진입 페이지와 sitemap(§3.10)
  - 검증은 `pnpm verify` 하나(약 3분)
- **남은 것**: §9 "남은 작업과 우선순위"(R1~R7)와 사람 작업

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
| UI 동작 | **E2E 시나리오 또는 수동 확인** | Playwright로 파일 열기 → F12 → 참조 찾기 → 키워드 토글 → 비활성 표시 변화 등을 확인한다. 자동화 전에는 체크리스트로 수동 확인해도 된다 |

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
- 기본 선택은 Unity 규칙을 따른다: `multi_compile`은 첫 옵션, `shader_feature`는 끔(`_`). 플랫폼 기본값은 D3D11 데스크톱이다.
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

**1) 현재 상태 진단**

| # | 현재 | 문제 |
|---|---|---|
| S1 | 색인 대상은 `/`(IDE)와 `/ide/files/**` 파일 페이지(manifest 기준 279개)뿐이다 | 사용자는 파일명보다 **함수명**으로 검색한다. 함수·매크로·구조체 단위 페이지가 없어서 그런 검색어에 맞는 페이지가 없다 |
| S2 | 페이지의 H1과 설명이 `class="sr-only"` + `aria-hidden="true"` 섹션에 있다 (`src/layouts/IdeLayout.astro:473`) | 사용자에게는 안 보이고 크롤러에게만 주는 텍스트다. 숨긴 텍스트로 취급될 위험이 있고 가중치도 낮다 |
| S3 | 소스 전문은 접힌 `<details>` 패널에 있다 (`src/components/IdeFileSourcePanel.astro`) | 색인은 되지만 페이지의 주제가 "파일 전체"라 특정 함수 검색어에 약하다 |
| S4 | 클라이언트가 시작할 때 URL을 `/?file=<fileId>` 형태로 바꾼다 | 공유·북마크되는 URL이 쿼리 형태가 되어 canonical 경로와 어긋난다 |
| S5 | 인덱스 데이터의 중복·누락(기록 문서 §1.1) | SEO 페이지의 내용 품질이 분석 정확도에 그대로 묶인다. 재구축(Phase 1~4)이 선행 조건이다 |
| S6 | 같은 소스가 Unity 공개 GitHub 저장소에도 있다 | 원문만 보여주는 페이지는 경쟁력이 약하다. 차별점은 **해석 데이터**(타입, 오버로드, 사용처, variant 조건)다 |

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
- 소스의 문서 주석 자동 추출. **핵심 함수 상위 약 200개는 사람이 검수한 1~3문장 설명**을 추가한다. 이것이 가장 큰 차별점이다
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

**9) 경쟁 분석: 지금 누가 검색에 뜨는가** (2026-11-26 조사, 사용자 요청 "유니티 쉐이더 깃허브의 검색 노출을 이기거나 거의 그 수준")
- 조사 검색어: `GetMainLight`, `TransformObjectToHClip`, `UniversalFragmentPBR`, `SampleSH`, `"Unity-Technologies/Graphics" RealtimeLights.hlsl`, `InitializeStandardLitSurfaceData LitInput.hlsl`
- 상위 결과의 종류
  - Unity 공식 문서: docs.unity3d.com / docs.unity.com / docs.unity.cn의 "Use built-in shader methods" 페이지(lighting, transformations), SRP Core "built-in-shader-methods". 함수 이름, 시그니처 표, 1문장 설명, `#include` 경로를 산문으로 보여준다
  - 원문 미러: plastichub.unity.cn(Unity 중국 Gitea 미러, ScriptableRenderPipeline·BoatAttack의 `raw`/`src`), tangled.org·gin.g-node.org(누군가의 `Library/PackageCache` 원문). 원문 텍스트만 있는 페이지도 함수 이름 검색에 걸린다. 오래된 LWRP 버전까지 수십 개 커밋별 URL이 뜬다
  - gist(phi-lira 등), 블로그(qiita, juejin), 개인 저장소
  - **github.com/Unity-Technologies/Graphics의 파일 페이지는 조사한 검색어에서 한 번도 뜨지 않았다.** GitHub blob 페이지는 검색 결과에서 약하다. 따라서 실제 경쟁 상대는 GitHub가 아니라 공식 문서와 원문 미러다
  - **이 사이트의 예전 코드 페이지가 이미 색인되어 있다**: `clerin-learning-modern-unity-shaders.pages.dev/generated/urp-17.3.0/code/URP/ShaderLibrary/RealtimeLights.hlsl`("Shader Code Viewer: <URP>/ShaderLibrary/RealtimeLights.hlsl"). 이 경로는 지금 없으므로 404가 되어 쌓인 순위를 잃는다
- 부족한 점과 조치

| # | 부족한 점 | 조치 |
|---|---|---|
| G1 | 예전 코드 페이지 URL(`/generated/<버전>/code/URP|CORE/...`)이 404 | `_redirects` 301로 새 경로에 잇는다 — 새 경로 항목에서 함께 처리 |
| G2 | 파일 페이지 제목이 `Lighting.hlsl | Unity Shader Web IDE Source`뿐이라 "URP Lighting.hlsl", "ShaderLibrary Lighting.hlsl" 같은 검색어와 덜 맞는다 | 제목에 패키지·버전·폴더(`Lighting.hlsl — URP 17.6.0 ShaderLibrary source`), 설명에 패키지 이름(`com.unity.render-pipelines.universal`)·줄 수·심볼 수 — 새 경로 항목에서 함께 처리 |
| G3 | 공식 문서가 이기는 이유는 산문 설명과 시그니처 표다. 심볼 페이지는 아직 시그니처 한 줄과 사용 횟수뿐이다 | 심볼 페이지 보강(§3.10 4: 정의 코드 정적 렌더링, 문서 주석, 핵심 함수 설명). 문서가 다루지 않는 오버로드·사용처·정의 코드가 차별점이다 |
| G4 | 원문 미러는 원문 텍스트가 본문이다. 이 사이트의 파일 페이지는 원문이 접힌 `<details>`에 있다(S3) | 에디터 자리에 원문을 정적 렌더링(§3.10 2-2). Monaco가 같은 자리를 대체한다 |
| G5 | 빌트인 CGIncludes(`UnityCG.cginc` 등 57개)는 페이지가 없다. `UnityObjectToClipPos` 같은 빌트인 함수는 검색량이 많다 | 빌트인 파일·심볼 페이지(기록 문서 §9 Phase 7). 색인의 link-only 처리를 바꿔야 한다 |
| G6 | 도메인 신뢰도와 외부 링크: 공식 문서·Unity 미러의 도메인 권위는 이길 수 없다. 새 사이트는 외부 링크가 거의 없다 | 운영 작업(사람): Search Console·Bing에 sitemap 제출, 자체 도메인 검토, 저장소 README·포럼·블로그 글에서 링크. 코드로 할 수 있는 것은 아니므로 체크 항목으로만 둔다 |
| G7 | 미러는 오래된 버전(LWRP)과 여러 커밋을 모두 노출한다 | 지금은 한 버전만 색인한다. 여러 버전은 색인 크기와 중복 콘텐츠 문제가 있어 보류한다 |

### 3.11 시맨틱 토큰 재설계: 한 프로파일, 한 출처 선택, 한 파일 뷰 (2026-11-25 추가, 같은 날 개정)

사용자 보고(2026-11-25): `<URP>/Shaders/LitForwardPass.hlsl`에서 같은 `inputData`가 `#if` 안에서는 색이 없고 밖에서는 색이 있다. 원인을 추적하면서 시맨틱 토큰 경로와, 같은 결과를 쓰는 다른 기능(흐리기, hover, 정의, 참조, 아웃라인, 진단)까지 점검했다. 이 절은 그 결과와 새 구조다. 작업 단계는 기록 문서 §9 Phase 5 "ST"에 있다.

한 줄 요약: 지금은 기능마다 키워드 상태를 따로 읽고 출처(색인 또는 워커)를 따로 고른다. 그래서 같은 화면에 서로 다른 프로파일의 결과가 섞인다. 새 구조는 **프로파일을 한 값으로 정하고(§3.11.3), 출처 선택을 한 함수에 모으고(`route`), 파일 전체 결과를 한 묶음(파일 뷰)으로 한 번에 적용한다.** 정합성은 검사 스크립트와 고정 기준선으로 지킨다(§3.11.7).

#### 3.11.1 현황 진단 (실측)

| ID | 문제 | 근거 | 영향 |
|---|---|---|---|
| S1 | 결과마다 프로파일을 고르는 경로가 다르다. 시맨틱 토큰은 색인의 기본 프로파일(키워드 없음)만 읽는다. 비활성 범위·hover·정의는 선택 키워드로 워커가 다시 분석한다. 참조는 색인의 단일 키워드 근사(`rowInProfile`)를 쓴다 | `index-v5-bridge.ts`의 `indexSemanticTokens`(`client.unit(fileId)`, 선택 없음), `packageInactiveRanges`, `indexHover`·`indexDefinition`의 `hasSelectedKeywords()` 분기 | `LitForwardPass` + 프리셋 `lit-default`: 93·95행(`#if defined(_NORMALMAP)` 안)은 활성인데 색이 없고, 97행(`#else`)은 흐린데 색이 있다. 106·108행, 111·112·114행도 같은 식으로 어긋난다. 브라우저에서 줄별 토큰 색과 장식을 대조해 확인했다 |
| S2 | 토큰과 비활성 범위를 따로 요청하고 따로 적용한다. provider는 Monaco가 부를 때마다 묻고, 장식은 `preprocess-presentation-controller`가 따로 단다. §3.6 2("같은 unit 버전에서 한 번에")를 지키지 않는다 | `monaco-provider-registry.ts`, `preprocess-presentation-controller.ts` | 키워드를 바꾸면 둘이 서로 다른 시점에 바뀐다. 둘이 같은 프로파일인지 검사할 지점이 없어서 S1이 드러나지 않았다 |
| S3 | 토큰 행을 만드는 곳이 두 군데다. 생성기 `accumulate`는 역할 7종을 저장하고, 워커 `collectSemanticRows`는 역할을 0/1/5로 뭉갠다. 브리지는 워커 행을 가짜 `IndexUnit`으로 바꾼 뒤 다시 투영한다 | `tools/build-index.mjs`, `worker/analysis-v5-worker.ts`, `index-v5-bridge.ts` `encodeForLegend` | 같은 코드가 출처에 따라 다르게 칠해질 수 있다. 투영 규칙(D12)이 한 곳에 있지 않다. **ST1·ST2에서 해결** |
| S4 | 범례가 두 벌이다. 코어 `SEMANTIC_TOKEN_TYPES`에는 `method`가 있고, 뷰어 `SEMANTIC_TOKEN_LEGEND`에는 없는 대신 `namespace`·`keyword`·`string`·`number`가 있다. 브리지가 `method`를 `function`으로 바꾼다 | `services/semantic-tokens.ts`, `bootstrap/constants.ts` | 뷰어 범례의 종류 11개 중 실제로 나오는 것은 7개, modifier 5개 중 나오는 것은 `declaration` 하나다 |
| S5 | `inactive` modifier를 만드는 곳이 없다. "비활성 전처리 및 동작 흐리게 표시" 토글은 테마 규칙(`*.inactive`)만 바꾸므로 지금은 효과가 없다. v2는 비활성 구간의 식별자도 이름으로 해석해 종류별 색 + `inactive`로 칠했지만, 새 코어는 비활성 구간을 파싱하지 않아 그 안에 시맨틱 토큰이 없다 | `language/monaco-languages.ts` `createSemanticTokenColors`, `encodeForLegend`(declaration 비트만 씀) | 새 인텔리센스 전환으로 사라진 기능이다(회귀). §3.11.5에서 새 구조로 되살린다 |
| S6 | 호스트 선택(분석기 브리지 설정의 `hostShaderFileId`)이 새 코어에 전달되지 않는다. 워커는 색인에 적힌 기본 호스트만 쓴다 | `requestWorkspace` 페이로드(키워드만 실음), `PackageUnits.unitsFor`(색인 `context`만 씀) | 설정 화면의 호스트와 실제 분석 문맥이 다를 수 있다 |
| S7 | 함수형 매크로가 빈 전개로 바뀌면 인자의 토큰이 사라진다. 예: 255행 `SETUP_DEBUG_TEXTURE_DATA(inputData, …)`는 `DEBUG_DISPLAY`가 꺼지면 빈 정의(`Debugging3D.hlsl:389`)다 | 전개 결과에 인자가 없다 | clangd와 같은 동작이다. 결함으로 보지 않는다(§3.11.9 선택 개선) |
| S8 | 아웃라인·진단도 출처와 시점이 따로다. 패키지 아웃라인은 늘 색인의 기본 프로파일이고, 워크스페이스 진단은 별도 요청과 캐시(`lastDiagnostics`)로 토큰과 다른 시점에 바뀐다 | `monaco-provider-registry.ts` 문서 심볼, `editor-document-controller.applyDiagnosticsForFile` | 키워드를 바꿔도 `#if` 안 선언이 아웃라인에 그대로 남고, 편집 중 진단과 색이 잠깐 다른 버전일 수 있다 |

실측 비용(워커 재분석, 브라우저 캐시 있음): `LitForwardPass` 첫 요청 259ms(포함 소스 약 90개 로드 포함), 이후 다른 키워드 조합 약 50ms, 같은 조합 0ms(캐시). `Lit.shader` 전체 패스 463ms. 선택 프로파일의 정확한 결과를 런타임에 만들어도 §2.3.5 예산(패키지 파일 ≤ 500ms) 안이다. 그래서 색인에 프로파일별 결과를 더 쌓을 필요가 없다.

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

#### 3.11.8 완료 기준 (최종 완성도)

- **한 프로파일**: 어떤 키워드 조합·문맥을 골라도 색, 흐리기, 비활성 구간의 회색 토큰, 아웃라인, hover, 정의, 참조가 모두 같은 프로파일을 따른다. 기능마다 출처를 고르는 코드는 `resolveProfile().source` 하나뿐이다
- **한 번에 바뀐다**: 키워드를 바꾸면 이전 화면이 유지되다가 새 뷰로 한 번에 바뀐다. 토큰과 장식이 다른 프로파일인 순간이 없다(`file-view-applied` 이벤트 순서로 확인)
- **출처와 무관하다**: `check:file-view`(기본, `--profiles`)가 통과한다. 색인에서 그리든 재분석하든 같은 파일은 같은 색이다
- **회귀 없음**: v2에 있던 비활성 구간 색(`inactive`)과 그 토글이 다시 동작한다. 키워드 없음 상태의 `LitForwardPass` 93·95행 `inputData`가 `inactive` 파라미터 색으로 칠해진다. 비활성 범위 밖 `inactive` 토큰 0개. 토글을 끄면 회색이 사라지고 켜면 돌아온다
- **패키지와 워크스페이스가 같은 경로**: 차이는 편집 가능 여부와 진단뿐이다. 워크스페이스 파일은 편집 중 토큰·비활성 범위·진단이 같은 문서 버전에서 온다
- **범례 하나**: provider의 legend가 코어 `SEMANTIC_LEGEND`와 같다(재매핑 없음)
- **성능**: 패키지 파일 + 키워드 선택에서 첫 뷰 ≤ 500ms, 키워드 전환 ≤ 150ms(`.hlsl`), ≤ 600ms(`.shader` 전체 패스)
- **고정 기준선**(§3.11.7)이 모두 맞는다

#### 3.11.9 알려진 한계와 선택 개선 (ST 뒤로 미룸)

- 한계: 여러 키워드를 함께 켰을 때 **파일 밖 참조**는 색인의 단일 키워드 마스크 근사다(전체 패키지를 그 조합으로 재분석하지 않는다). 참조 결과에 "근사" 표시를 붙이는 것을 선택 개선으로 둔다
- modifier 보강: `defaultLibrary`(intrinsic 호출·객체 메서드, 바인더 `calls`의 `intrinsic: true`), `readonly`(const, cbuffer 상수)
- S7 매크로 인자 대체 해석: §3.12(NC2)로 옮겼다. 버려진 인자를 글자 단위 비활성 범위로 다룬다
- 색인에 프로파일별 비활성 범위 저장: 키워드 선택 상태에서도 첫 화면을 색인으로 즉시 그리려는 경우. 지금 재분석 비용으로는 필요 없다
- `.shader` 첫 뷰 시간: `Lit.shader` 첫 방문 806ms → NC3 측정 751ms(목표 500ms). 워커가 패키지 파일을 처음 적재하는 비용이다. 적재를 앞당기거나(페이지 유휴 시) 첫 뷰만 색인으로 먼저 그리는 방법이 있다
  - 결정(사용자, 2026-11-26): 751ms는 허용한다. 개선 작업은 하지 않는다. 크게 나빠지면(예: 1초 초과) 다시 본다
- 현재 프로파일 표시: 파일 상단 또는 상태 표시줄에 적용된 뷰의 프로파일과 출처(색인·분석)를 보여준다. 프로파일 UI(후순위 "전처리 우측 패널")에서 함께 한다

#### 3.11.10 지우는 것 (파괴적 수정 허용)

- [x] 워커: `semanticTokens`·`inactive`·`packageInactive` 메서드, `collectSemanticRows`, `packageInactiveCache`(ST2)
- [x] 코어: `IndexClient.semanticTokens`·`inactiveRanges`, `semanticTokensFromIndexUnit`(ST1)
- [x] 브리지(`index-v5-bridge.ts`): `indexSemanticTokens`, `indexInactiveRanges`, `packageInactiveRanges`, `workspaceSemanticTokens`, `workspaceInactiveRanges`, `encodeForLegend`(ST3)
- [x] 브리지: `hasSelectedKeywords`·`selectedKeywords` 분기(ST4)
- [x] 뷰어: `SEMANTIC_TOKEN_LEGEND`(`bootstrap/constants.ts`), `ViewerV2InactiveBranchRanges`, `preprocess-presentation-controller.ts`(FileViewController로 합침)(ST3)
- [x] 뷰어: 정확도 향상 모드(V3b-2e(2)를 흡수, ST5c에서 삭제)
- [x] 뷰어: 진단 별도 요청과 `lastDiagnostics`(ST6)
- `inactive` modifier와 "비활성 전처리 및 동작 흐리게 표시" 토글은 지우지 않고 §3.11.5로 되살린다

### 3.12 현재 프로파일에서 컴파일되지 않는 코드 표시, 우클릭 정리 (2026-11-26 추가, Phase 7보다 먼저)

사용자 보고(2026-11-26) 세 가지를 조사했다. 그중 둘은 원인이 같다. 현재 프로파일에서 컴파일되지 않는 코드가 **흐리게 보이지 않고 흰 글자로** 남는다. 비활성 `#if` 구간은 ST5에서 해결했다. 줄 단위가 아닌 두 경우가 남았다.

#### 3.12.1 현황 진단 (실측)

| ID | 문제 | 근거 | 영향 |
|---|---|---|---|
| N1 | 함수형 매크로가 쓰지 않는 인자가 흰 글자로 남는다(§3.11.1 S7) | `LitForwardPass.hlsl:204` `OUTPUT_SH4(…, output.vertexSH, output.probeOcclusion)`. `OUTPUT_SH4`는 `USE_APV_PROBE_OCCLUSION`이 정의됐을 때만 5번째 인자를 쓴다(`Lighting.hlsl:19-22`). 받는 필드 `probeOcclusion`도 같은 조건에서만 선언된다(`LitForwardPass.hlsl:64-66`). `USE_APV_PROBE_OCCLUSION`은 `PROBE_VOLUMES_L1/L2` 키워드와 `LIGHTMAP_SHADOW_MIXING/SHADOWS_SHADOWMASK` 키워드가 함께 켜져야 정의된다(`ProbeVolume.hlsl:91-95`). 브라우저 확인: 1~4번째 인자는 색이 있고, 5번째 인자 `output`·`probeOcclusion`은 흰색이다 | 활성 줄 안에서는 오타·오류와 구별되지 않는다. 단일 키워드 프로파일에는 이 키워드 조합이 없어서 색인 행(ST5b 출처 1)으로도 칠할 수 없다 |
| N2 | 꺼진 매크로 이름이 흰 글자다 | `#if defined(_NORMALMAP)`에서 `_NORMALMAP` 키워드가 꺼져 있으면 정의가 없다. 바인더는 이 사용을 `symbolId: null`, 역할 `condition`으로 기록한다(`bind/binder.ts:469`). 그런데 파일 뷰(`services/file-view.ts:71`)와 생성기(`tools/build-index.mjs`의 `macroOccurrences` 루프)가 `symbolId` 없는 행을 버린다 | 키워드를 켜면 매크로 색이고 끄면 흰색이다. "꺼져 있다"가 아니라 "모르는 이름"처럼 보인다. 꺼진 키워드에는 hover와 F12도 없다 |
| N3 | 우클릭하면 선택이 지워진다 | `bootstrap/monaco-editor-actions.ts:261-281`: 오른쪽 버튼 mousedown과 `onContextMenu`에서 `syncCursorToPosition`을 부른다. 이 함수는 선택을 커서 한 점으로 줄이고 `editor.focus()`를 부른다. Monaco의 `ContextMenuController._onContextMenu`가 이미 포커스를 주고, 클릭이 선택 밖일 때만 커서를 옮긴다 | 텍스트를 선택하고 우클릭하면 메뉴의 "Copy"가 빈 선택을 복사한다 |
| N4 | 호버가 떠 있을 때 우클릭 메뉴가 바로 사라진다(사용자 보고) | 앱 내 브라우저에서는 재현하지 못했다. 시도한 방법: 호버가 뜬 뒤 실제 마우스로 우클릭, 150ms 누른 뒤 떼기, 호버 로딩 중 우클릭. 세 경우 모두 메뉴가 유지됐다. Monaco 메뉴는 포커스를 잃으면 닫힌다. 우리 `onContextMenu`의 `editor.focus()`는 메뉴가 열리는 순간 실행된다. 측정에서는 우리 포커스가 먼저 실행되고 메뉴 포커스가 8ms 뒤에 실행돼 문제가 없었다. 순서가 뒤집히면 메뉴가 바로 닫힌다. 호버가 떠 있으면 Monaco가 메뉴를 열면서 `updateOptions({hover:{enabled:false}})`를 불러 실행 순서가 달라질 수 있다(추정) | 가장 유력한 원인은 N3와 같은 코드다 |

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
    - 글자 범위에 비활성 구간과 같은 장식 클래스(`shader-viewer-v2-inactive-branch-range`)를 단다. 흐리기 토글을 따른다.
    - 범위 안 식별자에는 비활성 구간 토큰(§3.11.5)과 같은 순서로 `inactive` 토큰을 만든다. 먼저 다른 프로파일의 색인 행을 보고, 그다음 이름으로 찾는다(파일 안에서 해석된 이름, 그다음 패키지 전역).
    - 예: `output`은 지역 변수, `probeOcclusion`은 패키지 필드로 칠한다.
  - **hover**: 범위 안에서는 "현재 프로파일에서 `OUTPUT_SH4`가 이 인자를 쓰지 않는다"를 보여 준다(NC6에서 효력 있는 정의 위치, 빈 본문, 같은 파일의 다른 정의를 덧붙였다, §3.12.6). 정의 이동은 이름으로 찾은 결과가 있을 때만 된다.
- **우클릭(N3, N4)**: `monaco-editor-actions.ts`에서 오른쪽 버튼 mousedown 분기와 `onContextMenu` 처리기를 지운다. Ctrl/Cmd+클릭 정의 이동은 그대로 둔다.

#### 3.12.4 완료 기준

- **우클릭**
  - 텍스트를 선택하고 우클릭해도 선택이 남고, 메뉴의 "Copy"가 그 텍스트를 복사한다.
  - 선택 밖을 우클릭하면 커서가 그 위치로 간다.
  - 호버가 떠 있을 때 우클릭해도 메뉴가 유지된다(사용자가 보고한 환경에서 사람이 확인).
- **`LitForwardPass` `lit-default`**
  - 204행 `output.probeOcclusion`이 흐리게 보이고, `output`·`probeOcclusion`에 `inactive` 토큰이 붙는다.
  - 흐리기 토글을 끄면 일반 색으로 돌아온다.
- **`baseline-none`**
  - `#if defined(_NORMALMAP)`의 `_NORMALMAP`이 `macro`+`disabled`로 칠해진다. hover는 "꺼짐"이고, F12는 `Lit.shader`의 pragma 줄로 간다.
  - `#ifdef USE_APV_PROBE_OCCLUSION`(64행)도 `macro`+`disabled`이고, F12는 `ProbeVolume.hlsl:93`으로 간다.
  - 어디에도 정의가 없는 이름은 흰색 그대로다.
- **검사**
  - `check:file-view` 기본·`--profiles` 불일치 0(새 행과 `inactiveSpans` 포함)
  - `check:index` 결정성
  - `test:core`에 N1·N2 단위 테스트
- **기준선**: 고정 기준선(§3.11.7)의 토큰 수가 바뀌므로 새 값을 기록한다. 비활성 줄 수(54/67)는 바뀌지 않는다. 성능 예산(§3.11.8)을 넘지 않는다.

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

#### 3.13.1 발견 경위

사용자 보고(2026-11-26): 워크스페이스에서 템플릿 0번(.hlsl, Core·Lighting include)으로 만든 파일에서 문제가 났다.
- 선언한 struct, 그 struct를 쓰는 파라미터, 필드에 하이라이트가 없었다.
- `surface.` 필드 자동완성이 나오지 않았다.
- 24행 `}`에만 `CORE_PARSE expected '}'` 경고가 떴다.

#### 3.13.2 원인

- **조건**: standalone .hlsl은 `SHADER_TARGET 45`로 분석되고, 선택한 키워드를 모두 정의한다. 기본 매크로 프리셋에 `INSTANCING_ON`이 있으므로 `UnityInstancing.hlsl`이 인스턴싱 경로를 켠다.
- **확장 결과**: 그 경로가 cbuffer 안에 익명 struct 멤버를 펼친다.
  ```hlsl
  cbuffer UnityInstancing_PerDraw0 { struct { float4x4 unity_ObjectToWorldArray; ... } unity_Builtins0Array[2]; };
  ```
- **파서 동작**: `parseCBuffer`는 멤버가 null이면 `recover()`를 부른다.
  1. `parseVarDecl`은 익명 struct를 정상으로 다 읽고도 null을 돌려준다.
  2. 그래서 오류가 없는데도 `recover()`가 실행된다.
  3. `recover()`는 `}` 앞에서 멈췄을 때 진전이 없으면 그 `}`를 삼킨다. 그 결과 cbuffer가 닫히지 않는다.
  4. unit의 나머지 선언(사용자 파일 포함)이 모두 cbuffer 멤버로 읽혔다.
- **측정**: 템플릿 파일의 파싱 오류가 606개였고, 파일 뷰 토큰은 37개에서 1개로 줄었다.
- **같은 원인의 다른 경우**:
  - `#pragma target` 3.5 이상이고 `multi_compile_instancing`이 있는 패스도 `INSTANCING_ON`에서 같다. 예: Lit.shader GBuffer 패스
  - 패키지 색인에서는 `INSTANCING_ON` 프로파일 분석 29개가 깨져 있었다
  - 런타임과 색인이 같은 파서를 쓰므로 `check:file-view`는 이를 잡지 못했다

#### 3.13.3 수정 (PA0)

- **파서**: cbuffer 멤버 자리의 `struct { ... } name;`를 `StructDecl`로 받는다(`CBufferDecl.members: Array<VarDecl | StructDecl>`). 멤버 파싱이 null을 돌려줄 때는 오류가 기록된 경우에만 `recover()`를 부른다.
- **`recover()`**: 감싸는 블록의 `}`에서 멈추면 그 `}`를 남긴다. 블록을 닫는 일은 그 블록의 파서가 한다.
- **바인더**: 익명 struct의 필드는 첫 선언자 이름으로 묶는다(`fileId#field:unity_Builtins0Array.unity_ObjectToWorldArray`).
  - 선언자의 타입은 그 struct다. 따라서 `unity_Builtins0Array[i].unity_ObjectToWorldArray`가 해석된다.
  - struct 뒤 선언자의 배열 차원도 타입에 넣는다.
- **생성기**: 분석마다 파싱 오류를 첫 오류 위치별로 모은다. 빌드마다 개수를 경고로 출력하고, `--parse-errors`로 위치 목록을 출력한다.
- **결과**:
  - 템플릿 파일: 오류 606 → 0, 토큰 1 → 37. 브라우저에서 하이라이트, `surface.` 필드 자동완성, 진단 0을 확인했다
  - 패키지 전체: 파싱 오류가 있는 분석이 456개(45곳)에서 429개(44곳)로 줄었다

#### 3.13.4 남은 파싱 오류 (2026-11-26 측정, 429개 분석, 44곳)

package code는 Unity에서 컴파일된다. 따라서 남은 오류는 모두 분석 쪽 빈틈이다. 한 곳의 오류가 뒤의 선언을 밀어낼 수 있으므로(§3.13.2) 차례로 줄인다.

| ID | 종류 | 대표 위치 | 영향 분석 수 | 방향 |
|---|---|---|---|---|
| PA1 | include 해석: 패키지 패스 unit이 Unity 내장 CGIncludes를 찾지 못한다 | `ParticlesInstancing.hlsl:50`이 include하는 `ShaderApiReflectionSupport.hlsl`(내장 CGIncludes에만 있다)이 해석되지 않는다. 그래서 75행 `UNITY_EXPORT_REFLECTION void ...`가 깨진다 | 289(파티클 셰이더 전 프로파일) | Unity처럼 include 경로 끝에 내장 CGIncludes 루트를 둔다. 워크스페이스 해석기의 대체 경로와 맞춘다 |
| PA2 | 파서: 네임스페이스로 한정된 타입의 지역 선언 | `SurfaceCache/Common.hlsl:144` `SphericalHarmonics::ScalarL2 output;`, `PathTracingCommon.hlsl:191` `UnifiedRT::HitGeomAttributes`, `TraceRayPathTracing.hlsl:11` 등 | 약 33 | 문장 안에서 `A::B` 다음에 이름이 오면 선언으로 본다. 네임스페이스 안 struct를 한정 이름으로도 타입 이름에 등록한다 |
| PA3 | 전처리기: `##`와 매크로 인자 | `GBufferOutput.hlsl:11` `SV_Target##idx`에 `GBUFFER_IDX_AFTER(idx)`가 인자로 들어간다 | 63 | FXC/DXC 전처리기의 실제 결과를 확인해 맞춘다. 표준 C는 `##` 피연산자 인자를 펼치지 않는다 |
| PA4 | 렉서: 파일 앞 BOM | `Vrs/Shaders/Vrs*.hlsl:1` | 6 | 소스를 읽을 때 BOM(U+FEFF)을 건너뛴다 |
| PA5 | 문맥 부족: 패키지 .shader의 CG 패스 | `FallbackShader.shader:18` 등 3개 셰이더 | 5 | 내장 CGIncludes 문맥을 확인한다(PA1 뒤에 다시 측정). 2026-11-26: `.cginc`도 펼치고 CGPROGRAM의 자동 include를 넣는다(사용자 결정) |
| PA6 | 문맥 부족: include 없이 쓰는 standalone 파일 | `*.cs.hlsl:9`(`CBUFFER_START`), `GlobalSamplers.hlsl:7`(`SAMPLER`), `CommonLighting.hlsl:21`(`real3`), `Stp.hlsl:988`, `ThreadingSM6Impl.hlsl:154` 등 | 1~2씩 | 파일마다 PA1~PA4 뒤에 다시 측정한다. 실제로 문맥이 없는 경우는 파서 결함이 아니므로 목록으로 남기고 오류 진단을 숨기지 않는다 |

- **목표**: PA1~PA4를 고친 뒤 패스 unit(.shader 패스)의 파싱 오류 0. 그다음 생성기가 패스 unit의 오류를 실패로 처리하게 해 회귀를 막는다.
- **검증**: `build:index --parse-errors`, `check:file-view` 기본·`--profiles`, `test:core`에 위치별 단위 테스트, 고정 기준선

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
Playwright로 주요 사용자 흐름을 시나리오로 고정한다: 파일 열기 → 정의 이동 → 참조 찾기 → 키워드 토글 → 비활성 표시 변화 → 워크스페이스 파일 생성·편집 → 공유 링크 → 그래프·인덱스 페이지.

---

## 7. 리스크와 대응

| 리스크 | 대응 |
|---|---|
| 매크로 전개 후 위치 매핑이 복잡하다 | origin 스택을 처음부터 토큰에 내장한다(D3). 전개 결과에서 원본 위치를 찾는 일반 함수를 Phase 1에 둔다 |
| 프로파일에 따라 분석 결과가 갈려 사용자가 헷갈린다 | 프로파일을 항상 UI에 노출한다. 비활성 분기도 hover로 "다른 프로파일에서 정의됨"을 안내한다 |
| 전체 패키지 분석 성능(생성 시간, 런타임 첫 분석) | include 단위 전처리 결과를 `(fileHash, 입력 define 집합)` 키로 캐시한다. 런타임은 패키지 파일을 생성 결과로 응답하고 열린 파일만 분석한다 |
| 재작성 기간 동안 기능 공백 | Phase 1~4는 기존 IDE를 건드리지 않고 별도 디렉터리에서 진행한다. Phase 5에서 한 번에 전환한다 |
| Cloudflare Pages 파일 수·크기 한도 | v5 청크 정책을 Phase 4에서 `check:cf-pages-limits`로 검증한다. `builds/` 누적을 금지한다(D11) |

---

## 8. 결정이 필요한 사항

1. ~~`/ide/files/**` 검색 엔진용 소스 페이지를 유지할지 여부~~ → §3.10에 따라 새 파일 경로로 옮긴다. 하위 호환은 깨도 되므로 검색 결과에 있는 예전 URL만 301 리다이렉트한다(2026-11-26)
2. ~~IDE 도움말 문서를 유지할지, 축소할지~~ → 유지한다. 문서는 en·ko·zh·ja 4개 언어로 쓰고, 그 밖의 언어(R9)는 UI만 번역하고 문서는 영어를 보인다. 스크린샷은 언어마다 찍지 않고 영어판 한 벌을 모든 언어가 함께 쓴다(2026-12-02, 작업 D1)
3. ~~지원할 Unity/URP 버전 범위~~ → 최신 버전 하나만 둔다. 새 LTS가 나오면 `UNITY_PACKAGE_UPDATE.md` 절차로 갈아타고, 여러 버전을 함께 두지 않는다. 지금은 Unity 6000.6.11f1. 명세에 남은 옛 버전 표기(17.6.0, 6000.6.8f1 등)를 최신으로 고친다(2026-12-02, 작업 D2)
4. ~~`PackageLoader/` fallback을 계속 쓸지~~ → 쓰지 않는다. 색인은 `Packages/`만 읽는다(이미 그렇다). 문서에서 fallback을 지우고, `rendering-environment.ts`의 주석은 값의 출처 기록으로만 둔다. 1.9GB 폴더 삭제는 사람 작업(2026-12-02, 작업 D3)
5. ~~사용자가 만든 `.shader`의 기본 프로파일 규칙~~ → 그룹마다 첫 키워드(Unity 기본 변형, 패키지 색인 D4와 같은 규칙). 첫 키워드가 `_`면 꺼진 상태다. 지금 구현을 확인하고 다르면 맞춘다(2026-12-02, 작업 D4)
6. ~~검색 색인 언어~~ → 파일·심볼 페이지는 영어 하나로 색인한다. 언어별 페이지는 IDE 주요 화면과 도움말 문서만 두고 hreflang으로 잇는다. 화면 UI 언어는 사용자가 고른 언어를 따른다(2026-12-02, 작업 D5)
7. 라이선스: Unity 패키지 소스 전문을 공개 웹에 게시하는 것이 Unity Companion License 조건에 맞는지 확인한다(현재도 게시 중인 기존 리스크). 내장 CGIncludes(`<BUILTIN>`) 소스도 포함한다. 사람 작업(§9)
8. ~~사이트 이름과 도메인 브랜딩~~ → 정식 이름은 "Unity Shader Web IDE" 하나. `site-config.ts`의 책 시절 이름을 바꾸고, 사이트 설명·제목 접미사·구조화 데이터·OG 카드를 이 이름에 맞게 다시 쓴다. 미리보기(OG) 이미지도 새로 만들어도 된다. 저장소 이름·도메인은 그대로(2026-12-02, 작업 D6)
9. ~~브라우저 자동화 도구(Playwright) 도입~~ → 들이지 않는다. 필요한 동작 확인은 기존 `tools/_lib/headless-chrome.mjs`를 넓혀 수동 실행 도구로 만들고 `pnpm verify`에는 넣지 않는다. Firefox·Safari 확인이 필요해지면 다시 본다(2026-12-02, 작업 D7)
10. 완전한 ShaderLab 파서: 나중에 고려한다. Properties 블록 호버·자동완성, 머티리얼 속성과 HLSL 변수 연결, render state 검사 같은 기능을 넣기로 할 때 시작한다(2026-12-02)

---

## 9. 진행 현황

작업 브랜치: `ide-rebuild/unity-6.6-packages`. 항목을 끝낼 때마다 체크하고 커밋 해시를 적는다.

**Phase 마무리 점검(2026-11-25부터)**: 큰 Phase의 기능 항목이 끝나면 다음 Phase로 넘어가기 전에 점검 항목을 따로 진행하고 별도 커밋으로 체크한다. 점검 내용: 리팩터링과 구조 개선, 임시 연결 코드·죽은 코드 정리, 로직 일관성(같은 규칙을 두 곳에서 다르게 구현하지 않았는지), 프로토콜 규약(워커 메시지·색인 데이터 형식·URL 규칙), 이름·코드 컨벤션.

### 끝낸 단계

| 단계 | 결과 | 기록 문서 §9 |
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
| 점검 A~C | 워크스페이스·Index·Graph가 새 분석 기반으로 동작(`docs/reviews/runtime-check-2026-11-25.md`). D1 자동화는 사람 결정 대기 | 점검 |
| 검증·빌드 속도 정리 | 전체 검증 약 17분 → 약 3분(`pnpm verify`) — `a3c0ebcb`, `34ec2f84`, `0c0a4164` | 검증·빌드 속도 정리 |
| `#define` 본문 속 매크로 이름 연결 | 전개되지 않는 본문의 매크로 이름 822곳 연결 — `e26a79e1` | 버그 |
| 계획 문서 정리 | 끝난 단계의 기록을 기록 문서로 옮김(1,802 → 998줄) — `6ff05a34` | — |

### 남은 작업과 우선순위 (2026-11-26 재정리)

**판단 기준**
1. 정확성: 틀린 결과를 보일 수 있는가
2. 체감: 모든 사용자가 매번 겪는가
3. 선행: 다른 작업의 전제인가
4. 크기

같은 화면을 고치는 작업은 묶어 한 번에 한다. 단계마다 커밋 하나, 마무리 점검은 따로 커밋한다(§9 머리말).

| 순서 | 작업 | 이유 | 크기 |
|---|---|---|---|
| 1 | R1 색인 캐시와 버전 정합성(폴더 이름 = 내용 해시) | 정확성. 배포 뒤 열려 있던 탭이 이전 manifest와 새 unit을 섞어 쓸 수 있다. 파일을 열 때마다 재검증 요청이 나간다 | 중간 |
| 2 | R2 진행 상태 표시 | 체감. 색인 첫 로드·파일 열기·분석 대기 중에 아무 표시가 없고, 색인을 못 받아도 조용히 실패한다 | 중간 |
| 3 | R3 패키지 표시 순서(URP → CORE → BUILTIN) | 작고 독립적이다. R4·R7이 이 순서를 쓴다 | 작음 |
| 4 | R4 좌측 파일 패널 정비(검색 필터 포함) | 체감이 가장 큰 화면 개선. R3 위에서 한다 | 중간~큼 |
| 5 | R7 상단 "파일" 탭(`/ide/files/` 링크)과 Index 재디자인 | 체감. Index는 따로 둔다(2026-11-27 결정) | 중간 |
| 6 | R5 설정 옵션 점검·재정비 | R6의 전제(패널에 남길 옵션을 정한다) | 중간 |
| 7 | R6 전처리(키워드) 우측 세로 패널 | R5 뒤. Phase 6 프로파일 UI 자리 | 큼 |
| 8 | R8 Documents 탭 재디자인과 문서 재작성 | 사용자 요청(2026-11-27). 문서가 지금 화면(R4~R7, R6 패널)과 맞지 않다 | 큼 |
| 9 | R9 지원 언어 10개로 확장과 i18n 검수 | 사용자 요청(2026-11-27). R8 문서를 다시 쓴 뒤에 번역한다 | 매우 큼 |
| 10 | R10 의존성 업데이트(Astro 5→7 등) | 사용자 요청(2026-11-27). 메이저 업데이트가 여럿 밀렸다. R9 전에 해 두면 번역 작업을 새 버전 위에서 한다 | 큼 |
| 11 | R11 렌더링 환경 설정(플랫폼·URP 에셋·엔진 설정)과 프리셋 점검. 먼저 Unity 주입 define 재검토 | 사용자 요청(2026-11-27, 설계 변경 2026-12-01). 프리셋 값이 실제 URP 설정과 맞는지, 주입 define이 다 모였는지 확인한 적이 없다 | 큼 |
| — | D1 브라우저 자동화 | 사람 결정 필요(Playwright 의존성) | — |
| 보류 | 완전한 ShaderLab 파서(Properties, Tags, render state) | Phase 2에서 남긴 항목. 지금 기능(패스·키워드 분석)에는 필요 없다. 필요해지면 한다 | — |

#### R1. 색인 캐시와 버전 정합성
- 현재(2026-11-26 확인)
  - 색인 폴더 이름이 `generated/v5/urp-17.6.0/`으로 패키지 버전에만 묶여 있다. 분석기·생성기가 바뀌어 내용이 달라져도 URL이 같다
  - 브라우저 영구 캐시(Cache Storage, IndexedDB, Service Worker)는 없다. 저장소에 `_headers`가 없어 Cloudflare Pages 기본 헤더(매 요청 재검증 + ETag)를 쓴다(배포본에서 확인할 것). 한 탭 안에서는 `IndexClient`와 워커가 받은 JSON을 메모리에 둔다
  - 결과
    - 갱신은 반영된다(재검증). 대신 unit·source를 열 때마다 왕복이 한 번 든다
    - 배포 직후 열려 있던 탭은 메모리의 이전 `manifest`·`search`와 새 `units/*.json`을 섞을 수 있다. 파일 번호·ref 번호가 달라지면 엉뚱한 위치를 가리킨다
    - 메인(`index-v5-bridge`)과 워커(`analysis-v5-worker`)가 `current.json`을 각자 읽어서 둘이 다른 버전을 볼 수도 있다
- 검토한 방식(2026-11-26)
  - 지금 그대로 + `no-cache`: 바꿀 것이 가장 적지만, 열 때마다 재검증 왕복이 들고 섞임 문제가 남는다
  - 파일마다 해시: 바뀐 파일만 다시 받지만, 파일 → 해시 표가 manifest를 키운다. 분석기나 패키지가 바뀌면 거의 모든 unit이 함께 바뀌어 이득이 작다
  - **폴더 이름을 내용 해시로 짓기(채택)**: 같은 URL은 늘 같은 내용이라 오래 캐시할 수 있다. 버전을 올릴 때 사람이 할 일이 없다
- 원칙
  - 버전 정보는 `manifest.json`(패키지 이름·버전·sha1, 에디터 버전) 한 곳에만 둔다. 폴더 이름은 주소일 뿐이고 코드가 해석하지 않는다
  - `v5`(`schema`)는 데이터 형식이 호환되지 않게 바뀔 때만 올린다. 패키지 갱신이나 분석기 수정과 무관하다
  - 배포본에는 현재 폴더 하나만 둔다(D11 누적 금지 유지)
- 계획
  1. 생성기 출력
     - 폴더 이름: `<URP 버전>-<해시 8자>`(예: `17.6.0-1a2b3c4d`). 앞의 버전은 사람이 알아보기 위한 것이다
     - 해시: **출력 내용**의 digest. 색인 입력 지문이 아니다. `check:index`가 바이트 결정성을 보장하므로, 결과가 같은 재생성은 같은 이름이 되어 사용자 캐시가 그대로 유효하다
     - 순서: 임시 폴더(`v5/.building/`)에 만들고 → digest 계산 → 이름 변경 → `current.json` 갱신 → 이전 폴더 삭제. 중간에 실패하면 이전 폴더와 `current.json`이 그대로 남는다
     - `--out`으로 따로 출력할 때는 지금처럼 그 폴더에 그대로 쓴다(이름 변경 없음)
  2. `current.json`
     - 형식: `{ "schema": 5, "root": "17.6.0-1a2b3c4d" }` 유지
     - 읽는 곳을 한 함수로 모은다. Node 쪽은 `src/lib/index-v5.mjs`, `tools/_lib/index-build.mjs`, `tools/checks/check-file-view.mjs`가 각자 파싱한다
  3. `book/public/_headers`
     - `/generated/v5/<root>/*`: `Cache-Control: public, max-age=31536000, immutable`
     - `/generated/v5/current.json`, `/symbol-pages.json`: `no-cache`
     - HTML 페이지는 Cloudflare 기본값을 둔다
  4. 탭 안 정합성
     - 메인(`index-v5-bridge`)이 처음 읽은 root를 워커(`analysis-v5-worker`)에 넘긴다. 워커는 `current.json`을 읽지 않는다. 둘 다 탭이 닫힐 때까지 그 root만 쓴다
     - 그 root의 파일이 404이면(새 배포로 지워짐) "새 버전이 배포되었습니다 — 새로 고침" 안내를 띄운다. 직전 폴더를 남겨 두는 방식은 파일 수가 두 배가 되므로 쓰지 않는다
  5. 폴더 이름을 정규식으로 해석하는 곳을 지운다: `symbol-pages.mjs`의 `packageVersion`(이름 끝 버전을 정규식으로 뽑음), `viewer-page.ts`의 버전 표시. 둘 다 `manifest`에서 읽는다
  6. 워크스페이스 저장 키 이름공간(`VIEWER_STORAGE_VERSION_DIR`)과는 별개다. 그대로 둔다
  7. 문서: `docs/guides/UNITY_PACKAGE_UPDATE.md`(폴더 이름을 신경 쓸 필요 없음), `docs/guides/VERIFICATION_COMMANDS.md`(색인 위치), §3.4
- 진행 (2026-11-26) — `0101bbd5`
  - [x] 1 생성기: `v5/.building/`에 만든 뒤 출력 digest로 `17.6.0-1d3e6756` 같은 이름으로 옮기고, `current.json`을 쓴 다음 다른 폴더를 지운다. 같은 입력으로 다시 만들어도 같은 이름이다(두 번 생성해 확인)
  - [x] 2 Node 쪽: `check-file-view`는 `currentIndexDir()`을 쓴다. 사이트 빌드는 `readIndexV5()`(`packageVersion` 추가)를 쓴다
  - [x] 3 `book/public/_headers`. `:root` 자리표시자로 `current.json`과 겹치지 않게 했다
  - [x] 4 워커는 `current.json`을 읽지 않고 메인이 보낸 `init`의 폴더를 쓴다. 메인·워커 어느 쪽이든 색인 파일이 404이면 상태 표시줄에 새로 고침 안내(`layout.status.indexOutdated`)를 낸다. 눈에 띄는 알림·버튼은 R2의 상태 영역에서 한다
  - [x] 5 `symbol-pages`·`viewer-page`·`/ide/files/`는 버전을 manifest에서 읽는다
  - [x] 7 §3.4 갱신
  - [ ] 배포본 응답 헤더 확인(사람 작업: 배포 뒤)
- 이후 확장: 여러 Unity 버전을 함께 지원하기로 하면(§8 3) `current.json`에 root를 여러 개 적는 형식으로 넓힌다. 지금은 하지 않는다
- 확인
  - 배포 전: Cloudflare Pages 기본 헤더를 배포본 응답에서 실제로 확인한다(지금 가정은 매 요청 재검증 + ETag)
  - 같은 입력으로 두 번 생성 → 같은 root 이름(`check:index`)
  - 분석기를 고쳐 출력이 바뀌면 → root 이름이 바뀐다
  - 배포본 두 번째 방문: unit·source 요청이 디스크 캐시로 응답(재검증 0건)
  - 열린 탭에서 root를 지우면 → 안내가 뜬다
  - `check:cf-pages-limits`: v5 폴더가 하나뿐이다

#### R2. 진행 상태 표시
- 현재(2026-11-26 확인)
  - 로딩 카드(`viewer/loading-status.ts`)는 키워드 재분석(`preprocess-analysis`)에만 쓴다. `project-symbols`·`legacy-default` 프리셋은 v2 흔적이다
  - 표시가 없는 대기
    - 색인 첫 로드: `current.json` → `manifest.json`(338KB) → `search.json`(985KB, Index 페이지), 워커의 `macro-declarations.json`(203KB)
    - 파일 열기: `units/<key>.json`, `sources/<key>.txt`
    - 워크스페이스 분석: Lit 수준 첫 분석 약 0.2초에 include 받기 시간이 더해진다
  - 색인을 받지 못하면 `getClient()`가 `null`을 돌려주고 조용히 끝난다. 사용자는 이유를 알 수 없다
- 계획
  1. 진행 중 작업 레지스트리 하나(`begin(id, label)` → `end(id)`)를 둔다. 색인 fetch와 워커 요청이 여기에 등록한다. 200ms보다 짧게 끝난 작업은 표시하지 않는다(깜박임 방지)
  2. 표시
     - 편집기 위쪽 얇은 진행 막대(진행률을 모를 때는 불확정)
     - 상태 표시줄 문구(예: "색인 불러오는 중 (2/4)", "분석 중: Lit.shader")
     - 큰 JSON은 `Content-Length`와 스트림 리더로 바이트 진행률을 보인다
  3. Index 페이지(검색 결과 영역)와 Graph에도 같은 표시를 쓴다
  4. 실패 표시: 색인·소스를 받지 못하면 상태 표시줄에 오류와 "다시 시도"를 보인다
  5. v2 프리셋(`project-symbols`, `legacy-default`)과 쓰이지 않는 상수를 지운다
  - 4개 언어 문구
- 진행 (2026-11-26) — `98be1fce`
  - [x] 1 `viewer/activity.ts`: `trackActivity(label, promise)`, 200ms 안에 끝나면 보이지 않는다
  - [x] 2 도구줄 오른쪽에 문구, 도구줄 아래 가장자리에 2px 불확정 막대(`prefers-reduced-motion`이면 멈춘 막대). 바이트 진행률은 하지 않았다(압축 응답은 `Content-Length`가 원본 크기와 달라 믿을 수 없다)
  - [x] 3 색인 파일 fetch(파일 색인·심볼 목록·분석 결과·소스)와 워커 분석 요청을 모두 `index-v5-bridge` 한 곳에서 등록한다. 그래서 Index·Graph 화면에도 같이 나온다
  - [x] 4 색인을 못 받으면 "다시 시도" 버튼이 있는 오류 문구. 실패한 `getClient()`를 캐시하지 않아 다시 시도가 실제로 다시 받는다. R1의 "새 버전" 안내도 같은 자리에 "새로 고침" 버튼으로 낸다
  - [x] 5 v2 프리셋(`project-symbols`, `legacy-default`)과 쓰이지 않는 로딩 카드 함수를 지웠다
  - [x] 4개 언어 문구
- 확인: 느린 네트워크(DevTools 제한)에서 표시가 나오고, 빠를 때는 깜박이지 않는다. 색인 경로를 일부러 404로 만들면 오류가 보인다

#### R3. 패키지 표시 순서
- 상단 "파일" 탭은 R7로 옮겼다(2026-11-26). `/ide/files/`로 가는 링크다(2026-11-27 결정)
- 패키지 순서
  - 현재: 맨 앞 범주가 fileId 알파벳순이다(`<BUILTIN>` → `<CORE>` → `<URP>` → `<URP_CONFIG>`). 좌측 목록 맨 위가 내장 `.cginc`다
  - 바꿀 것: 맨 앞 범주만 URP → URP_CONFIG → CORE → BUILTIN으로 둔다. 그 아래(폴더·파일)는 지금처럼 이름순이다. URP_CONFIG는 URP의 설정 파일 하나라 URP 바로 뒤에 둔다
  - 방법: `src/lib/`에 순서 상수와 비교 함수를 하나 두고 표시하는 곳이 모두 쓴다
    - 좌측 파일 목록(지금은 `manifest.files` 순서를 그대로 씀)
    - `/ide/files/`와 폴더 페이지(`ide-source-index.mjs` `getPackageFolders`)
    - Index 검색의 도메인 필터와 같은 점수 결과의 순서, Graph 파일 선택, 심볼 페이지 정의 목록
  - 색인 `manifest`의 파일 순서(`fileIndex`)는 바꾸지 않는다. 색인 형식과 결정성에 영향을 주고, 표시만의 문제다
- 확인: 좌측 목록·`/ide/files/`·폴더 페이지 첫 범주가 URP다. `check:site`
- 진행 (2026-11-26) — `0e431cbe`: `src/lib/package-order.mjs`(`PACKAGE_SCOPE_ORDER`, `comparePackageOrder`). 좌측 목록(`indexFileEntries`), `/ide/files/`·폴더 목록, Index 검색의 같은 점수 순서(`indexSearchEntries`), Graph 파일 목록, 심볼 페이지 정의 목록이 쓴다

#### R4. 좌측 파일 패널 정비
- 현재(2026-11-26, 1400×900에서 확인)
  - 코드 보기 화면의 목록은 전체 경로(`<CORE>/ShaderLibrary/API/D3D11.hlsl`) 521개를 한 줄씩 늘어놓은 평면 목록이다. 폴더 구조가 없다
  - 패널 폭 346px에 경로는 최대 563px이다. 줄바꿈 없이 잘리고 말줄임표도 없다
  - 지금 열린 파일이 목록에서 강조는 되지만 그 위치로 스크롤되지 않는다(D3D11.hlsl을 열어도 목록은 맨 위)
  - 같은 패널이 화면마다 다른 목록을 그린다
    - 코드 보기: 평면 목록
    - 작업 공간: 트리(`workspace-tree`)
    - 문서: 사이트맵(`docs-sitemap`)
    - 그래서 줄 높이·들여쓰기·아이콘·강조 방식이 화면마다 다르다
  - 제목 "Files"는 영어이고 부제 "생성 소스"·"퀵 스타트"는 한국어다. 글자 크기가 9.6~11px로 작은데 줄 높이는 37px로 성기다
  - 검색은 fileId·표시 경로에 대한 부분 문자열 일치뿐이다. 필터·결과 수·일치 부분 강조가 없다
- 계획
  1. 코드 보기 목록을 패키지 → 폴더 → 파일 트리로 바꾼다. 패키지 순서는 R3을 쓴다. 작업 공간 트리와 같은 트리 컴포넌트(줄 높이, 들여쓰기, 펼침 아이콘, 파일 종류 아이콘, 강조)를 쓴다. 문서 사이트맵도 같은 줄 스타일을 쓴다
  2. 열린 파일로 자동 펼침·스크롤한다. 긴 이름은 말줄임표 + 툴팁으로 처리한다
  3. 검색 필터
     - 패키지(URP / CORE / BUILTIN / URP_CONFIG) 칩
     - 파일 종류(`.shader`, `.hlsl`, `.cginc`, `.compute`) 칩
     - 검색어: 파일 이름 일치를 경로 일치보다 앞에 둔다. 일치 부분을 강조하고 결과 수를 보인다
     - 검색 중에는 트리 대신 결과 목록(경로를 흐리게 함께 표시)을 보인다
     - 필터 상태는 세션에 저장한다
  4. 머리 영역: 제목·부제를 같은 언어로 맞춘다. 퀵 스타트 항목은 목록 맨 위 고정 항목 하나로 줄인다. 글자 크기를 편집기 UI 기준(12~13px)으로 맞추고 줄 높이를 24~28px로 줄인다
  5. 키보드: ↑↓ 이동, Enter 열기, ←→ 접기·펼치기, `/`로 검색 포커스
- 확인: 1400px·1024px·모바일 폭 스크린샷 비교, 521개 파일 렌더 시간(트리 가상화가 필요한지), `check:runtime`의 목록 관련 검사, `check:ide-layout`
- R2의 상태 표시와 같은 시기에 하면 패널 머리의 상태 영역을 함께 정한다
- 진행 (2026-11-26) — `b6e9cc0a`, `cc17fbf3`(필터 접기·`check:runtime` 수정), `a688e83b`(아웃라인·폭 조절)
  - [x] 1 패키지 → 폴더 → 파일 트리(`ui/files-panel.ts`). 작업 공간 트리의 줄 요소(`buildTreeItemContent`, 펼침 아이콘)와 CSS를 그대로 써서 줄 높이·들여쓰기·아이콘·강조가 같다. 폴더가 파일보다 먼저, 이름순. 패키지 줄에 파일 수
  - [x] 2 열린 파일의 폴더를 펼치고 그 줄로 스크롤한다(파일이 바뀔 때만). 긴 이름은 말줄임표 + 툴팁
  - [x] 3 필터 칩(패키지 4개, 파일 종류 4개), 검색 순위(이름 일치 > 이름 앞부분 > 이름 포함 > 경로 포함), 일치 부분 강조, 결과 수, 결과 줄에 흐린 폴더 경로. 펼친 폴더·필터는 sessionStorage
  - [x] 4 제목·부제를 언어별로 맞췄다(ko "파일 / Unity 패키지 소스"). 퀵 스타트는 제목 없이 맨 위 항목 하나
  - [x] 5 키보드: ↑↓ 이동, ←→ 접기·펼치기(파일에서 ←는 상위 폴더), Enter 열기, 입력란 밖에서 `/`는 검색으로
  - [x] 필터 정리(사용자 의견: 그냥 얹어 놓은 느낌): 검색창 안 필터 버튼(켜진 필터 수 배지)으로 접고 펴는 패널. 제목 붙은 두 묶음, 필터 지우기. 열림 상태도 sessionStorage
  - [x] 묶음 검증: `pnpm verify`에서 `check:runtime`이 실패했다(TS fixture 실행기가 `package-order.mjs`를 복사하지 않음). 복사 목록에 넣어 통과. 나머지 단계(test:core, check:index 결정성, file-view --profiles, build, check:site) 통과
  - [x] 아웃라인 정리(사용자 요청): 종류 배지(f, M, S, v …, 종류별 색) + 이름 + 줄 번호, 파일 트리와 같은 줄 높이, 위쪽에 심볼 거르기 입력(파일을 바꿔도 글자 유지). 접기는 기존 버튼 그대로
  - [x] 가로 폭 조절(사용자 요청): 파일·아웃라인 패널 오른쪽 끝 핸들(`ui/panel-resize.ts`). 끌기, ←→ 키(16px), 두 번 클릭은 기본값. 폭은 localStorage. 접힌 패널과 980px 이하에서는 핸들을 숨긴다
  - [x] 사용자 요청(2026-12-01) 모바일 폭 — `3647d515`: 좁은 폭에서 상단 메뉴와 파일 탭이 잘렸다. 640px 이하는 상단 링크 줄 대신 현재 페이지 이름 버튼 하나(▾)를 두고, 누르면 모든 페이지가 목록으로 내려온다(밖을 누르거나 Esc, 링크를 고르면 닫힘). 넓은 화면은 링크 줄 그대로다(목록이 `display: contents`). GitHub 버튼은 외부 링크 아이콘을 뺐다. 파일 탭은 옆으로 스크롤하되 다시 그려도 스크롤 위치를 지키고, 활성 탭이 보이게 맞춘다. 980px 이하는 탭 줄 오른쪽 끝에 열린 탭 수 버튼을 고정하고, 누르면 열린 탭 목록(이름 + 폴더, 고르기·닫기)이 뜬다. 목록에서 탭을 닫아도 목록은 열려 있다. 인덱스 페이지는 그리드 열이 가장 긴 줄 폭(418px)으로 늘어나 390px 화면에서 잘렸다. 열을 `minmax(0, 1fr)`로 고정하고, 640px 이하에서 줄을 두 줄(이름 / 파일:줄)로 바꿨다. 편집기 배율은 코드 화면에서만 보이고, 좁은 화면의 다른 페이지는 빈 아래 줄을 접는다. 1440·768·390·375px에서 코드, 작업 공간, 그래프, 문서, 인덱스, 파일 페이지의 가로 넘침이 없음을 확인했다
  - [x] 1024px·모바일 폭 확인 — `3647d515`(1440·1024·768·390·375px)

#### R7. 상단 "파일" 탭과 Index 재디자인 (2026-11-26 추가, 2026-11-27 결정 반영)
- 결정(2026-11-27, 사용자)
  - 상단 "파일" 탭은 정적 목록 `/ide/files/`로 간다. IDE 안의 새 화면(`/ide/browse/`)은 만들지 않는다
  - Index를 파일 탭에 합치는 안은 취소한다. Index와 Files는 따로 둔다. `/ide/index/` 주소는 그대로다
  - Index 화면 디자인 개선은 그대로 한다
- 상단 탭: Shader Viewer, Workspaces, **Files**(`/ide/files/`로 가는 링크), Index, Graph, Documents
- Index 개선 전 상태(2026-11-26, 1400×900 `/ide/index/`)
  - 결과 하나가 129px 카드라 한 화면에 6개 남짓이다. 상위 420개만 그린다
  - 카드 하나에 같은 위치로 가는 컨트롤이 셋, 종류 배지가 둘이다
  - 종류 필터는 소문자 영어 원문 select 하나다. 패키지·파일 종류 필터가 없다
  - 편집기 전용 도구줄이 그대로 보이고 대부분 비활성이다
- Index 개선 항목
  1. 한 줄 행: 종류 배지 + 이름 + 시그니처·값(흐리게) + `파일:줄`. 행 전체가 정의로 이동, 심볼 페이지 링크는 hover·포커스 때만
  2. 상한 없이 스크롤에 따라 그리기
  3. 필터 칩: 패키지(URP, URP_CONFIG, CORE, BUILTIN, R3 순서), 파일 종류(`.shader`, `.hlsl`, `.cginc`, `.compute`), 심볼 종류(4개 언어)
  4. 순위: 정확히 일치 > 앞부분 일치 > 부분 일치, 같으면 원래 순서(패키지 순)
  5. 키보드: `/` 검색 포커스, ↑↓ 이동, Enter 열기
  6. 주소 상태 `?q=&kind=&pkg=&type=`. 검색을 링크로 공유할 수 있다
  7. 편집기 도구줄 숨기기
- 진행
  - [x] 1·2·7, 종류 이름 번역(`966e614e`, `2cbf4cd9`, `4d5d1e9c`)
  - [x] 상단 Files 탭: Workspaces 다음, `/ide/files/`로 가는 링크(`feature-nav.ts` `extraLinks`) — `87105a6d`
  - [x] 3 패키지·파일 종류 칩: 검색창 아래 한 줄, 여러 개 선택, 필터 지우기 링크 — `13a646f2`
  - [x] 5 키보드: Index 화면에서 `/`는 Index 검색으로, 검색창 ↓ → 첫 행, ↑↓ 행 이동, 첫 행 ↑ → 검색창 — `13a646f2`
  - [x] 6 주소 상태 `?q=&kind=&pkg=&type=`: 첫 렌더에 읽고(세션 복원보다 우선) replaceState로 맞춘다 — `13a646f2`
  - [x] 행 간격: 목록의 grid gap과 상속 줄 높이 때문에 45px이던 행 간격을 30px로 줄였다(`font: inherit`가 뒤에서 `line-height`를 덮던 것도 고침) — `13a646f2`, `ae46f49b`
- 확인: 1400px·1024px·모바일 폭 스크린샷, 전체 스크롤 프레임 저하 없음, 예시 검색어(`TransformObjectToHClip`, `Lit`, `SAMPLE_TEXTURE2D`) 첫 결과, `check:site`·`check:runtime`·`check:ide-layout`
  - 2026-11-27: `pnpm verify` 7단계 통과(`13a646f2` 기준). 1400·1024px 확인, 가로 넘침 없음. `TransformObjectToHClip`·`SAMPLE_TEXTURE2D` 첫 결과 정상. 모바일 폭은 아직
  - [x] 마무리 정리 — `ad7346de`: 쓰이지 않는 `renderSymbolIndexPage`, 420개 상한 상수, `maxItems`·`truncated`, `index.summary.truncated` 문구, 예전 카드용 CSS 9개 클래스(161줄)를 지웠다. 정리 뒤 `pnpm verify` 7단계 통과

#### R5. 설정 옵션 점검·재정비
- 계획 문서: `docs/plans/SETTINGS_OPTIONS_REVIEW_PLAN.md`
- 범위: 상세 설정의 모든 옵션. 동작, 새 코어 경로에 미치는 효과, 필요성, 저장 방식, 초기화 범위, 문구
- 가설
  - 정확도 향상 모드, 백그라운드 정밀 준비, 캐시 두 개, 디버그 우회 두 개는 v2 전용이라 제거 후보다
  - Host `.shader`·Pass 선택은 새 코어에 연결되지 않았다
- 순서: 동작 확인표(`docs/reviews/settings-options-<날짜>.md`) → 결정 → 숨김·합침·이전 → 코드 제거
- 진행 (2026-11-27)
  - [x] 동작 확인표 `docs/reviews/settings-options-2026-11-27.md` — `72e49f8c`. v2 전용 옵션은 v2 삭제 때 이미 사라졌다. Host·Pass는 새 코어에 연결되어 있다(가설이 틀렸다). 흐림 두 개 모두 효과 있음
  - [x] 효과 없는 "직접 HLSL 연결" 숨김, 디버그 문구("캐시 우회", "두 worker") 수정, 쓰이지 않는 `DEFINITION_NAV_DEBUG_STORAGE_KEY` 삭제 — `72e49f8c`
  - [x] 사용자 결정 반영 — `18f31318`: 흐림 두 개를 "비활성 코드 흐리게 표시" 하나로 합쳤다(키 `editor.dimInactive.v1`, 기본 켬, 옛 키 이전). Pass 선택의 "모든 프로그램" 항목을 뺐다
  - [x] 나머지(분석기 탭 옮기기, `manualExtraFileIds` 코드 삭제)는 R6에서 했다 — `e00168a8`(분석기 도구 보기), R6 정리 커밋(코드 삭제)

#### R6. 전처리(키워드) 우측 세로 패널
- 계획 문서: `docs/plans/PREPROCESS_PANEL_UI_PLAN.md`
- 키워드·분석 문맥 조작을 상세 설정 팝오버에서 편집기 오른쪽 패널(접기·폭 조절, 아이콘 레일)로 옮긴다
- 패널 내용
  - 현재 파일의 키워드는 그룹 단위로 보인다. 그룹당 하나만 고를 수 있다
  - 그 밖의 키워드 섹션은 접어 둔다
- Phase 6 "프로파일 UI(§3.7)"의 자리다. 따로 만들지 않고 이 패널로 한다. 좌측 패널(R4)과 같은 패널 규칙(머리 영역, 접기, 폭 조절)을 쓴다
- 사용자 요청(2026-11-27): 상세 설정의 분석기 기능을 IDE 오른쪽 패널로. 기본은 접어서 아이콘 하나로 두고, 누르면 열린다
- 진행
  - [x] 1단계 — 17e2f6d6: 편집 영역(main) 오른쪽 열에 분석기 패널(`data-svv2-analyzer-panel`). 시작할 때 설정 대화상자의 분석기 부분(Host·Pass·프리셋·키워드 목록·브리지 초기화)을 DOM째 옮긴다. 대화상자는 일반 옵션만 남고 탭 줄은 숨긴다. 접힘(기본) 2.5rem 아이콘(ScanSearch), 펼침 22rem. 열림 상태는 localStorage `shader-viewer-v2.layout.analyzerOpen.v1`. 코드 페이지에서만 보이고, 임베드에서는 없다. 980px 이하에서는 편집기 아래 행
  - [x] 사용자 피드백(2026-11-27) — 016dd24d: 키워드 목록을 한 줄 행(26px, 설명은 툴팁, 행 클릭으로 토글, 긴 이름은 말줄임)으로. 목록 높이를 화면에 맞춰 키우고(분석기 패널은 화면 높이 - 17rem, 대화상자는 70vh까지) 가로 넘침을 없앴다. 왼쪽 끝을 끌어 폭 조절(256~900px, 두 번 누르면 기본값, panel-resize.ts에 왼쪽 손잡이 추가)
  - [x] 사용자 피드백 2(2026-11-27) — efe32caa: 오른쪽을 도구 막대로. 맨 오른쪽 세로 막대(2.5rem)에 도구 버튼(분석기 ScanSearch, 표시 설정 SlidersHorizontal)을 두고, 누르면 옆 보기에 그 도구가 열리고 다시 누르면 접힌다(localStorage `shader-viewer-v2.layout.toolPanel.v1`). 도구는 설정 대화상자의 한 부분이며 DOM째 오간다: 대화상자가 그 탭을 보이는 동안에는 대화상자에, 아니면 패널에 있다(패널에는 안내 문구). 대화상자는 분석기·일반 두 탭을 다시 갖고 기본 탭은 분석기. 패널은 도구 막대·탭 줄 높이부터 시작해 머리·버튼이 왼쪽 패널과 같은 선에 선다
  - [x] 이중 스크롤의 원인: 대화상자용 규칙이 패널로 옮긴 노드에 그대로 남았다. 분석기 본문(overflow auto) 안에 탭 패널(`.highlight-settings-panel` overflow auto, 내용이 4px 넘쳐 스크롤 막대가 생김)과 키워드 목록(`max-height` + overflow auto)이 각각 스크롤을 가져 세 겹이었다. 개별 매크로 탭을 열면 내용이 본문보다 길어져 바깥과 안쪽이 함께 보였다. 이제 패널은 본문 하나, 대화상자는 탭 패널 하나만 스크롤하고, 키워드 검색 칸은 스크롤 상단에 붙는다(sticky)
  - [x] 아이콘 버튼 정렬: 패널 접기·도구 막대·도구 버튼을 같은 정사각형(1.56rem)으로 맞추고, 접힌 패널 머리의 위 여백(0.34→0.45rem), 도구 막대 여백(0.42→0.45rem)·줄 높이(상태 문구 28.9px가 줄을 키웠다)·왼쪽 묶음의 아래 여백을 고쳐 윗줄 버튼이 모두 같은 y(49.7px)에 선다. 파일 페이지는 아래 Full source 띠의 1px 테두리 때문에 문서가 901px가 되어 페이지 스크롤 막대가 생기고, IDE가 100vw라 오른쪽 15px가 막대 밑에 가려졌다. 띠 높이에 테두리를 포함하고 IDE 폭을 100%로 바꿨다
  - [x] 사용자 피드백 3(2026-11-27) — d980acaf: 상단 Files 탭을 맨 오른쪽(Documents 뒤)으로. 파일 페이지에서 소스 패널이 닫혀 있으면 페이지 스크롤을 막아(`:has`) 소수점 반올림으로 생기던 스크롤 막대를 없앴다. 왼쪽 패널 접기 버튼은 화살표 대신 패널을 나타내는 아이콘(FolderTree, ListTree)이고 열린 상태는 눌린 모양(aria-expanded). 도구 막대는 자기 폭으로 맞춘다(container query: 600px 아래 상태 문구, 440px 아래 상세 설정 글자, 330px 아래 임베드 버튼을 숨김). 좁은 화면(≤980px, `ui/narrow-layout.ts`): 파일 패널은 접힌 채 시작하고 파일·심볼을 고르면 다시 접힌다. 두 패널이 접히면 버튼이 도구 막대 왼쪽 끝에 들어가 행을 차지하지 않는다. 도구 막대는 한 줄, 상세 설정은 아이콘, 오른쪽 도구 패널은 없고(내용은 상세 설정 창에), 미니맵을 끄고, 확대 버튼은 편집기 위에 떠 있다. 640px 이하는 상단 바도 한 줄이고 상태 문구와 임베드 버튼을 숨긴다. 375×812에서 코드 영역이 약 115~770px
  - [x] 사용자 요청(2026-12-01) 왼쪽 아이콘 레일 — 62acddf0: 오른쪽 도구 막대처럼 왼쪽 끝 세로 막대(2.5rem, `data-svv2-side-rail`)에 파일(FolderTree, 첫째, 기본 열림)·아웃라인(ListTree) 버튼을 두고 누르면 패널이 열리고 다시 누르면 접힌다. 열린 패널의 버튼은 눌린 모양(`is-active`, 왼쪽 표시선, aria-expanded). 패널 머리의 접기 버튼과 2.5rem 접힌 띠 규칙은 지웠다. 셸은 `grid-template-areas: "rail files outline main"`이고 접힌 패널은 0 폭 트랙. Graph 페이지는 아웃라인 버튼을 숨긴다. 버튼 이름은 "파일 열기/닫기"처럼 페이지와 관계없이 같다. 좁은 화면(≤980px): 레일 버튼이 도구 막대 왼쪽 끝에 가로로 서고, 패널은 편집기 위에 겹치는 서랍(도구 막대 아래, 폭 `min(22rem, 100% - 2.5rem)`)이다. 서랍은 한 번에 하나, 서랍 밖을 누르면 닫히고, 좁은 폭으로 들어서면 둘 다 닫힌다. 임베드에는 레일이 없다
  - [x] 2단계 — 276e382f: 현재 파일 키워드를 그룹 단위로(`docs/plans/PREPROCESS_PANEL_UI_PLAN.md` §3.2). 워커 `keywordContext`가 `groups`(지시문·선택지·선언 파일·줄, 지시문+선택지가 같은 선언은 한 번)를 함께 돌려주고 `state.highlightContextGroups`에 둔다. "현재 셰이더 컨텍스트"는 그룹 하나가 한 줄: 키워드 하나(`_ X` 또는 X)는 스위치, 둘 이상은 선택 상자(맨 앞 "끔", `_`가 없는 그룹은 "선택 안 함")와 그 위 작은 지시문 이름. 선언 위치는 툴팁("선언 위치: Lit.shader:120"). 고르면 그룹의 다른 선택지를 끄고 고른 것만 켠다(`onSelectKeywordGroupOption`). 섹션은 `<details>`로 접히고(현재 컨텍스트만 펼침, 머리에 개수) 연 상태는 페이지 동안 기억, 검색 중에는 맞는 섹션을 모두 펼친다. 저장된 사용자 정의는 맨 아래로. 새 i18n 키 `layout.highlightSettings.group.*`(4개 언어), 쓰지 않게 된 `currentContextListed` 삭제
  - [x] 사용자 요청(2026-12-01) 사이드 뷰 하나로 — e00168a8: 파일·아웃라인이 한 패널 칸을 나눠 쓰고(한 번에 하나), 오른쪽 도구 막대(분석기·표시 설정)는 왼쪽 레일 뒤쪽에 붙었다(구분선 뒤). `ui/side-views.ts`가 뷰 등록부다: 뷰마다 `register({ id, group: "panels"|"tools", icon, label, element, isAvailable?, onShow? })` 하나로 레일 버튼이 생기고, 패널 묶음 뒤에 도구 묶음이 등록 순서대로 선다. 누르면 그 뷰, 다시 누르면 칸을 접는다. 고른 뷰는 localStorage `shader-viewer-v2.layout.sideView.v1`(기본 files, 좁은 화면에서는 저장하지 않는다). 아웃라인은 Graph 페이지에서, 도구는 코드 페이지가 아니면 버튼이 숨는다. 도구는 설정 대화상자의 한 부분을 도구 칸(`data-svv2-tool-host`) 본문으로 옮기는 방식 그대로이고, 새 도구는 `highlight-preprocess-ui.ts`의 `toolDefs`에 한 항목을 더하면 된다. 폭 손잡이는 칸에 하나(`--svv2-side-width`, 180~900px, 옛 파일 패널 폭을 이어받음). 셸은 `"rail side main"`, 편집 영역(main)의 오른쪽 열은 없앴다. 좁은 화면: 레일 버튼 4개가 도구 막대 왼쪽에 서고(도구 막대 왼쪽 여백은 보이는 버튼 수 `--svv2-side-rail-count`로 계산), 도구도 서랍으로 열린다(전에는 좁은 화면에서 도구 패널이 없었다). 분석기 뷰가 열려 있으면 파일을 바꿀 때 키워드 목록도 새로 받는다(전에는 대화상자가 열렸을 때만)
  - [x] 사용자 요청(2026-12-01) 편집기 배율 — `d2151efb`: 배율 조절을 아이콘(−, +) 세그먼트 하나로 다시 그렸다. 데스크톱은 편집기 아래 얇은 상태 줄(1.7rem) 오른쪽, 좁은 화면은 편집기 위에 뜬 둥근 알약(버튼 2rem). 좁은 화면의 기본 배율은 65%(데스크톱 100%), 배율은 화면 종류별로 따로 저장한다(`shader-viewer-v2.editor.zoomPercent.narrow.v1`). 폭 경계를 넘으면 그 화면의 배율로 바뀐다. 퍼센트 버튼은 그 화면의 기본값으로 되돌리고 툴팁이 값을 말한다("배율 65%로 초기화"). 단계는 8%씩이 아니라 50·65·75·85·100·110·125·150·175·200 목록을 따른다(버튼, Ctrl+휠, 단축키). 글꼴은 0.5px 단위
  - [x] 정리 — `d19ba8c7`: 숨긴 의미 흐림 행(마크업, 동기화, 콜백, 문구 키)을 지웠다. 범위 흐림 스위치가 두 설정을 함께 바꾸므로 대화 상자를 열 때 초점도 그 스위치로 간다. `manualExtraFileIds`는 화면(숨긴 그룹, 선택·추가·목록), 콜백, 설정 타입, 저장 형식, 호스트 문맥(`AnalysisBridgeHostContext`), 후보 수집(`collectManualCandidates`), 요약 문구의 "수동 보조 파일: N개"까지 모두 지웠다. 옛 저장값의 이 필드는 읽을 때 버린다. 일반 패널 안에 남아 있던 작업 공간 전환기 사본(같은 data 속성이 두 번 있었다)도 지웠다. 설정 대화 상자의 일반·분석기 탭은 툴바 버튼으로 계속 쓰므로 남긴다

#### R8. Documents 탭 재디자인과 문서 재작성 (사용자 요청, 2026-11-27)
- 요청: 상단 Documents 탭을 사이트 기조(어두운 IDE 톤, Files·Index와 같은 머리·목록 규칙)에 맞게 개선한다. 내용을 지금 기능에 맞게 고치고 문서를 모두 다시 만든다. 문서 파일 방식도 필요하면 바꾼다
- 지금: `src/scripts/shader-ide/docs/content/<언어>/*.md` 10개씩(ko·en·zh·ja). 내용이 R4~R7·R6 이전 화면(옛 분석기 탭, 흐림 두 개, "모든 프로그램")을 설명한다
- 할 일
  1. 문서 목록을 다시 정한다(시작하기, 파일·검색, 편집기와 정의 이동, 분석기 패널과 키워드, Index, Graph, Workspaces, 단축키, 문제 해결)
  2. 화면 디자인: 왼쪽 목차·본문·오른쪽 섹션 목차, 코드·키보드 표기, 이미지 자리
  3. 파일 방식: 언어별 md 대신 문서 하나에 언어별 파일을 짝짓는 manifest(제목·순서·갱신일). 빠진 번역은 영어로 보이고 표시한다
  4. ko·en을 먼저 다시 쓰고, 다른 언어는 R9에서 옮긴다
- 진행 (2026-11-27 시작, 2026-12-01 완료)
  - [x] 파일 방식: `content/en/*.md`가 원본, 다른 언어 폴더는 같은 파일 이름의 번역. 번역이 없으면 영어 문서를 보이고 `fallbackLocale`로 표시(목록에 "EN" 태그, 본문 머리에 안내). frontmatter에 `updated`(갱신일)·`aliases`(옛 문서 id → 새 문서, 옛 `?doc=` 링크·저장된 세션용) 추가. 섹션은 start·reading·analysis·workspace·reference (`docs/help-doc-types.ts` `VIEWER_HELP_SECTION_IDS`, `content.config.ts`가 같은 목록을 쓴다)
  - [x] 지연 로딩: Documents 페이지만 본문까지 넣은 카탈로그를 심고, 다른 IDE 페이지는 목록(제목·요약)만 심는다(전에는 모든 페이지에 약 100KB). 본문은 `/ide-help-docs/<locale>.json`(`src/pages/ide-help-docs/[locale].json.ts`)에서 처음 문서를 열 때 한 번 받는다(`routing-help-docs.ts` `createHelpDocContentLoader`, 루트 `data-help-catalog-url`). MD 내보내기도 같은 로더를 기다린다
  - [x] 화면: 왼쪽 목록은 파일 트리처럼 한 줄 행(아이콘·제목, 요약은 툴팁, 섹션 머리는 작은 대문자). 본문은 가운데 47rem 열, 머리(섹션·갱신일, 제목, 요약, 번역 없음 안내), 본문, 이전·다음 링크. 오른쪽 "이 페이지" 목차(새 키 `docs.toc.title`, h2~h4만). 인라인 코드는 테두리 없는 옅은 바탕, kbd, 인용은 왼쪽 선 하나. 새 i18n 키 `docs.toc.title`·`docs.meta.updated`·`docs.fallback.notice`·`docs.pager.prev/next`·`docs.loading`·`docs.loadFailed`(4개 언어)
  - [x] 스크린샷 도구: `pnpm shots:help` (`tools/capture-help-screenshots.mjs`, `tools/_lib/headless-chrome.mjs`). 설치된 Chrome/Edge를 DevTools 프로토콜로 직접 몰아 의존성 없이 찍는다. 장면마다 새 브라우저 문맥(빈 저장소), 결과는 `book/public/images/ide-help/<locale>/<name>.webp`. 장면: layout(번호 표시), files-filter, editor-hover, analyzer, keywords, inactive-code, display, index, graph(깊이 1), workspaces(예제 워크스페이스를 localStorage에 심음), mobile. ko는 찍었고 en은 아직
  - [x] 문서와 마무리 — 79e922cf: 새 문서 10개(getting-started, files-and-search, editor-navigation, symbol-index, graph, analyzer-keywords, display-settings, workspaces, shortcuts, troubleshooting)를 ko·en으로 새로 썼다. 기능·단축키·UI 이름은 코드와 브라우저에서 확인한 것만 적었다(이 Monaco 빌드에 없는 Shift+F12, 숨긴 "Direct HLSL Link"는 적지 않는다). 옛 문서 id는 `aliases`로 새 문서에 이어진다(overview → getting-started, intellisense-* → editor-navigation·analyzer-keywords·display-settings, workspace-files → workspaces). 옛 ko·en·zh·ja 문서와 `book/public/images/ide-help/intellisense/`를 지웠다. zh·ja는 R9까지 영어 문서가 "EN" 태그와 안내로 보인다. ko·en 스크린샷 11장씩
    - `index.md`는 glob loader가 폴더 id(`en`)로 바꿔 목록에서 빠지므로 Index 문서 파일은 `symbol-index.md`다
    - 본문의 `?doc=<id>` 링크는 새로 고침 없이 문서를 바꾼다(수정 키·새 탭은 그대로). 목록 기호(`ul`·`ol`)는 전역 초기화를 덮어 다시 보인다. 오른쪽 목차는 문서 영역 폭 1000px부터(전에는 1200px, 1440px 화면에서 안 보였다). 휴대폰 스크린샷(`mobile.webp`)은 15rem 폭으로 줄인다
    - 확인: 1440·1600 데스크톱, 375 모바일(가로 넘침 없음), ko·en·zh 경로, 옛 id 주소, 이전·다음, 목차, 이미지 확대. `check`(0 오류, 힌트 11 기준선), `check:runtime`, `check:ide-layout`, `check:keywords`, `check:seo-indexability` 통과
    - 본문 지연 로딩은 안전망이다: 상단 메뉴 이동은 페이지 전체를 새로 열어 Documents 페이지는 늘 본문을 심은 채 열린다. 다른 페이지 HTML은 약 15KB(목록만), Documents는 약 90KB
  - [x] 도움말 갱신(2026-12-01) — `31fc7c4f`: 왼쪽 막대·사이드 칸 하나(R6), 키워드 그룹·섹션 접기(R6 2단계), 배율(좁은 화면 65%), 모바일(상단 메뉴 버튼, 열린 탭 목록, 서랍) 변경을 ko·en 문서(getting-started, analyzer-keywords, display-settings, editor-navigation, shortcuts, troubleshooting)에 반영했다. 스크린샷 도구의 선택자를 새 구조(`data-svv2-side-view-button`, `data-svv2-tool-host`, `data-svv2-tool-body`)로 바꾸고, 화면 구성 번호를 레일 버튼·사이드 칸·배율 기준으로 다시 매겼다. ko·en 스크린샷을 다시 찍었다

#### R9. 지원 언어 10개로 확장과 i18n 검수 (사용자 요청, 2026-11-27)
- 목표 언어: 한국어, English, 简体中文, 繁體中文, 日本語, Русский, Français, Español, Português (Brasil), Deutsch
- 지금: `SUPPORTED_LOCALE_CODES = ["ko", "en", "zh", "ja"]`. 뷰어 텍스트는 ko·en 507키, zh·ja 221키(나머지는 영어로 보인다)
- 할 일
  1. 검수 먼저: 키 누락·빈 값·자리표시자(`{name}`) 불일치를 찾는 `check:i18n` 검사를 만든다. 사이트 공용 텍스트(`src/lib/i18n-text.ts`, noscript, SEO, 그래프)도 포함
  2. 언어 코드와 주소: zh-Hant·ru·fr·es·pt-BR·de 추가. 주소 접두어(`/zh-hant/` 등)와 hreflang, sitemap, 언어 선택 목록. 파일 페이지(3,500여 개)는 언어별로 늘리지 않는다(Cloudflare 파일 수 한도, `check:cf-pages-limits`)
  3. 번역: 뷰어 507키 × 6개 언어와 zh·ja의 빠진 286키. 용어집(Pass, 키워드, 셰이더, 호스트 등)을 먼저 정해 일관되게
  4. 문서(R8)를 10개 언어로
  5. 검증: 언어마다 주요 화면을 브라우저로 열어 넘침·잘림을 확인한다

#### R10. 의존성 업데이트 (사용자 요청 2026-11-27, 시작·완료 2026-12-02)
- 지금(2026-11-27 `pnpm outdated`): Node 22.12(.nvmrc), Monaco 0.52.2(CDN, `src/scripts/shared/monaco/monaco-cdn.ts`)
  - 메이저: astro 5.17.2→7.4.13, @astrojs/mdx 4.3.13→8.1.6, typescript 5.9.3→7.0.2, lucide 0.575→1.81, mermaid 11.12→12.3, katex 0.16→0.19, remark-directive 3→4, remark-directive-rehype 0.4→1.0, remark-github-admonitions-to-directives 1→2, @types/node 22→26
  - 마이너·패치: @astrojs/sitemap 3.7.6, @astrojs/check 0.9.12, tailwindcss·@tailwindcss/vite 4.3.5, @tailwindcss/typography 0.5.20, astro-expressive-code 0.44.4, sanitize-html 2.18.2, @types/sanitize-html 2.16.2, fflate 0.8.3
- 순서(단계마다 커밋 하나, 각 단계 뒤 `pnpm verify`·`check:cf-pages-limits`·브라우저 확인)
  1. 마이너·패치 묶음. 위험이 작다
  2. Astro 7(+ mdx 8, expressive-code): 6·7 이전 안내를 먼저 읽는다. 바뀔 곳: content collection(`src/content.config.ts` glob loader, `getCollection`), `import.meta.glob`로 md의 `compiledContent`·`rawContent`를 쓰는 곳(`docs/help-docs.ts`, 책 페이지), 정적 엔드포인트(`*.json.ts`), Node 엔진 요구(.nvmrc·engines·`ensure-supported-astro-runtime.mjs`). 결과 비교: 빌드한 페이지 수, sitemap, `check:seo-indexability`, 책 페이지 몇 개의 HTML 차이
  3. markdown 플러그인(remark-directive 4, remark-directive-rehype 1, admonitions 2, katex 0.19, mermaid 12): 책 본문의 지시문·수식·다이어그램 렌더 결과를 전후 비교
  4. lucide 1.x: 쓰는 아이콘(FolderTree, ListTree, ScanSearch, SlidersHorizontal, FileText 등)의 이름·가져오기 방식 변경 확인
  5. Monaco 최신판(CDN 버전 상수): 호버·정의 이동·semantic token·미니맵·확대를 브라우저로 확인
  6. TypeScript 7: `@astrojs/check`·`astro check`가 지원하는지 확인. 지원하지 않으면 5.x 최신에 머문다
  7. @types/node는 실제 Node(.nvmrc)와 같은 메이저로 맞춘다(26으로 올리지 않는다)
- 끝: `pnpm verify` 전 단계 통과, 배포본 크기·파일 수 한도 안
- 진행
  1. [x] 마이너·패치 — 5f4c68db
     - astro 5.17.2→5.18.2, @astrojs/check 0.9.12, @astrojs/sitemap 3.7.6, tailwindcss·@tailwindcss/vite 4.3.5, @tailwindcss/typography 0.5.20, sanitize-html 2.18.2, @types/sanitize-html 2.16.2, astro-expressive-code 0.41.7→0.44.4(astro 5를 지원한다. 지금 빌드에서 expressive-code 블록을 쓰는 페이지는 없다), fflate 0.8.3, @types/node 22.19.11(.nvmrc와 같은 22. 7단계는 이것으로 끝)
     - pnpm: `node_modules`는 pnpm 11.7.0이 만든 것이고(저장소 `D:/Files/.pnpm-store/v11`) 전역 pnpm은 10.28이라 `pnpm add`가 저장소 불일치로 멈춘다. 설치는 `npx pnpm@11.7.0`으로 했다. pnpm 11은 설치 스크립트 허용 여부를 `pnpm-workspace.yaml` `allowBuilds`에 적게 한다: esbuild·sharp 모두 false(전에도 건너뛰었다, `.modules.yaml` `ignoredBuilds`). `package.json`에 `packageManager`는 넣지 않았다(전역 pnpm 10이 다른 버전을 내려받으려 한다)
     - lockfile에 없던 `node_modules`의 pagefind가 정리되었다
     - 확인: `pnpm verify`(7개), `check`(0 errors), `check:cf-pages-limits` PASS, 브라우저(문서 탭, Lit.shader: 콘솔 오류는 로컬에 없는 `/api/site-counter`뿐)
     - 진행 상태 기록: acff6162
  4. [x] lucide 0.575→1.84 — 04d214b0
     - 가져오기 방식(`import { X } from "lucide"`, `IconNode` 배열)은 그대로다. 쓰는 아이콘 35개 중 둘이 1.x에서 다른 이름의 별칭이 되어 본래 이름으로 바꿨다: `MoreVertical`→`EllipsisVertical`(작업공간 메뉴), `Trash2`→`Trash`(그래프 노드 삭제. 1.x의 `Trash`가 예전 `Trash2`처럼 세로선 두 개가 있는 모양이다)
     - 1.85.0이 아니라 1.84.0: 1.85.0은 하루 전(2026-12-01)에 나와 pnpm 11의 최소 출시 기간에 걸리고, 그대로 받으면 `pnpm-workspace.yaml`에 `minimumReleaseAgeExclude`가 붙는다. 예외를 남기지 않으려고 기간을 넘긴 1.84.0을 썼다
     - 확인: `tsc --noEmit`, `pnpm verify`(7개), `check:cf-pages-limits` PASS, 브라우저(Lit.shader 툴바·메뉴 아이콘, 그래프 노드 삭제 아이콘 99개: 빈 SVG 없음, 실패한 요청은 `/api/site-counter`뿐)
  2. [x] Astro 5.18→7.4.13, @astrojs/mdx 4.3→8.1.6 — 156d8269
     - `.nvmrc` 22.12.0→22.23.5(astro 7은 Node >=22.23.4. Cloudflare Pages 대시보드에 `NODE_VERSION` 환경 변수가 있으면 그것이 `.nvmrc`보다 이긴다: 사용자 확인)
     - Astro 7의 기본 Markdown 처리기는 Sätteri이고 remark·rehype 플러그인을 돌리지 않는다. `@astrojs/markdown-remark` 7.3.10을 설치하고 `markdown.processor: unified({ remarkPlugins, rehypePlugins })`로 옮겼다(`markdown.remarkPlugins`·`rehypePlugins`는 deprecated). 우리 플러그인(remark-docs-content, rehype-markdown-presentation 등)을 그대로 쓰려면 unified가 맞다
     - `src/content.config.ts`: `z`를 `astro:content` 대신 `astro/zod`에서 가져온다(`astro:content`의 `z`는 Astro 8에서 빠진다)
     - Markdown 결과 비교: 같은 소스로 Astro 5와 7에서 `dist/ide-help-docs/*.json`(Markdown을 거치는 것은 도움말 문서뿐)을 만들어 비교했다. 다른 것은 표 안 줄바꿈 위치뿐이고(문서마다 글자 수가 같다) 화면에는 차이가 없다
     - Vite 8(rolldown)의 빌드 경고 두 개(큰 청크, file-view.ts 동적 가져오기)는 Astro 5 빌드에도 있던 것이다
     - 확인: `pnpm verify`(7개, `check` 0 errors·0 warnings), `check:cf-pages-limits` PASS, 브라우저(Lit.shader, 도움말 JSON 200·표 7개, 실패한 요청은 `/api/site-counter`뿐)
  3. markdown 플러그인 — 올리기 전에 쓰지 않는 것을 뺐다(사용자 결정 2026-12-02 "빼고 진행")
     - a. [x] 쓰지 않는 의존성 제거 — 6929f452: `mermaid`·`gray-matter`(어디서도 가져오지 않는다. mermaid는 ```mermaid 블록을 `div.mermaid`로 바꾸기만 하고 그리는 코드가 없었다), `remark-math`·`rehype-katex`·`katex`(도움말 문서에 수식이 없는데 KaTeX CSS·폰트가 사이트 전체에 들어갔다), `astro-expressive-code`(+ `ec.config.mjs`, 코드 블록이 없다), `@astrojs/mdx`(`.mdx` 파일이 없다). 이것들에만 걸린 CSS(`.mermaid`, `.katex-display`, `.expressive-code`)와 rehype-markdown-presentation의 mermaid 처리도 뺐다
       - 결과: 도움말 JSON은 바이트까지 같다. 사이트 CSS 232KB→200KB, 배포 파일 4791→4730개
       - 확인: `pnpm verify`(7개), `check` 0 errors·0 warnings, `check:cf-pages-limits` PASS
     - b. [x] Markdown 처리기를 unified에서 Sätteri로 — 59deaf9c
       - 판단: a 뒤에 unified 쪽에서 결과에 쓰이던 것은 표를 `div.md-table-wrap`으로 감싸는 일뿐이었다. remark-docs-content는 `/book/` 아래 파일에만 작동하는데 그런 Markdown이 없다(죽은 코드). 지시문·GitHub 알림 상자(`> [!NOTE]`)·외부 링크는 도움말 문서에 하나도 없다. Sätteri는 Astro 7의 기본 처리기이고(astro가 이미 의존한다, Linux 바이너리 포함), unified는 이제 따로 설치하는 선택 사항이다. 그래서 Sätteri로 옮기고 3단계의 플러그인 올리기(remark-directive 4 등)는 할 일이 없어졌다
       - 바꾼 것: `@astrojs/markdown-satteri` 0.4.10을 넣고 `markdown.processor: satteri({ hastPlugins: [markdownTableWrap] })`. 표 감싸기는 `src/plugins/markdown-table-wrap.mjs`(hast 플러그인, `ctx.wrapNode`)로 옮겼다. 뺀 것: `@astrojs/markdown-remark`, remark-directive, remark-directive-rehype, remark-github-admonitions-to-directives, rehype-external-links, remark-docs-content.mjs, rehype-markdown-presentation.mjs, 알림 상자 CSS(`.md-admonition*`)
       - 같은 이유로 뺀 것: `@tailwindcss/typography`와 `.doc-prose` CSS 전부(마크업 어디에도 `doc-prose`가 없다. typography는 이 클래스에만 쓰였다)
       - 결과 비교: 도움말 JSON(4개 언어)이 unified 결과와 다른 것은 각 문서 HTML 끝의 줄바꿈 하나뿐이다(heading id, 표, 이미지, 문장부호가 같다). 사이트 CSS 200KB→177KB
       - 확인: `check` 0 errors·0 warnings, 브라우저(도움말 단축키 문서: 표 4개가 모두 `.md-table-wrap` 안, overflow-x auto, 시작하기 문서: 이미지 2개 로드, heading id 정상), `pnpm verify`(7개), `check:cf-pages-limits` PASS
       - 남은 정리: `src/lib/doc-routes-core.mjs`의 `rewriteMarkdownHref`는 이제 쓰는 곳이 없다(예전 `book` 문서 경로 라이브러리. SEO 정책이 같은 파일의 다른 함수를 쓰므로 R10 밖에서 정리)
  5. [x] Monaco 0.52.2(jsDelivr AMD)→0.58.0(npm ESM, Vite 번들) — 70750e27
     - 이유: Monaco 0.53부터 AMD 빌드는 deprecated·지원 없음이고 워커 진입 파일(`base/worker/workerMain.js`)이 없어졌다. 그래서 CDN 상수만 올리는 방식은 쓸 수 없다
     - `src/scripts/shared/monaco/monaco-loader.ts`(monaco-cdn.ts 대체): `import("monaco-editor")`를 필요할 때 불러오고, 워커는 `monaco-editor/editor/editor.worker?worker` 하나. jsDelivr 요청이 없어졌다
     - 진입점: 0.56의 `features/register.all`은 문서 시맨틱 토큰(`documentSemanticTokens`)이 빠져 있어 분석기 색과 비활성 코드 흐리게 처리가 사라졌다(브라우저에서 발견). AMD `editor.main`과 같은 묶음인 공식 전체 진입점 `monaco-editor`를 쓴다. TS·CSS·HTML·JSON 언어 서비스 워커 파일도 배포물에 들어가지만(파일 4730→4826개, 가장 큰 ts.worker 7MB) 그 언어 모델을 만들 때만 받으므로 이 사이트에서는 내려받지 않는다
     - Cloudflare Pages 무료 플랜: 배포는 로컬 빌드 후 `wrangler pages deploy dist`(직접 업로드)라 Cloudflare는 빌드하지 않는다. 한도는 파일 2만 개·파일당 25MiB이고 `check:cf-pages-limits --plan free` 통과
     - 하이라이트 비교: 0.52 빌드와 0.58 빌드에서 Lit.shader·Lighting.hlsl의 보이는 줄마다 토큰 글자·색·기울임·굵기·투명도를 재어 비교했다. 84개 줄이 모두 같다(시맨틱 토큰 색, 비활성 `#if` 흐리게 처리 포함). 호버(LightingLambert)·찾기 창·codicon 폰트도 확인
     - 확인: `tsc`, `pnpm verify`(7개), `check:cf-pages-limits` PASS
  6. [x] TypeScript 5.9.3→6.0.3 — 3e3ebc48
     - TS 7(7.0.2)은 하지 않는다: `@astrojs/check` 0.9.12(최신)의 peer가 `typescript ^5 || ^6`이다. TS 6은 TS 7로 가는 중간 판으로, 7에서 오류가 될 설정을 미리 알린다
     - `tsconfig.json`: TS 6에서 deprecated인 `baseUrl`(TS5101 오류)과 짝인 `paths`(`@/*`, 쓰는 곳 없음)를 지웠다
     - 확인: `tsc` 0 errors, `check` 0 errors·0 warnings, `pnpm verify`(7개, `run-ts-fixture-check`의 TS 컴파일 포함), `check:cf-pages-limits` PASS
     - 그대로 둔 것: `@types/node`는 22(.nvmrc 22와 맞춘다, 1단계)
  - R10 뒤에 할 만한 구조 개선(2026-12-02, 5단계에서 드러남. 결정: 사용자 2026-12-02 — 1은 가벼운 검사로, 2 진행, 3은 `getWorker` 경고만, 5 진행)
    1. [x] 편집기 기능 검사 — ec35a697. Monaco를 `register.all`로 불렀을 때 시맨틱 토큰·흐리게 처리가 사라졌는데 `pnpm verify`는 통과했다. 브라우저 비교 대신 가벼운 정적 검사를 넣었다
       - `tools/checks/check-monaco-features.mjs`(`check:runtime`에 들어감, 0.1초): `monaco-loader.ts`의 `import("…")` 진입점과 `?worker` 지정자를 읽어 `node_modules`에서 푼다. 진입점의 정적 상대 import를 따라가며, 뷰어가 등록하는 provider·쓰는 동작의 편집기 기여 모듈 9개(시맨틱 토큰, 호버, 자동 완성, 시그니처 도움말, 정의·참조, 문서 기호, 다시 토큰화, 찾기, 접기)가 닿는지 본다
       - 확인: 지금 진입점(`monaco-editor`, 모듈 1057개) 통과. `--entry monaco-editor/features/register.all`이면 `documentSemanticTokens.js`가 빠졌다며 실패한다(5단계의 회귀 그대로)
       - 브라우저 렌더 비교(토큰 색·투명도)는 verify에 넣지 않는다. Monaco를 올릴 때 수동으로 한다(5단계 "하이라이트 비교")
    2. [x] Monaco 타입 — ba2df04e. `MonacoLike`(`runtime-state-types.ts`)·`MonacoApi`(`monaco-loader.ts`)·`monaco-languages.ts`의 자체 구조 타입을 `typeof import("monaco-editor")`로 바꿨다. 편집기·모델 객체(`state.editor`, `byFileId`의 모델)는 아직 `any`다
       - 타입이 드러낸 것: 문서 기호에 Monaco가 요구하는 `tags`가 빠져 있었다(넣음). 확대·주석 단축키의 옛 KeyCode 이름(`US_EQUAL`·`US_MINUS`·`KEY_0`·`US_SLASH`) 대체 경로는 버전이 고정된 지금 죽은 코드라 지웠다(동작은 같다: 전에도 `Equal`·`Minus`·`Digit0`·`Slash`를 골랐다). 테마의 `semanticHighlighting`·`semanticTokenColors`는 Monaco standalone 테마가 읽지 않는다(시맨틱 토큰 색은 `rules`의 `type.modifier` 규칙에서만 찾는다). 같은 색이 `rules`에 모두 있어 지웠고, `as unknown as` 캐스트가 없어졌다. Monarch 정의는 `languages.IMonarchLanguage`로 타입을 붙였다
       - `monaco-loader.ts`: Monaco 0.58 타입이 `MonacoEnvironment`를 전역으로 선언하므로 자체 `declare global`을 지웠다
       - 확인: `tsc` 0 errors, `pnpm verify`(7개). 브라우저(빌드 미리보기): Lighting.hlsl 첫 42줄의 토큰 글자·색·기울임·굵기·투명도가 0.52·0.58 기준과 모두 같다(흐리게 처리 84개 토큰). 요청된 워커는 편집기 워커 하나, 경고 없음. Ctrl+=·Ctrl+-·Ctrl+0(좁은 화면 기본 65%) 동작
    3. [x] Monaco 진입점 줄이기: 하지 않는다 — ba2df04e(`getWorker` 경고만). 줄이려면 Monaco가 권장하지 않는 내부 경로를 직접 가져와야 하고, 5단계의 회귀가 바로 그 방식에서 생겼다. 쓰지 않는 언어 서비스 워커(ts.worker 7 MB 등)는 배포물에 남지만 요청되지 않는다. `getWorker`는 편집기 워커가 아닌 요청(`editorWorkerService` 밖의 label)에 콘솔 경고를 남기고 편집기 워커를 준다
    4. [x] 쓰지 않는 의존성 검사 — 2c0318ac. 이번에 13개가 모르게 남아 있었다. knip 같은 새 의존성 대신 `tools/checks/check-unused-dependencies.mjs`(`check:runtime`): `package.json`의 패키지마다 `src`·`tools`·`tests`·`astro.config.mjs`에서 import(CSS `@import` 포함)되는지 본다. import 없이 쓰는 것(`astro check`, `tsc`, `@types/*`)은 이유와 함께 목록에 둔다
    5. [x] 예전 `book` 사이트 잔재 정리 — 43a79fe8. `book/public`(지금의 publicDir), 옛 코드 페이지 301 리다이렉트, 홈 경로 정책은 그대로 둔다
       - 깨진 링크: 모든 IDE 페이지의 SEO 보조 링크(`IdeLayout.astro` `seoSupportLinks`)에 "빠른 시작" → `/00-getting-started`(book 첫 장, 지금 404)가 있었다. 지웠다
       - 지운 모듈: `doc-routes-core.mjs`(가져다 쓰는 곳 없음), `doc-source-path.mjs`, `docs-locale-config.mjs`, `i18n-text.ts`(키 45개 중 39개가 book 문서 사이트 문구였고 남은 것은 사이트 이름뿐이라 `site-config.ts`로 옮김)
       - `seo-route-policy.mjs`: `book/` 문서 색인(`getDocsRouteIndex`, 늘 비어 있었다)과 `doc`·`imported` 경로 분기, `getDocsRouteEntries`, `isLocalizedContentAvailable`, 정책의 `relativePath` 필드. `check-seo-indexability.mjs`: `doc` 경로 구조화 데이터 검사와 `data-docs-main` noindex 수집(그 표식은 어디에도 없다)
       - `i18n.ts`는 `Locale`·`withLocalePrefix`만, `seo.ts`는 문서 페이지 SEO 메타(`buildDocsSeoMetadata`)를, `site-config.ts`는 쓰지 않는 홈 SEO 문구·GitHub 링크·기술 블로그 버튼·`QUICK_LINKS`(역시 `/00-getting-started`)를 뺐다. `path-utils.ts`는 `trimSlashes`만
       - `site.css`: 문서 사이드바 폭 변수, 홈 셸 글꼴(`.home-shell`·`.home-display`·`--font-home-*`), `.toc-link`, 사이드바 크기 조절 핸들 규칙. Google Fonts에서 그 규칙만 쓰던 IBM Plex Sans(KR)·Source Serif 4를 뺐다
    6. [x] pnpm 고정 — 83d6c2de. `package.json` `packageManager: "pnpm@11.7.0"`(지금 `node_modules`를 만든 판). 전역 pnpm 10.28로 `pnpm`을 불러도 11.7.0으로 바뀌어 돈다(`pnpm -v` → 11.7.0). `pnpm install --frozen-lockfile --offline`은 "Already up to date"
  - 작업 저장·워크스페이스 검토(사용자 요청 2026-12-02. W1~W7 진행 결정: 사용자 2026-12-02)
    - 저장 구조: 모든 워크스페이스(파일 원문 포함)가 localStorage 키 하나(`shader-viewer-v2.virtual-workspace:<versionDir>`)의 JSON이다. 편집하면 160ms 뒤 그 JSON 전체를 다시 쓰고(`editor-document-controller.ts` `sendDocumentUpdate`), 파일 원문을 탭별 sessionStorage에도 따로 쓴다. 가상 파일을 열 때는 sessionStorage 사본이 워크스페이스보다 먼저다
    - [x] W1 — d82084e9. 공유 내용은 새 워크스페이스("공유 <날짜 시각>")로 연다. 지금 워크스페이스가 비었으면 그것을 쓰고, 같은 파일을 가진 워크스페이스가 있으면 그리로 전환한다(같은 링크를 다시 열 때). `openVirtualWorkspaceForSharedFiles`, 검사 `check-workspace-persistence`(`check:runtime`)
    - W1(높음, 작업 유실) 공유 링크(`?svws=`)를 열면 확인 없이 **지금 활성 워크스페이스를 비우고** 공유 내용으로 덮어쓴 뒤 저장한다(`share-link.ts` `applyWorkspaceSharePayload`의 `resetVirtualWorkspaceState`, `startup-flow.ts`). 고침: 공유 내용은 새 워크스페이스로 연다(`createNamedVirtualWorkspace`). 서드파티 페이지의 임베드는 브라우저가 저장소를 분리하므로 사용자 본인 워크스페이스에는 닿지 않는다
    - [x] W2 — 3b25c7ea. `bootstrap/pending-workspace-edits.ts` `commitPendingWorkspaceEdits`: 열린 가상 파일의 편집기 내용을 동기로 워크스페이스에 넣고 한 번 저장한다. 워크스페이스 전환·생성·삭제, ZIP 내보내기, 공유 링크 만들기, `pagehide`·`beforeunload`·탭 숨김(`visibilitychange`, 모바일에서는 이것이 마지막 기회일 수 있다)에서 먼저 부른다
    - W2(높음) 남은 편집 유실: 디바운스(160ms) 중인 편집을 워크스페이스 전환·새로 만들기가 반영하지 않고 버린다(`dropRuntimeFile`이 타이머를 지움). `pagehide`·`beforeunload`는 탭·커서만 저장하고 편집은 반영하지 않는다. ZIP 내보내기도 워크스페이스 상태를 읽어 마지막 160ms가 빠질 수 있다. 고침: 남은 편집을 동기로 반영하는 함수 하나(`model.getValue()`는 동기)를 전환·생성·내보내기·`pagehide` 앞에서 부른다
    - [x] W3 — 4d9174c3. 저장할 때마다 결과(`persistVirtualWorkspaceState` → `boolean`, `onVirtualWorkspaceSaveResult`)를 알린다. 실패하면 활동 표시줄에 오류 알림과 "ZIP 내보내기" 버튼이 남고, 다음 저장이 성공하면 사라진다(`clearActivityNotice`는 자기 알림일 때만 지운다). 검사: `check-workspace-persistence`의 용량 초과 경우
    - W3(높음) 저장 실패를 알리지 않는다: `safeLocalStorageSet`이 용량 초과(브라우저마다 약 5 MB)를 삼킨다. 사용자는 저장된 줄 알고 계속 편집한다. 고침: 실패를 돌려주고 상태 표시줄에 경고하며 ZIP 내보내기를 권한다
    - [x] W4 — e73f9e8c. 워크스페이스마다 `revision`을 두고, 저장(`commit`)은 자기가 마지막으로 본 revision을 적어 보낸다. 그사이 다른 탭이 저장했으면 저장소가 거절하고(`WorkspaceConflictError`, IndexedDB는 확인과 쓰기가 한 트랜잭션) 아무것도 쓰지 않는다. 저장에 성공하면 `BroadcastChannel`로 다른 탭에 알리고, 알림을 받거나 거절당한 탭은 저장소를 다시 읽어 합친다(`syncVirtualWorkspaceFromStore`, 저장 큐 안에서 돌아 저장과 섞이지 않는다). 합치기는 3방향이다: 마지막으로 함께 본 내용을 기준으로 한쪽만 바꾼 파일은 그쪽을 따르고, 같은 파일을 양쪽이 다르게 바꿨을 때만 충돌이다. 충돌이면 이 탭의 내용을 통째로 새 워크스페이스("이름 (2)")에 두고 사용자는 거기서 계속하며, 원래 워크스페이스는 다른 탭의 내용을 가진다. 알림으로 알린다. 한쪽이 지우고 다른 쪽이 고쳤으면 고친 쪽이 남는다. 선택 폴더·접힌 폴더 같은 보기 설정은 충돌로 치지 않는다. 열린 파일은 바뀐 구간만 고쳐 넣어(`replaceChangedModelText`) 탭·커서·되돌리기 기록이 남는다. 저장할 내용은 저장 차례가 왔을 때 그때 상태로 만든다(실패하면 저장소는 그대로라 다음 저장이 다시 보낸다. W5·W6의 "실패 후 전체 쓰기"는 없앴다). 검사: `check-workspace-persistence`(다른 탭 알림, 다른 파일은 합침, 같은 파일은 사본, 지움과 고침). 브라우저 확인: 두 탭에서 같은 파일을 번갈아 고치면 다른 탭 편집기에 바로 반영되고 거절·알림 없이 저장됨(revision 3)
    - W4(중간) 여러 탭: 탭마다 모든 워크스페이스를 메모리에 들고 통째로 쓴다. `storage` 이벤트를 듣지 않아, 오래 열린 탭이 저장하면 다른 탭에서 만든 워크스페이스·편집을 지운다. 고침: `storage` 이벤트로 다른 워크스페이스를 다시 읽고, 활성 워크스페이스만 쓴다(워크스페이스별 키)
    - [x] W5·W6 — 2fd8129e. 저장소를 `state/workspace-store.ts`의 `WorkspaceStore`(워크스페이스별 경로→원문, `load`·`commit`·`listBackups`) 뒤로 옮겼다. 구현은 IndexedDB(파일 하나가 레코드 하나, `commit`은 트랜잭션 하나라 반쯤 저장되는 일이 없다, 스키마는 DB 버전과 `upgradeDatabase` 단계), 열 수 없으면 localStorage(이전 형식), 그것도 없으면 메모리. 이전 localStorage 데이터는 IndexedDB가 비어 있을 때 한 번 옮기고, 옮긴 뒤에만 지운다. IndexedDB에 이미 워크스페이스가 있는데 옛 키가 다시 생기면(이전 버전 탭이 쓴 경우) 더 오래된 데이터이므로 덮어쓰지 않고 백업으로만 둔다. 저장은 마지막 저장과 비교해 바뀐 파일·설정만 보낸다(`buildStoreChange`). 실패한 뒤에는 다음 저장이 전부 다시 쓴다(W4에서 바뀜: 실패한 저장은 아무것도 쓰지 않으므로 다음 저장이 남은 변경을 다시 보낸다). 읽지 못한 데이터(깨진 JSON, 더 새 형식, 모양이 틀린 레코드)는 백업으로 옮기고 지우지 않으며, 알림의 "백업 내려받기"로 JSON을 받을 수 있다. 저장소를 아예 읽지 못하면 그 위에 쓰지 않고 "저장되지 않음" 알림을 띄운다. 시작할 때 Monaco·매니페스트와 함께 불러와(`loadVirtualWorkspaceState`) 첫 분석 전에 메모리에 있다. 분석기는 전처럼 메모리 상태를 동기로 읽는다(`setWorkspaceSourceProvider`). 가상 파일의 sessionStorage 초안은 없앴다(패키지 파일 편집만 탭별로 남긴다). `navigator.storage.persist()`는 Firefox가 권한 창을 띄워 넣지 않았다. 검사: `check-workspace-persistence`(바뀐 것만 쓰기, 실패 후 전체 쓰기, 못 읽은 데이터 보존). 브라우저 확인(빌드 미리보기): 기존 localStorage 워크스페이스 3파일이 IndexedDB로 옮겨지고 옛 키가 지워짐, 편집이 IndexedDB에 저장되고 sessionStorage 초안이 없음, 워크스페이스 include(`MyTint` → `virtual:Assets/MyLib.hlsl:4`)와 패키지 include(`TransformObjectToHClip` → `<CORE>/ShaderLibrary/SpaceTransforms.hlsl:108`) 호버 정상, 깨진 JSON은 백업되고 알림·"백업 내려받기"가 보임
    - W5(중간) 저장된 JSON을 읽지 못하면 빈 상태로 시작하고, 첫 저장이 원래 데이터를 덮어쓴다(`createInitialVirtualWorkspaceState`의 `catch`). 고침: 읽지 못한 원문을 백업 키에 옮긴 뒤 시작한다
    - W6(낮음, 구조) 편집마다 모든 워크스페이스의 원문을 직렬화하고, 원문을 sessionStorage에도 둔다(진실의 원천이 둘). W2가 고쳐지면 가상 파일의 sessionStorage 사본은 필요 없다. 장기적으로는 IndexedDB(워크스페이스·파일 단위 저장, 용량 여유)
    - [x] W7 — 1e94d047. ZIP 내보내기도 단일 파일 다운로드(`triggerFileDownload`)처럼 다음 틱에 해제한다
    - W7(낮음) ZIP 내보내기가 `a.click()` 직후 `URL.revokeObjectURL`을 불러, 일부 브라우저에서 다운로드가 끊길 수 있다. 다음 틱에 해제한다
    - 권하는 순서: W1 → W2 → W3 → W5 → W4 → W6·W7
  - [x] 폴더 이름 `src/scripts/shader-viewer-v2` → `src/scripts/shader-ide` — f48cc200(사용자 요청 2026-12-02: 이름 끝의 V2를 없앤다). `shader-viewer`는 v1 재유입을 막는 `check-no-v1-viewer-runtime`이 `shader-viewer/bootstrap` 경로를 금지해 쓸 수 없고, 사이트가 이미 IDE라는 이름을 쓴다(`IdeLayout.astro`, `ide-help-docs`). 바꾼 것은 폴더를 가리키는 경로(import, 검사·도구·테스트, 계획·명세·가이드 문서)뿐이다. 이름표는 그대로 둔다: 저장소 키 `shader-viewer-v2.virtual-workspace:…`(바꾸면 사용자 워크스페이스를 못 읽는다), CSS 클래스 `.shader-viewer-v2-*`와 `src/styles/shader-viewer-v2.css`, Monaco owner·로그 접두사, `ViewerV2*` 타입 이름. 작업 로그와 날짜가 붙은 리뷰는 당시 경로를 남긴다

#### R11. 렌더링 환경 설정(플랫폼 · URP 에셋 · 엔진 설정)과 프리셋 점검 (사용자 요청 2026-11-27, 설계 변경 2026-12-01 — 0~6단계, 마무리 점검, 남은 일 1~4 완료 2026-12-02)
- 결정(사용자, 2026-12-01)
  - 플랫폼 선택과 품질 프리셋을 따로 둔다. "iOS 모바일"은 플랫폼 Metal + 모바일 품질 프리셋의 조합이다
  - 키워드를 직접 고르는 대신, Unity의 URP Asset 인스펙터처럼 **설정을 만지면 그 설정이 켜는 키워드·define이 바뀌는** 방식으로 바꾼다
  - Unity 엔진 설정(Player·Graphics·Quality·XR)도 같은 방식으로 조절한다
  - 순서: **0(주입 define 재검토)을 먼저 한다**. 설정이 바꾸는 define이 정확하려면 Unity가 넣는 define부터 맞아야 한다
- 0단계 전 상태(2026-12-01)
  - 키워드 프리셋: `highlight-macro-controls.ts` `HIGHLIGHT_MACRO_PRESETS` 13개(None, Lit, ComplexLit, Terrain Lit, Lit+Lightmaps, Lit+Forward+, Lit+Deferred Decals, Lit+Reflection Probes, Lit+DOTS, Lit+Motion Vectors, Lit+Probe L1/L2). `check:keywords`는 대상 Pass가 키워드를 선언하는지, 그룹당 하나인지만 본다. URP가 그 설정에서 실제로 켜는지는 확인한 적이 없다
  - Unity가 넣는 define: `src/analysis-core/unit/unity-pass-unit.ts`
    - `UNITY_PLATFORM_DEFINES`: 플랫폼이 `d3d`·`gles3` 두 개뿐이다(Vulkan·Metal·WebGPU 없음). 값은 손으로 적은 "URP/Core 소스가 쓰는 일부"다
    - `UNITY_STAGE_DEFINES`: `SHADER_STAGE_VERTEX`·`SHADER_STAGE_FRAGMENT`만 있다(compute·geometry·hull·domain·raytracing 없음)
    - `UNITY_SETTING_DEFINES`: 설정·기기 define 17개(색 공간, 노멀맵 인코딩, 라이트맵 인코딩, 정밀도 모델, wave 등). 프로필 키워드로 켜면 1로 정의된다
    - `SHADER_TARGET`은 `#pragma target`에서, `<KEYWORD>_KEYWORD_DECLARED`와 dynamic_branch 상수는 선언에서 만든다(2026-11 PreprocessVariant 출력으로 확인)
  - 키워드 목록에서 빼는 이름: `highlight-macro-controls.ts` `LEGACY_NON_KEYWORD_MACROS`. 플랫폼 define(`SHADER_API_*`, `UNITY_REVERSED_Z` …)과 진짜 키워드(`PROCEDURAL_INSTANCING_ON`, `_DECAL_NORMAL_BLEND_*`, `_DECAL_LAYERS`)가 섞여 있다
- 0. 선행: Unity가 주입하는 define 재검토 (사용자 요청, 2026-12-01)
  - [x] 완료(2026-12-01) — 33d9eef8. 결과표 `docs/reviews/unity-injected-defines-2026-12-01.md`
    - 후보 300개 중 엔진 주입은 107개다. 나머지는 includer 옵션 89개, 생성 코드 59개, Built-in RP 36개 등이다
    - 측정: Unity 6000.6.11f1(6.8은 설치 해제됨). 12개 구성을 측정했다
      - D3D11·12
      - Vulkan(Windows·Linux·Android)
      - GLCore(Windows·Linux)
      - GLES3(Windows·Android·WebGL)
      - Metal(iOS·macOS)
    - 측정하지 못한 것
      - 콘솔: 모듈 라이선스가 필요하다
      - WebGPU: `PreprocessVariant`가 헤더만 돌려준다
      - GL 계열 프래그먼트: 버텍스 값에서 추론한다
    - 코어의 플랫폼·타깃·단계·설정·pragma define을 실측 생성 데이터(`unity-defines.generated.ts`)로 바꿨다. 손으로 적은 표는 지웠다
      - `UNITY_REVERSED_Z`·`UNITY_UV_STARTS_AT_TOP`·`UNITY_NEAR_CLIP_VALUE`는 Core API 헤더가 정의한다. 미리 정의하지 않는다
      - `UNITY_VERSION`을 `60060008`로 고쳤다
      - XR 키워드 4개는 묵시적으로 선언된 키워드로 다룬다
    - `pnpm check:unity-defines`: 측정한 프로그램 87개를 코어가 그대로 다시 만드는지 지킨다
    - 키워드 그룹 재평가 1차
      - 켜는 곳(URP C#) 기준으로 다시 묶었다
      - "Renderer Feature" 섹션을 새로 만들었다
      - "Engine / Platform"은 "오브젝트 / 엔진 상태"로 바꿨다
      - `_GBUFFER_NORMALS_OCT`·`_RENDER_PASS_ENABLED`·`_ENABLE_ALPHA_OUTPUT`을 머티리얼에서 URP Asset / Renderer로 옮겼다
      - 라이트맵 키워드를 GI에서 엔진 상태로 옮겼다
  - [x] 보강(2026-12-01): 측정하지 못했던 플랫폼 — f1c50236. 사용자 요청은 "Unity로 빌드할 수 있는 플랫폼은 모두 지원, 측정할 수 없으면 추론·외부 자료·구조 대조로". 결과는 같은 리뷰 문서의 "보강" 절
    - 결정(사용자): Built-in RP 전용 키워드·옵션은 지원하지 않는다(Unity의 지원 중단 예정)
    - 플랫폼 12개 → 28개(전처리 12, 컴파일 1, 추론 15)
    - 컴파일 결과 탐침(`DefineProbeExtra.cs`, 이름마다 상수의 비트 하나): WebGPU를 측정했고, GL 프래그먼트 추론을 측정으로 바꿨다. 전처리 결과와 어긋난 곳은 0이다. 데스크톱·웹 GLES3에서는 컴파일 때만 `UNITY_FRAMEBUFFER_FETCH_ENABLED`가 붙는다
    - 에디터 응답(`GetShaderPlatformKeywordsForBuildTarget`, 모듈 없이 답한다): 콘솔·tvOS·visionOS·UWP·Embedded Linux·QNX의 `BuiltinShaderDefine` 묶음을 실측했다
    - 식별 이름(`SHADER_API_*`·`UNITY_PLATFORM_*`)은 Unity 매뉴얼과 소스 가드로 추론했다. 근거는 `summarize-define-probe.mjs` `INFERRED_PLATFORMS`와 fixture의 `evidence`에 있다
    - 콘솔 API 헤더(`UnityPlatforms/...`, 비공개) 자리에 Core `API/D3D11.hlsl`을 읽는다(`PLATFORM_API_HEADER_STAND_INS`)
    - 검사: `check:unity-defines`가 컴파일 프로그램 78개도 다시 만드는지 본다. 코어 테스트가 28개 플랫폼 모두에서 Lit ForwardLit을 진단 0으로 읽는지 본다
    - 남은 일
      - `.compute`·`.raytrace` 파일의 단계 define(`SHADER_STAGE_COMPUTE` 등): 지금은 프래그먼트로 읽는다
      - 추론 플랫폼을 실측으로 바꾸는 일: 해당 모듈을 설치하고 `DefineProbe.Run`을 다시 돌린다
  - [x] 재측정(2026-12-01): tvOS·visionOS·UWP 모듈 설치(사용자) — 23b371f2. 결과는 같은 리뷰 문서의 "재측정" 절
    - 플랫폼 28개: 전처리 16, 컴파일 1, 추론 11
    - 추론했던 4개의 base·타깃·pragma는 실측과 같았다. 틀린 것은 라이트맵 인코딩 Low·Normal뿐이다
    - 원인: 에디터 묶음의 라이트맵 이름은 플랫폼 상수가 아니라 그 빌드 타깃에 저장된 프로젝트 설정값이다. 추론 플랫폼의 인코딩 표는 이제 모바일·데스크톱 패턴(vulkan-android·d3d11)에서 가져온다
    - 탐침은 기준 측정 전에 설정을 기본값(Linear, XYZ, Platform Default, Normal)으로 맞춘다(`ApplySettingDefaults`). 전에는 앞 실행이 남긴 값을 읽어 Run과 RunExtra가 어긋났다
  1. 사용 목록 뽑기(스크립트): URP·URP Config·Core·Built-in 소스에서 `#if`·`#ifdef`·`#ifndef`·`#elif`·`defined()`가 검사하는 이름 중, 어디서도 `#define`되지 않고 어떤 `#pragma multi_compile*`·`shader_feature*`·`dynamic_branch*`로도 선언되지 않는 이름. 이것이 "밖에서 들어와야 하는" 후보다. 이름마다 쓰는 파일 수와 대표 위치를 함께 적는다
  2. 분류: 플랫폼(`SHADER_API_*`, `UNITY_REVERSED_Z`, `UNITY_UV_STARTS_AT_TOP`, `UNITY_NEAR_CLIP_VALUE` …), 단계(`SHADER_STAGE_*`), 컴파일러(`UNITY_COMPILER_*`, `SHADER_TARGET`, `UNITY_VERSION`, `SHADER_AVAILABLE_*`), 설정(`BuiltinShaderDefine` 열거형: `UNITY_NO_DXT5nm`, `UNITY_COLORSPACE_GAMMA`, `UNITY_LIGHTMAP_*_ENCODING` …), 기기 기능(`UNITY_DEVICE_SUPPORTS_*`, wave, `UNITY_FRAMEBUFFER_FETCH_AVAILABLE` …), 엔진 지시문이 펼치는 키워드(`multi_compile_instancing`, `multi_compile_fog` 같은 단축 지시문, `STEREO_*` 같은 XR 키워드), 그 밖(Shader Graph 생성 코드용, 죽은 분기, 오타)
  3. 실측: `tools/oracle/unity-project`(Unity 6000.6.8f1 배치 모드)에서 후보 이름마다 `#if defined(X)` 표지와 값을 내보내는 탐침 셰이더를 만들고, `ShaderData.Pass.PreprocessVariant`를 플랫폼(D3D11, Vulkan, Metal, GLES3, WebGPU)·단계별로 돌려 실제로 정의되는 이름과 값을 뽑는다. 설정 define은 Player·Graphics 설정을 바꿔 가며 같은 방식으로 본다. 단축 지시문은 실제로 어떤 키워드로 펼쳐지는지 본다
  4. 표로 남긴다: `docs/reviews/unity-injected-defines-<날짜>.md`(이름, 분류, 플랫폼별 값, 출처, 지금 코어에 있는지, 판정)
  5. 고친다: `UNITY_PLATFORM_DEFINES`를 실측값으로 채우고 플랫폼을 늘린다. `LEGACY_NON_KEYWORD_MACROS`에서 define과 키워드를 가른다. 빠진 단계·설정 define을 넣는다. 실측 출력은 fixture로 두고 검사(`check:keywords` 확장 또는 새 검사)가 다시 어긋나지 않게 지킨다
- 1. 설정 모델(URP Asset 인스펙터 방식) — [x] 조사 완료(2026-12-01) — dc91ae62. 결과: `docs/reviews/urp-settings-keywords-2026-12-01.md`
  - 결과 요약
    - 키워드는 세 층이 다 맞아야 켜진다: 빌드에 남는가(ShaderFeatures·prefiltering), 설정이 허락하는가, 장면이 그 상황인가. 장면 조건은 "장면 가정"으로 따로 둔다
    - 근거 소스는 6000.6.11f1 PackageCache의 URP 17.6.0이다. `PackageLoader/Packages/...universal`은 17.5.0이라 쓰지 않았다
    - 6.x에는 Native RenderPass 설정이 없다. Deferred면 `_RENDER_PASS_ENABLED`가 항상 켜진다
    - 기존 프리셋: `lit-reflection-probes`는 틀림(Forward에서 `_REFLECTION_PROBE_ATLAS`), `lit-deferred-decals`는 `_RENDER_PASS_ENABLED` 빠짐, `lit-forwardplus`는 반사 프로브 키워드 빠짐. 고치는 것은 3단계
  - 설정 → 키워드의 근거는 URP 소스에서 찾는다(위 요약의 버전)
    - `Editor/ShaderBuildPreprocessor.cs`: 에셋·렌더러 설정 → `ShaderFeatures` 플래그
    - `Editor/ShaderScriptableStripper.cs`: 플래그 → 빌드에 남는 키워드
    - `Runtime/`(`ForwardLights`, `MainLightShadowCasterPass`, `AdditionalLightsShadowCasterPass`, `DeferredLights`, `LightCookieManager`, `ScreenSpaceAmbientOcclusionPass`, Decal 패스 …): 런타임에 켜는 조건
  - 설정 항목마다 켜는 키워드를 근거(파일:줄)와 함께 표로 만든다(`docs/reviews/urp-settings-keywords-<날짜>.md`)
  - 묶음(인스펙터 순서를 따른다)
    - Rendering: 렌더링 경로(Forward, Forward+, Deferred, Deferred+), Depth priming(Native RenderPass는 6.x에 설정이 없다)
    - Lighting: 주광(per-pixel), 추가광(끔·정점·픽셀), 라이트 쿠키, 라이트 레이어, 반사 프로브(블렌딩, 박스 투영, atlas), Probe Volume(L1·L2)
    - Shadows: 주광·추가광 그림자, 캐스케이드 수, 소프트 그림자 품질
    - Renderer Features: SSAO, Decal(DBuffer·Screen Space, 노멀 블렌드), Screen Space Shadows
    - Post-processing: 후처리·최종 블릿·HDR 출력 관련 키워드(지금 "포스트 프로세싱" 섹션의 것)
  - 엔진 설정: Player(색 공간, Graphics API → 플랫폼과 연결), Graphics(라이트맵 인코딩, 노멀맵 인코딩, 셰이더 정밀도 모델), XR(Single Pass Instanced)
  - 플랫폼: 0단계의 28개(`UNITY_PLATFORM_IDS`). 고르면 그 define 묶음이 들어간다. 추론한 플랫폼은 화면에 "추론"으로 표시한다(`unityPlatformSource`)
  - 머티리얼 키워드(`_NORMALMAP`, `_EMISSION` …)는 셰이더마다 다르므로 설정 모델 밖에 두고, 지금처럼 개별로 켠다
- 2. 화면
  - 분석기 도구에 "렌더링 환경" 영역: 인스펙터처럼 접는 섹션과 토글·드롭다운. 맨 위에 플랫폼과 품질 프리셋
  - 품질 프리셋은 설정 값 묶음이다. 기준은 Unity URP 템플릿 에셋(`PackageLoader/Assets/Settings/PC_RPAsset.asset`·`Mobile_RPAsset.asset`, 렌더러는 `PC_Renderer`·`Mobile_Renderer`). 값을 하나 바꾸면 이름이 Custom이 된다
  - 개별 키워드 탭은 고급으로 남긴다. 설정이 정한 값 위에 덮어쓰며, 덮어쓴 키워드는 표시한다
  - 현재 셰이더 컨텍스트 목록에는 어느 설정이 그 키워드를 켰는지 보인다
- 3. 기존 프리셋 점검: 새 모델로 옮기면서 판정한다. 이미 의심스러운 것
  - Lit+Reflection Probes의 `_REFLECTION_PROBE_ATLAS`: Forward+(cluster) 전용인지
  - Lit+Forward+에 `_LIGHT_LAYERS`·`_LIGHT_COOKIES`·`_SCREEN_SPACE_OCCLUSION`을 함께 켜는 것이 기본 Forward+로 맞는지
  - Lit 기본에 `INSTANCING_ON`(머티리얼 체크박스)과 추가광 그림자가 들어가는 것이 기본으로 맞는지
  - Deferred Decals: 디퍼드에서 DBuffer와 `_DBUFFER_MRT3` 조합, `_GBUFFER_NORMALS_OCT`(Accurate G-buffer normals 옵션)
- 4. 추가 후보(품질 프리셋이나 설정 조합으로): Deferred, Deferred+(GBuffer + `_CLUSTER_LIGHT_LOOP`), 모바일 품질(Mobile_RPAsset 기준), XR Single Pass Instanced, Unlit·SimpleLit·BakedLit 기본
- 5. 구현: 설정 정의(설정 → 키워드·define 표를 데이터로), i18n(ko·en, 나머지는 R9), 검사 통과, 도움말(analyzer-keywords) 갱신
  - [x] 설정 → 키워드 규칙 모듈(2026-12-01) — 436f0c95. 2단계 화면보다 먼저 만들었다(화면이 이 데이터를 쓴다)
    - `src/scripts/shader-ide/rendering-environment.ts`: 설정(`RenderingEnvironmentSettings`) + 장면 가정(`SceneAssumptions`) + 플랫폼 + 패스 종류 → URP 키워드(`resolveRenderingKeywords`). 데칼 기법은 `resolveDecalTechnique`. 템플릿 값은 `PC_TEMPLATE_SETTINGS`·`MOBILE_TEMPLATE_SETTINGS`, 모델이 다루는 키워드는 `RENDERING_ENVIRONMENT_KEYWORDS`
    - 플랫폼 조건은 측정한 base define으로 본다(`unityPlatformDefines`, `SHADER_API_MOBILE` 등). Meta Quest(`vulkan-quest`)는 XR 모바일로 본다
    - 테스트: `tests/analysis-core/rendering-environment.test.ts`(PC·Mobile 템플릿 표, 아틀라스·디퍼드, 데칼 기법, XR 소프트 그림자·APV)
  - 구현 순서(2026-12-01 사용량 한도로 한 번 멈춘 뒤 2026-12-02에 마침)
    1. [x] 상태와 저장 — d93914b5. `state.renderingEnvironment`(플랫폼, 설정, 장면 가정, 엔진 설정, 덮어쓰기)는 따로 저장한다(`shader-viewer-v2.renderingEnvironment.v1`). 매크로 저장 스키마는 그대로다. 내보내기·가져오기 파일에는 아직 들어가지 않는다
    2. [x] 분석에 연결 — d93914b5
       - 프로필 토큰: 키워드 목록에 `@platform:<id>`, `@setting:<이름>=<값>`, `KEYWORD@<패스 종류>`를 넣는다(`splitProfileKeywords`). 캐시 키와 인덱스·분석 선택이 그대로 따라온다. 기본 환경은 토큰을 보내지 않는다
       - 패스 종류는 Pass 이름에서 정한다(`splitProfileKeywords` 안의 `unityPassKindOf`: Forward*·GBuffer*·DepthNormals*, 단독 파일은 forward)
       - `highlightEnabledMacros`는 UI가 읽는 실효 집합(forward 패스)이다. 개별 탭에서 환경 키워드를 바꾸면 덮어쓰기로 기록한다(`overridesFromEnabled`)
       - 지금까지 플랫폼은 분석기 기본값(d3d11)뿐이었다. 이제 환경의 플랫폼이 분석에 들어간다
    3. [x] 2단계 화면 — b5717d0f
       - 매크로 탭에 "렌더링 환경"(프리셋과 개별 매크로 사이). 맨 위 플랫폼(추론한 플랫폼은 "추론" 표시)·품질 프리셋(PC·Mobile, 값을 바꾸면 사용자 지정), 접는 섹션 Rendering·Lighting·Shadows·Renderer Features·Other·Player · Graphics·장면 가정, 맨 아래 이 환경이 켜는 키워드(Forward 패스)와 덮어쓰기(지우기 버튼)
       - 설정 이름은 Unity 인스펙터 이름(영어) 그대로, 장면 가정과 화면 글은 4개 언어(zh·ja는 R9 검수)
       - 선택 행은 공용 컴포넌트로 뺐다(`highlight-selector-row.ts`). 키워드 그룹과 환경 설정이 같이 쓴다
    4. [x] 3·4단계 — e47fab94
       - 프리셋 = 머티리얼·오브젝트 키워드(`macroNames`) + 렌더링 환경(`environment`: 품질 프리셋 + 다른 값). 프리셋을 고르면 환경도 바뀐다(플랫폼과 엔진 설정은 그대로, 덮어쓰기는 지운다)
       - 판정대로 고침: `lit-default`는 PC 템플릿(Forward+), `lit-reflection-probes`는 Forward+ + 회전(아틀라스가 실제로 켜지는 경로), `lit-deferred-decals`는 Deferred + Accurate normals + Automatic 데칼(D3D11에서 DBuffer MRT3) + 데칼 레이어(`_RENDER_PASS_ENABLED`가 따라온다), `lit-forwardplus`는 PC 템플릿 + 쿠키 광원(반사 프로브 키워드가 따라온다), `lit-lightmapped`는 Shadowmask Mixed 광원(장면 가정)
       - 추가: `lit-deferred`, `lit-deferred-plus`, `lit-mobile`(Mobile_RPAsset), `lit-xr-single-pass`(`STEREO_INSTANCING_ON`). Unlit·SimpleLit·BakedLit 기본은 넣지 않았다(조명 키워드가 거의 없어 Lit 프리셋과 차이가 머티리얼 키워드뿐)
       - 프리셋 판별은 현재 플랫폼 기준이다(`detectHighlightMacroPresetId(values, platform)`)
       - `check:keywords`: 머티리얼 키워드는 대상 Pass가 선언해야 하고(묵시적 XR 키워드 제외), 환경 키워드까지 합친 집합은 그룹당 하나여야 한다
       - zh·ja 프리셋 이름·설명은 원래대로 영어 대체(R9)
    5. [x] i18n(ko·en)·도움말 갱신, 전체 검사 — b397bb63
       - i18n은 2·3단계 커밋에 이미 들어갔다. 도움말 `analyzer-keywords`(ko·en)에 "렌더링 환경" 절(플랫폼·추론 표시, 품질 프리셋, 섹션, 장면 가정, 패스별 키워드, 덮어쓰기)을 새로 쓰고, 프리셋 표를 16개로 고쳤다(프리셋이 환경을 함께 정한다). `display-settings`의 설정 초기화 설명에 렌더링 환경을 더했다
       - 검사: check, test:core, check:keywords(presets=16), check:unity-defines, check:oracle, check:core-preprocess, check:host-bridge, check:runtime, check:ide-layout, build 모두 통과
    6. [x] 6단계: 아래 6 — 16a5bc53
- 6. 확인: 플랫폼·프리셋·설정을 바꿔 LitForwardPass.hlsl·Lit.shader에서 흐려지는 `#if` 구간이 Unity 실측(0의 oracle)과 맞는지 본다
  - [x] 완료(2026-12-02) — 16a5bc53. 결과 `docs/reviews/rendering-environment-oracle-2026-12-02.md`
    - 0단계 oracle은 d3d·gles3에서 키워드 하나씩만 켠 것이라, 환경 사례를 새로 쟀다: 프리셋 12 × 플랫폼 6(d3d11, vulkan-windows, vulkan-android, gles3-android, metal-ios, metal-macos) + 엔진 설정 5 × 2, Lit 4개 Pass, 프로그램 492개(Unity 6000.6.11f1, 실패 0)
    - 사례는 뷰어와 같은 경로로 만든다(프리셋 → 환경 → 프로필 토큰 → Pass별 키워드, `tools/oracle/environment-cases.mjs`). Unity 쪽은 `EnvironmentOracle.cs`
    - 결과(6.6.11 소스로 대조): 줄 일치 99.979%, 파일 완전 일치 99.731%. LitForwardPass·LitGBufferPass·LitDepthNormalsPass는 Lit+Probe L2를 뺀 모든 사례에서 Unity와 줄 단위로 같다. `Lit.shader`는 HLSL 블록에 지시문만 있어 비교할 줄이 없다
    - 고침: 스테이지 접미사 키워드 선언(`*_fragment`, `*_vertex` …)은 그 스테이지에서만 `<KEYWORD>_KEYWORD_DECLARED`를 정의한다(키워드 자체는 모든 스테이지. 처음에 둔 "Vulkan은 예외"는 아래 "R11 남은 일" 1에서 바로잡았다). 0단계 oracle에도 있던 차이인데 `check:oracle`이 프래그먼트만 봐서 숨어 있었다
    - 코어 문제가 아닌 차이: Probe L2의 `SAMPLE_GI` 여러 줄 호출 뒤 Unity의 `#line`이 2줄 어긋난다. 저장소 소스(6.6.8)와 6.6.11의 `ProbeVolume.hlsl`이 다르다
    - 검사: `pnpm check:environment-oracle`(저장소 소스 기준 99.88%, 기준값 `thresholds.json` `environmentOracle`). `check-oracle.mjs`에 `--oracle`·`--sources`·`--by-profile`·`--thresholds <key>`를 더했다
    - 전체 검사 통과: check, test:core(84), check:keywords, check:unity-defines, check:oracle, check:environment-oracle, check:core-preprocess, check:host-bridge, check:runtime, check:ide-layout, build, check:index(결정적, 인덱스 변화 없음), check:file-view
    - 남은 일
      - Android(vulkan·gles3)의 Lit+DOTS: Unity는 `SHADER_TARGET >= 45` 분기, 코어는 `DOTS.hlsl`의 `#pragma target 3.5 DOTS_INSTANCING_ON`대로 3.5. DefineProbe로 DOTS 키워드의 타깃을 재서 정한다
      - vulkan-windows ForwardLit 버텍스에서만 `_SURFACE_TYPE_TRANSPARENT_KEYWORD_DECLARED`가 빠진다(한 줄, 규칙 모름)
      - 저장소 `Packages/`를 6000.6.11f1 소스로 다시 맞출지(R10과 함께 판단)(→ "R11 남은 일" 4에서 맞췄다)
- R11 마무리 점검(2026-12-02) — e0781133
  - [x] 정리
    - `check-oracle.mjs`의 손으로 적은 `PLATFORM_DEFINES`·`STAGE_DEFINES`를 지웠다. 0단계에서 코어가 실측 데이터로 바뀐 뒤 어댑터가 쓰지 않던 것이다
    - 프리셋 적용과 설정 초기화가 같은 계산을 따로 하던 것을 `presetSelection`(환경 + 실효 키워드)으로 합쳤다. 초기화는 전에는 기본 플랫폼으로 프리셋 키워드를 풀었다가 환경 키워드를 다시 걸렀다. 이제 머티리얼 키워드에 환경 키워드를 바로 더한다
    - 파일 안에서만 쓰는 export를 거뒀다(`RENDERING_ENVIRONMENT_STORAGE_KEY`, `RENDERING_PASS_KINDS`, `environmentBaseKeywords`, `unityPassKindOf`)
  - [x] 확인
    - 프로필 토큰 형식(`@platform:`, `@setting:`, `KEYWORD@kind`)은 뷰어(`profileKeywordTokens`), 분석기(`splitProfileKeywords`), oracle 사례(`environment-cases.mjs`), 코어 어댑터가 같은 함수를 쓴다
    - Unity 도구 셋(DefineProbe, DefineProbeExtra, EnvironmentOracle)은 플랫폼 표·그래픽 API 전환·설정 변형을 DefineProbe 하나에서 가져온다. 스테이지 목록은 일부러 다르다(DefineProbe는 geometry·hull·domain까지 잰다)
  - 남은 일(기능, 정리 밖)
    - 2단계 화면 설계의 "현재 셰이더 컨텍스트 목록에 어느 설정이 그 키워드를 켰는지 보인다"는 만들지 않았다(→ 아래 "R11 남은 일" 2)
    - 키워드 JSON 내보내기·가져오기에 렌더링 환경이 들어가지 않는다(→ 아래 "R11 남은 일" 3)
    - zh·ja의 프리셋 이름·설명과 환경 화면 글 검수는 R9
- R11 남은 일(2026-12-02, 사용자 요청 "R11의 남은 일과 R10을 수행한다")
  1. [x] Android DOTS 타깃과 Vulkan의 스테이지 선언 — 477d73bf
     - 측정 도구 `Assets/Editor/DotsTargetProbe.cs`(합성 셰이더, 플랫폼 8개 × DOTS 켬·끔)
     - Unity는 Pass의 pragma를 모든 플랫폼에 대해 한 번에 모은다. 어느 플랫폼이든 들어가는 분기의 pragma는 모든 플랫폼에서 유효하다: `#if defined(UNITY_PLATFORM_ANDROID)` 안의 키워드 선언이 d3d11에서도 선언되고, `DOTS.hlsl`의 Android용 `#pragma target 3.5 DOTS_INSTANCING_ON`이 있어도 다른 분기의 4.5가 이겨 Android에서도 4.5다. `SHADER_API_MOBILE`은 이 수집에서 안 보인다(그 안의 선언은 어디서도 선언되지 않는다)
     - 고침: 전처리기 `otherPlatforms` — 플랫폼 매크로(`SHADER_API_*`, `UNITY_PLATFORM_*`)를 쓰는 조건을 실측 플랫폼(추론 제외)의 플랫폼 매크로로 다시 평가하고, 다른 플랫폼에서 들어가는 분기의 pragma를 `otherPlatform`으로 기록한다. `readPragmaFacts`는 그중 타깃과 키워드 선언만 쓴다
     - 한계: 현재 플랫폼 자체의 평가는 `SHADER_API_MOBILE`을 숨기지 않는다(URP·Core에 그 안의 pragma는 없다). 추론 플랫폼(Quest 등)의 플랫폼 매크로는 합집합에 넣지 않았다(`UNITY_PLATFORM_META_QUEST` 아래 키워드는 측정이 없다)
     - Vulkan: 6단계의 "Vulkan은 스테이지 접미사를 무시한다"는 틀렸다. Unity의 Vulkan 버텍스 출력에는 프로그램이 두 벌(프래그먼트 선언이 있는 것과 없는 것) 들어 있다. 코어는 이제 Vulkan도 다른 플랫폼처럼 스테이지별로 정의하고, 코어 어댑터가 Vulkan 버텍스 사례를 버텍스 + 프래그먼트 합으로 대조한다. 6단계 남은 일의 `SurfaceType.hlsl` 21줄이 이것이었다
     - 결과(6.6.11 소스): 줄 일치 99.982%, 조건부 99.976%, 파일 완전 일치 99.915%(전 99.731%). 남은 차이는 Probe L2의 `#line` 어긋남과 저장소 소스 버전뿐. 저장소 소스 기준 `check:environment-oracle` 99.883%·파일 완전 일치 99.83%
  2. [x] 키워드를 켠 설정 보이기 — 7ca0a8c9
     - 2단계 화면 설계의 "현재 셰이더 컨텍스트 목록에 어느 설정이 그 키워드를 켰는지 보인다"
     - 출처 계산(`bootstrap/rendering-environment-controls.ts` `environmentKeywordSources`): 켜진 스위치 하나씩 끄고, 선택 값은 다른 값으로 바꿔 보아 그 키워드가 꺼지면 출처다. 기본 플랫폼(d3d11)에서 꺼지면 플랫폼도 출처, 개별 매크로 탭의 덮어쓰기로 켠 것은 "개별 매크로 탭에서 켬". 엔진 설정은 키워드가 아니라 define을 바꾸므로 뺐다
     - 화면: 현재 셰이더 컨텍스트의 켜진 키워드 아래 "켠 설정: …" 한 줄(스위치 행, 선택 행 모두), 렌더링 환경 탭 아래 키워드 요약은 키워드마다 툴팁
     - 렌더링 환경 탭의 컨트롤 정의(`SECTIONS`, `valuesOf`, `withValue`)를 같은 새 모듈로 옮겼다(키워드 목록과 환경 탭이 함께 쓴다, 순환 import 없음)
     - 도움말 `analyzer-keywords`(ko·en), i18n 4개 언어(zh·ja는 R9 검수)
     - 1의 뒤처리: 합집합 규칙으로 `FoveatedRenderingKeywords.hlsl`의 `dynamic_branch _FOVEATED_RENDERING_NON_UNIFORM_RASTER`(visionOS Metal·PS5 분기, metal-visionos가 실측 플랫폼)가 모든 플랫폼에서 선언되어 `check:keywords`가 깨졌다(1 커밋 때 돌리지 않음). 키워드 목록 Engine / Platform에 넣었다
  3. [x] 키워드 JSON 내보내기·가져오기에 렌더링 환경 — 52b4f003
     - 내보내기 schemaVersion 3에 `renderingEnvironment`(플랫폼, 설정, 장면 가정, 엔진 설정, 덮어쓰기)를 넣는다
     - 가져오기: 환경이 있으면 `parseRenderingEnvironment`로 검사해(모르는 값은 기본값) 그 환경과 키워드를 함께 적용한다. 환경이 없는 예전 파일(schema 2)은 지금 환경을 두고, 환경과 다른 키워드는 덮어쓰기가 된다(전과 같다)
     - 도움말 `analyzer-keywords`(ko·en)의 "JSON 내보내기에는 아직 들어가지 않습니다"를 고쳤다
  4. [x] 저장소 `Packages/`를 6000.6.11f1로 — eca607f0(패키지), c0864657(oracle·기준값)
     - `node tools/sync-unity-packages.mjs --editor ".../6000.6.11f1"`(절차 `docs/guides/UNITY_PACKAGE_UPDATE.md`). 패키지 버전은 17.6.0 그대로, 내용이 바뀐 파일 8개와 새 파일 1개(Core `Runtime/Upscaling/AlphaUpscale.compute`)
     - `UNITY_SOURCE_EDITOR_VERSION`(UNITY_VERSION define)을 6000.6.11f1로. `check:unity-defines`의 "package sources from 6000.6.8f1" 메모가 없어졌다
     - 0단계 oracle을 6000.6.11f1로 다시 뽑았다(`OracleExport.Run`, 1092개, 실패 0, `pnpm oracle:build`). `check:oracle`: 줄 일치 99.96%, 조건부 100%, 파일 완전 일치 99.668%(전 95.289%). 오른 것은 Unity 출력 쪽이다: 6.6.8 출력과 대조할 때 나던 `EntityLighting.hlsl`·`AmbientProbe.hlsl`·`SphericalHarmonics.hlsl` 차이가 6.6.11 출력에는 없다(이 세 파일은 두 버전 소스가 같다. 6.6.11 출력을 6.6.8 소스와 대조해도 99.668%). `check:environment-oracle`: 99.982%, 99.976%, 99.915%
     - 기준값을 올렸다(`thresholds.json`: preprocessOracle 99.9 / 99.9 / 99.5, environmentOracle 99.97 / 99.97 / 99.9)
     - 언어 카탈로그(`gen:unity-language-catalog`)는 내용 변화가 없었다. 골든 테스트 줄 번호도 그대로 통과

#### 사람 작업
- `src/data/symbol-descriptions.json`에 핵심 심볼 설명 쓰기(1~3문장, 검수한 글만)
- Search Console·Bing 등록과 sitemap 제출
- `npx wrangler login`, Cloudflare Pages의 git 자동 빌드 끄기(배포는 로컬 `pnpm deploy:pages`)
- Unity 패키지 소스 게시 라이선스 확인(§8 7)
- `docs/reviews/definition-sample-2026-11-21.md` 판정 열 채우기(§2.3.3)
- D1 브라우저 자동화: Playwright 같은 의존성을 들일지 정하기

### 인수인계 (2026-12-02 갱신)
- 현재 상태
  - Phase 0~7 완료. 우선 작업 NC·PA, 점검 A~C 완료. 남은 개발 작업은 위 "남은 작업과 우선순위"(R1~R7)다
  - 2026-11-26 진행: R1(`0101bbd5`), R2(`98be1fce`), R3(`0e431cbe`), R4(`b6e9cc0a`, `cc17fbf3`, `a688e83b`) 완료. 묶음 검증(`pnpm verify`)은 `check:runtime` 수정 뒤 전 단계 통과
  - R7 1단계 일부 완료: 한 줄 행·종류 배지 하나·200개씩 점진 렌더·편집기 도구줄 숨기기(`966e614e`), 종류 이름 번역(`2cbf4cd9`, `4d5d1e9c`)
  - R7 완료(2026-11-27): 상단 Files 탭(`/ide/files/` 링크), Index 칩·키보드·주소 상태·행 간격. 모바일 폭 확인만 남았다
  - R5 점검 완료(2026-11-27): 확인표와 효과 없는 옵션 숨김. 흐림 합치기·"모든 프로그램" 제거까지 반영
  - 사용자 요청(2026-11-27) — a92499f8: 상단 탭 "Shader Viewer"를 4개 언어 모두 "Shaders"로(탭, noscript, SEO 제목, 그래프 열기 문구, 도움말 문서). 좌측 파일 트리의 펼침 화살표 클릭 수정(화살표가 버튼 밖이라 클릭 처리가 없었다). 파일 아이콘을 확장자별 모양·색으로(.shader FileBox 보라, .hlsl FileCode 파랑, .compute FileCog 주황, .cginc FileText 초록, 워크스페이스 트리도 같다)
  - 사용자 요청(2026-11-27) — d7b4cfde: 파일·아웃라인 패널 머리를 하나로 맞췄다. 아웃라인도 제목+부제("이 파일의 심볼")와 오른쪽 접기 버튼, 같은 grid CSS를 쓴다. 두 패널 모두 왼쪽에 있으니 접기 화살표도 같게(펼침 ←, 접힘 →; 전에는 아웃라인만 오른쪽 패널처럼 반대였다). ko 제목 "Outline"을 "아웃라인"으로
  - 사용자 요청(2026-11-27) — b359c69a: 편집기 툴바의 뒤로·앞으로·내보내기·링크 복사·임베드 복사를 아이콘 버튼으로(이름은 aria-label과 툴팁). 모바일에서 보기 선택이 남은 폭만 써서 한 줄에 들어간다. 파일 페이지 하단 Full source의 "Open IDE root"(`/?file=` 링크)를 "Open in IDE"(그 파일의 정식 주소)로: `/?file=`도 맞는 파일을 열었지만, 루트 페이지 제목이 남고 정식 주소가 아닌 링크였다. 접힌 채 시작하는 패널은 내용이 HTML에 그대로 있어 색인에 문제없다(check:seo-indexability 통과)
  - 사용자 요청(2026-11-27) — ff52e71c: 사이트 아이콘을 사용자가 고른 C안(코드 괄호 안의 셀 셰이딩 구체, `book/public/favicon.svg`)으로
  - 사용자 요청(2026-11-27) — 4536915a: 매크로 연결의 "현재 셰이더 컨텍스트"가 Pass가 선언한 키워드 전부를 보인다(아래 목록에도 있으면 어느 목록인지 적는다). 패키지가 선언하는데 목록에 없던 키워드 95개를 "포스트 프로세싱"(37)과 "2D / Nature / 유틸리티"(58) 섹션으로. 키워드가 아닌 Unity 설정·기기 define 15개(UNITY_COLORSPACE_GAMMA, UNITY_NO_DXT5nm, 라이트맵 인코딩, 셰이더 정밀도, wave·16비트 등, URP/Core 소스가 검사하는 것만)를 "Unity 설정 / 기기" 섹션으로: 분석 코어 `UNITY_SETTING_DEFINES`, 켜면 선언 없이도 1로 정의된다. check:keywords는 이 define들을 선언 검사에서 뺀다
  - R6 1단계 완료(2026-11-27): 분석기 오른쪽 패널(기본 접힘, 아이콘)
  - R8 완료(2026-12-01): Documents 탭 재디자인, ko·en 문서 10개 재작성, 스크린샷 도구(`pnpm shots:help`)
  - 다음: R9(언어 10개·i18n 검수). R6 2단계는 끝났다(276e382f). R11은 남은 일까지 모두 마쳤다(2026-12-02, 저장소 `Packages/`도 6000.6.11f1). R10은 끝났다(2026-12-02, 1~6단계. TS 7은 `@astrojs/check`가 지원하지 않아 6에 머문다). R10 뒤 구조 개선 후보는 R10 "R10 뒤에 할 만한 구조 개선"(R10 "진행"·"남은 것"). 문서 사이드바 머리("SITEMAP", "Help Documents", 검색 칸)는 zh·ja에서 아직 영어다(R9 검수 대상)
  - 2026-12-02 추가 진행
    - 작업 저장·워크스페이스 W1~W7 완료(R10 "작업 저장·워크스페이스 검토"). 워크스페이스는 IndexedDB(`state/workspace-store.ts` `WorkspaceStore`)에 파일 단위로 저장되고, 여러 탭은 revision과 `BroadcastChannel`로 서로 덮어쓰지 않고 합친다. 분석기는 전처럼 메모리 상태를 동기로 읽는다
    - 폴더 이름 `src/scripts/shader-viewer-v2` → `src/scripts/shader-ide`(f48cc200). 저장 키·CSS 클래스·`ViewerV2*` 타입 이름은 그대로다
    - R10 남은 것 중 쓰지 않는 의존성 검사(2c0318ac)와 pnpm 11.7.0 고정(83d6c2de) 완료
  - 다음 첫 작업: 이 문서 압축(사용자 요청 2026-12-02, 아직 시작 안 함). 약 1,400줄 중 §9 "남은 작업과 우선순위"(약 520줄)와 §3.11~3.13(약 330줄)이 대부분이다
    - 남길 것: §0 요약, §2 목표·완료 조건, §3 중 지금 코드가 따르는 설계 결정(레이어, 핵심 결정, Index v5 모델, 프로파일·마스크 규칙, SEO 규칙), §6 검증 전략, §7 리스크, §8 결정, 남은 작업 목록, 인수인계(현재 상태·작업 규칙·코드 위치·색인 행 형식·브라우저 확인 방법)
    - 옮길 것: 끝난 단계·R 항목의 진행 기록, 날짜별 사용자 요청 기록, 개정 이력, 조사 메모는 `docs/plans/IDE_INTELLISENSE_REBUILD_LOG.md`(이력)로 옮기고 계획 문서에는 한 줄 요약과 커밋 해시만 둔다
    - 끝난 항목의 상세 설계(§3.11~3.13 중 구현이 끝난 부분)는 코드 위치와 규칙만 남기고 나머지는 이력으로
    - 옮긴 뒤 다른 문서·코드 주석이 이 문서의 절 번호(§3.10, §3.11.2 P6, §3.11.7 등)를 가리키는 곳을 찾아 맞춘다(`rg "§3\.|§9|§8" docs src tools`)
  - §8 결정에 따른 작업(2026-12-02 결정, 아직 시작 안 함) — c0d22bb2에 기록
    - D1 도움말 문서 zh·ja 판 작성(ko·en 10편 기준). 스크린샷은 영어판 한 벌로 통일. R9의 나머지 언어는 문서를 영어로 보인다
    - D2 명세의 Unity/URP 버전 표기를 최신(6000.6.11f1)으로. 버전 하나만 두는 방침을 명세에 적는다
    - D3 문서에서 `PackageLoader/` fallback 언급 제거
    - D4 워크스페이스 `.shader` 기본 프로파일이 "그룹마다 첫 키워드"인지 확인하고 아니면 맞춘다(fixture 포함)
    - D5 hreflang·sitemap이 파일·심볼 페이지를 영어 하나로, IDE 주요 화면·문서만 언어별로 내는지 확인하고 맞춘다
    - D6 브랜딩 "Unity Shader Web IDE": `site-config.ts`, 설명, 제목 접미사, 구조화 데이터, OG 카드, 새 OG 이미지
    - D7 `headless-chrome.mjs` 기반 수동 동작 확인 도구(페이지 열기·편집기·호버·워크스페이스 저장)
    - V2 이름 정리와 편집기·모델 `any` 타입은 한 단계로 함께 한다(사용자 요청). `any` 37곳(10개 파일)은 monaco-editor 0.58 타입(`editor.IStandaloneCodeEditor`, `editor.ITextModel`, `Position`, `Uri`)으로 바꾼다. 예외: `routing-help-docs.ts` JSON은 `unknown`으로 좁혀 읽고, `_commandService`(비공개 필드)는 좁은 캐스트에 주석, `(document as any).fonts`는 캐스트 제거
  - 남은 작은 정리(R9 전에 해도 되고 따로 해도 된다)
    - 이름에 남은 V2: CSS 클래스 `.shader-viewer-v2-*`(약 1,300곳)와 `src/styles/shader-viewer-v2.css`, `ViewerV2*` 타입, 로그 접두사 `[shader-viewer-v2]`, Monaco owner 문자열. 저장 키(`shader-viewer-v2.virtual-workspace:…`, `shader-viewer-v2:…`)와 IndexedDB 이름(`shader-viewer-v2-preprocess-cache` 포함)은 사용자 데이터라 바꾸지 않는다. CSS 클래스를 일괄로 바꿀 때 `-preprocess-cache`가 같은 모양이라 함께 바뀌지 않게 주의
    - 편집기·모델 객체 타입(`state.editor`, `byFileId`의 모델)이 아직 `any`다(R10 "Monaco 타입")
    - W4 충돌 사본(같은 파일을 두 탭이 동시에 고침)은 검사 fixture로만 확인했다. 브라우저에서는 두 탭을 번갈아 고치는 경우만 확인
    - `navigator.storage.persist()`: Firefox가 권한 창을 띄워 넣지 않았다. 넣는다면 사용자가 무언가 저장할 때 한 번
  - 시작하기 화면 개편(요청, 2026-11-26) — `ba2e6ced`: 자주 보는 파일을 주제 11개(표면 셰이더, 조명·BRDF, 그림자, 좌표 변환, 수학·색, 깊이·화면 텍스처, 후처리, 디퍼드, 파티클·지형·2D, 컴퓨트, 레거시)로 골라 카드로 보인다. 목록은 `bootstrap/quick-start.ts`의 `TOPICS`이고, 없는 경로는 빠진다
  - 남은 확인: R1 배포본 응답 헤더(배포 뒤). R4 모바일 폭은 2026-12-01에 확인·수정했다(R4 진행 항목)
  - 뷰어는 v2 워커·v2 데이터 없이 동작한다. 패키지 파일은 Index v5, 워크스페이스 파일은 새 코어 워커가 답한다
  - 검증은 `pnpm verify` 하나로 돈다(약 3분). 상황별 조합은 `docs/guides/VERIFICATION_COMMANDS.md`
- 작업 규칙과 주의
  - 큰 단계가 끝나면 마무리 점검(리팩터링·정리·규약)을 별도 커밋으로 한다(§9 머리말)
  - 새 기능은 파일 뷰 항목이나 `route()`를 거치는 질의로만 넣는다(§3.11.2 P6)
  - 브라우저 확인 기준은 §3.11.7 고정 기준선이다. 참조 검색 액션은 이 Monaco 빌드에 없다
  - 비활성 범위 장식은 `inlineClassName`(`shader-viewer-v2-inactive-branch-range`)을 쓴다. `className`만 보면 0줄로 잘못 센다
  - 브라우저 저장 키 이름공간은 `urp-17.5.0`(`VIEWER_STORAGE_VERSION_DIR`)으로 유지한다. 저장된 워크스페이스·세션을 잃지 않기 위해서다. 워크스페이스는 IndexedDB `shader-viewer-v2.virtual-workspace:urp-17.5.0`에 있다(옛 localStorage 키는 처음 열 때 옮기고 지운다)
  - v5 색인(`book/public/generated/v5/`)은 git에 없다. `pnpm build`·`pnpm dev`가 입력이 바뀌었을 때만 만든다(약 36초, `tools/_lib/index-build.mjs`). 무조건 다시 만들려면 `node tools/ensure-index.mjs --force`
  - `pnpm deploy:pages`는 실제로 배포한다. 검증 목적으로 돌리지 않는다
- 코드 위치
  - 코어: `services/file-view.ts`(`fileViewFromIndexUnit`·`fileViewFromUnits`·`projectOccurrence`·`SEMANTIC_LEGEND`·`ROLE_CODE`), `unit/package-units.ts`(`PackageUnits.unitsFor`), `services/semantic-tokens.ts`
  - 워커 `worker/analysis-v5-worker.ts`: `fileView`(패키지 `packageUnitsFor`, 워크스페이스 `allUnits`), `keywordContext`
  - 브리지 `bootstrap/index-v5-bridge.ts`: 프로파일 `resolveProfile`·`profileKey`, 파일 뷰 `indexFileView`·`workerFileView`, 위치 질의 `definitionAt`·`referencesAt`·`hoverAt`·`outlineOf`
  - 메인 `bootstrap/file-view-controller.ts`, provider `bootstrap/monaco-provider-registry.ts`, 키워드 변경 `preprocess-analysis-controller.ts` `applyAnalysisProfileChange`
  - 좌측 패널: `ui/files-panel.ts`(코드 보기 목록), `ui/docs-sitemap.ts`, 워크스페이스 트리(`bootstrap/workspace-runtime-*`), 그리는 곳 `bootstrap/workbench-pages-surface.ts` `renderFilesList`
- 색인 행 형식
  - occurrence `[line, col, length, refIndex, role, mask?]`. 역할 코드는 코어 `ROLE_CODE`(`decl 0, read 1, write 2, call 3, type 4, use 5, condition 6, off 7`)
  - 마스크는 `encodeProfileMask`/`rowInProfile`(비트 0 = 키워드 없음, 비트 k = 단일 키워드 프로파일)
  - 색인 `inactive`(줄 범위)와 `inactiveSpans`(버려진 매크로 인자, `[startLine, startCol, endLine, endCol, macro, defFileId, defLine, emptyBody, otherLines]`)는 기본 프로파일 것만 있고, `.shader`는 모든 패스의 합이다
  - 꺼진 매크로의 선언 위치 표는 `macro-declarations.json`이다(§3.12.3)
- 브라우저 확인 방법
  - `astro preview`(포트 4323, `dist`를 서빙)라서 코드를 바꾸면 `pnpm build` 뒤에 새로 고친다
  - 줄별 대조: `monaco.editor.getEditors()[0].getModel()`에서 `tokenization.getLineTokens(n)`(시맨틱 색이 섞인 결과)와 `inlineClassName` 장식을 줄마다 비교한다
  - 재분석 비용: `performance.getEntriesByType('resource')`로 `analysis-v5-worker` URL을 찾아 새 Worker를 만들고 `{id, method: "fileView", fileId, keywords}`를 보내 시간을 잰다

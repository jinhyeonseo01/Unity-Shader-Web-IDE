# Unity Shader Web IDE

Unity URP/Core 셰이더 소스(HLSL, ShaderLab)를 브라우저에서 읽고 탐색하는 웹 IDE입니다. 정의로 이동, 참조 찾기, 타입 hover, 키워드(variant)별 활성/비활성 블록 표시를 목표로 합니다.

- 셰이더 원본: Unity 6000.6.8f1 내장 패키지, URP·Core·universal-config 17.6.0 (`Packages/`, 출처 기록은 `Packages/UNITY_PACKAGE_SOURCE.json`)
- 사이트: Astro 정적 빌드 + Monaco 에디터 + Web Worker 분석기, Cloudflare Pages 배포

## 기준 문서

| 문서 | 내용 |
|---|---|
| `docs/plans/IDE_INTELLISENSE_REBUILD_PLAN.md` | **재구축 계획과 진행 현황 (기준 문서)** |
| `docs/guides/UNITY_PACKAGE_UPDATE.md` | Unity 셰이더 패키지 갱신 절차 |
| `docs/specs/platform/SITE_COUNTER_SPEC.md` | Cloudflare Pages + D1 방문자 카운터 |
| `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md` | include 그래프 화면(재구축 Phase 6에서 갱신 예정) |

`book/public/generated/**`, `dist/**`는 생성 결과물이라 직접 고치지 않습니다.

## 화면

| 경로 | 내용 |
|---|---|
| `/` (`/en/`, `/zh/`, `/ja/`) | 셰이더 코드 뷰어 |
| `/ide/workspaces/` | 브라우저 안의 가상 `Assets` 파일 편집 |
| `/ide/index/` | 심볼 검색 |
| `/ide/graph/` | include 관계 그래프 |
| `/ide/docs/` | IDE 사용 도움말 |
| `/ide/files/**` | 셰이더 파일별 진입 페이지 |

## 로컬 실행

```bash
pnpm dev        # http://localhost:4321/
pnpm build      # 정적 빌드 (셰이더 인덱스 생성 포함)
pnpm preview    # dist/ 미리보기
```

검증:

```bash
pnpm check                  # 타입 검사
pnpm test:core              # 새 분석 코어 단위·골든 테스트
pnpm check:oracle           # Unity 전처리 결과와 활성 줄 대조
pnpm check:core-preprocess  # 패키지 전체 전처리·파싱·해석 통계
pnpm check:host-bridge      # 헤더를 호스트 Pass 문맥에서 해석한 결과
pnpm check:index            # Index v5 결정성·중복·파일 수 검사
pnpm check:runtime          # 기존 v2 런타임 검사
pnpm check:site             # 타입·SEO·레이아웃·Cloudflare 한도 검사 (build 후)
```

## 분석 구조 (재구축 진행 중)

- `src/analysis-core/`: 새 분석 코어(순수 TypeScript). 렉서 → 전처리기(매크로 전개, Unity Pass 규칙) → 파서 → 바인더·타입 검사 → 서비스(정의·참조·hover·시맨틱 토큰)
- `tools/build-index.mjs`: `Packages/`에서 Index v5를 만든다(`pnpm build:index`, `predev`/`prebuild`에서 자동 실행)
- IDE 연결: 패키지 파일은 Index v5, 워크스페이스 파일은 새 코어 워커(`worker/analysis-v5-worker.ts`)가 먼저 답하고, 답이 없으면 기존 v2 워커로 넘어간다
- 진행 현황과 다음 작업: `docs/plans/IDE_INTELLISENSE_REBUILD_PLAN.md` §9

배포 URL은 `SITE_URL` 환경 변수로 지정합니다. `sitemap`과 `robots.txt`는 빌드할 때 생성됩니다.

## 셰이더 패키지 갱신

```bash
node tools/sync-unity-packages.mjs --editor "<Unity 에디터 설치 경로>"
```

자세한 절차는 `docs/guides/UNITY_PACKAGE_UPDATE.md`를 따릅니다.

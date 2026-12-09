# Unity Shader Web IDE

Unity URP/Core 셰이더 소스(HLSL, ShaderLab)를 브라우저에서 읽고 탐색하는 웹 IDE입니다. 정의로 이동, 참조 찾기, 타입 hover, 키워드(variant)와 렌더링 환경에 따른 활성·비활성 코드 표시, 브라우저 안 워크스페이스 편집을 제공합니다.

- 셰이더 원본: Unity 6000.6.11f1 내장 패키지, URP·Core·universal-config 17.6.0 (`Packages/`, 출처 기록은 `Packages/UNITY_PACKAGE_SOURCE.json`)
- 사이트: Astro 정적 빌드 + Monaco 에디터 + Web Worker 분석기, Cloudflare Pages 배포

## 기준 문서

| 문서 | 내용 |
|---|---|
| `docs/plans/IDE_INTELLISENSE_REBUILD_PLAN.md` | **재구축 계획과 진행 현황 (기준 문서)** |
| `docs/plans/IDE_INTELLISENSE_REBUILD_LOG.md` | 재구축의 끝난 단계 기록(계획 시점 진단, 단계별 체크리스트·커밋·측정값) |
| `docs/guides/UNITY_PACKAGE_UPDATE.md` | Unity 셰이더 패키지 갱신 절차 |
| `docs/guides/VERIFICATION_COMMANDS.md` | 검증·빌드 명령 사용법(상황별 조합) |
| `docs/specs/platform/SITE_COUNTER_SPEC.md` | Cloudflare Pages + D1 방문자 카운터 |
| `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md` | include 그래프 화면 |
| `docs/reviews/` | 근거로 남긴 검토 기록(코드 주석이 가리키는 Unity define·URP 설정 조사 등) |

`public/generated/**`, `dist/**`는 생성 결과물이라 직접 고치지 않습니다.

## 화면

기본 언어는 한국어이고, 다른 9개 언어(en, zh-cn, zh-tw, ja, ru, fr, es, pt-br, de)는 같은 이름의 주소 접두어가 붙습니다. 언어 목록은 `src/lib/locale-codes.mjs` 한 곳, 번역은 `src/i18n/<code>/`(`ui.ts` 화면 문구, `site.ts` 빌드 때 문구)와 도움말 `src/scripts/shader-ide/docs/content/<code>/`. 빠진 번역은 영어로 보입니다(`pnpm check:i18n`).

| 경로 | 내용 |
|---|---|
| `/` | 셰이더 코드 화면(Shaders) |
| `/ide/workspaces/` | 브라우저 안의 가상 `Assets` 파일 편집(IndexedDB 저장) |
| `/ide/index/` | 심볼 검색 |
| `/ide/graph/` | include 관계 그래프 |
| `/ide/docs/` | IDE 사용 도움말 |
| `/ide/files/`, `/urp/**`, `/core/**`, `/urp-config/**`, `/builtin/**` | 파일 목록과 셰이더 파일별 진입 페이지(언어 접두어 없음) |
| `/symbols/`, `/symbol/<이름>/` | 심볼 목록과 심볼별 진입 페이지 |

## 로컬 실행

```bash
pnpm dev        # http://localhost:4321/
pnpm build      # 정적 빌드 (셰이더 인덱스는 입력이 바뀌었을 때만 다시 생성)
pnpm preview    # dist/ 미리보기
pnpm verify     # 전체 검증 (약 3분)
```

상황별 검증 조합(평소 검증, 빌드, 버그 분석)과 명령별 시간은 `docs/guides/VERIFICATION_COMMANDS.md`에 있습니다.

## 분석 구조

- `src/analysis-core/`: 분석 코어(순수 TypeScript). 렉서 → 전처리기(매크로 전개, Unity Pass 규칙, 주입 define) → 파서 → 바인더·타입 검사 → 서비스(정의·참조·hover·시맨틱 토큰). 생성기(Node)와 워커(브라우저)가 같은 코드를 쓴다
- `tools/build-index.mjs`: `Packages/`에서 Index v5(`public/generated/v5/`)를 만든다. `pnpm dev`·`pnpm build`가 입력이 바뀌었을 때만 다시 만든다(`tools/ensure-index.mjs`)
- `src/scripts/shader-ide/`: IDE 화면(Monaco). 패키지 파일은 Index v5로, 워크스페이스 파일은 분석 워커(`worker/analysis-v5-worker.ts`)로 답한다
- `src/scripts/reference-graph/`: include 그래프 화면
- 진행 현황과 다음 작업: `docs/plans/IDE_INTELLISENSE_REBUILD_PLAN.md` §9

배포 URL은 `SITE_URL` 환경 변수로 지정합니다. `sitemap`과 `robots.txt`는 빌드할 때 생성됩니다.

## 브랜치와 배포

| 브랜치 | 쓰임 |
|---|---|
| `dev` | 기능을 만드는 중인 작업. 커밋은 여기에 합니다 |
| `preview` | 빌드가 되는 작업 단위가 끝날 때마다 `dev`를 머지합니다 |
| `main` | 배포 전용. 배포할 때만 `preview`를 머지합니다 |

`main`에 push하면 Cloudflare Pages가 사이트를 빌드해서 배포합니다. 셰이더 인덱스는 Cloudflare에서 만들지 않고, 개발 PC에서 만든 배포용 사본(`release/index-v5/`)을 씁니다.

```bash
# preview에서
pnpm verify          # 전체 검증
pnpm release:index   # 배포용 인덱스 갱신 (입력이 그대로면 바뀌는 것 없음)
git add release/index-v5 && git commit
git checkout main && git merge --no-ff preview
git push origin main
```

배포용 인덱스가 코드와 맞지 않으면 Cloudflare 빌드가 실패하고 직전 배포가 유지됩니다. 자세한 내용은 `docs/plans/IDE_INTELLISENSE_REBUILD_PLAN.md` §9 "배포"에 있습니다.

## 셰이더 패키지 갱신

```bash
node tools/sync-unity-packages.mjs --editor "<Unity 에디터 설치 경로>"
```

자세한 절차는 `docs/guides/UNITY_PACKAGE_UPDATE.md`를 따릅니다.

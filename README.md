# Unity Shader Web IDE

Unity URP/Core 셰이더 소스(HLSL, ShaderLab)를 브라우저에서 읽고 탐색하는 웹 IDE입니다. 정의로 이동, 참조 찾기, 타입 hover, 키워드(variant)별 활성/비활성 블록 표시를 목표로 합니다.

- 셰이더 원본: Unity 6000.6.8f1 내장 패키지, URP·Core 17.6.0 (`Packages/`, 출처 기록은 `Packages/UNITY_PACKAGE_SOURCE.json`)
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
pnpm check           # 타입 검사
pnpm check:runtime   # 분석기 런타임 검사
pnpm check:site      # 타입·SEO·레이아웃·Cloudflare 한도 검사 (build 후)
```

배포 URL은 `SITE_URL` 환경 변수로 지정합니다. `sitemap`과 `robots.txt`는 빌드할 때 생성됩니다.

## 셰이더 패키지 갱신

```bash
node tools/sync-unity-packages.mjs --editor "<Unity 에디터 설치 경로>"
```

자세한 절차는 `docs/guides/UNITY_PACKAGE_UPDATE.md`를 따릅니다.

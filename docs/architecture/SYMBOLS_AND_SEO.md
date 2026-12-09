# 심볼 검색과 검색 노출

## 1. Index 탭(심볼 검색)

- `/ide/index/`. 행은 색인 `search.json`(`[이름, 종류, 파일 번호, 줄, 열, 설명]`, 지역 심볼 제외)에서 온다. 화면이 한가할 때 받는다(`bootstrap/project-symbol-hydration-controller.ts`, 받는 동안 바이트 진행 표시, 실패하면 다시 시도).
- 검색(`index/symbol-index-query.ts`): 이름 같음 > 이름 시작 > 이름 포함 > 종류·설명·경로 포함. 같은 순위 안에서는 원래 순서. 글자를 이어 치면 앞 결과 안에서만 다시 찾는다.
- 줄(`ui/symbol-index-page.ts`): 종류 배지, 이름, 시그니처, 위치. 누르면 코드 화면에서 그 정의를 연다.

## 2. 진입 페이지

검색 엔진이 HLSL 함수 이름이나 셰이더 파일 이름으로 이 사이트를 찾게 하는 정적 페이지다. 원칙:

- 크롤러가 보는 내용 = 사람이 보는 내용. 숨긴 텍스트는 없다. 자바스크립트 없이 읽히고, 내부 링크는 일반 `<a href>`다.
- 페이지는 IDE 셸 안에 있고 자바스크립트가 돌면 IDE가 그 파일·심볼을 연다.
- 경로는 깨끗한 정적 경로. 줄 번호와 패키지 버전은 넣지 않는다.

| 경로 | 페이지 | 만드는 곳 |
|---|---|---|
| `/urp/...`, `/core/...`, `/urp-config/...`, `/builtin/...` | 파일: 원문, 이 파일이 정의하는 심볼, include 관계. 폴더: 하위 폴더와 파일 | `src/lib/ide-source-index.mjs`, `ide-file-routes.mjs`, `components/ShaderFilePage.astro`, `ShaderFolderPage.astro`, `IdeFileSourcePanel.astro` |
| `/ide/files/` | 전체 파일 목록 | `pages/ide/files/index.astro`, `layouts/SourceIndexLayout.astro` |
| `/symbol/<이름>/` | 이름 하나의 모든 정의(패키지·파일 무관, 대소문자 무시): 종류, 시그니처, 정의 위치, 매크로면 전개 결과, 사용처 수, 검수한 설명 | `src/lib/symbol-pages.mjs`, `ide-symbol-seo.ts`, `macro-expansion.mjs`, `components/IdeSymbolPanel.astro` |
| `/symbols/` | 심볼 목록 | `pages/symbols/index.astro` |

- 얇은 페이지는 만들지 않는다: 함수·구조체·매크로만, include guard 제외, 어딘가에서 쓰이는 이름만.
- 심볼 설명: 핵심 심볼 483개의 영어 1~3문장(`src/data/symbol-descriptions.json`). 정의 코드와 대조해 맞는 것만 넣었다. 검수 기록 `docs/reviews/symbol-descriptions-2026-12-09.md`.
- 매크로 전개: 매크로를 자기 매개변수 이름으로 불러 정의 파일을 혼자 분석할 때처럼(d3d, fragment, 키워드 없음) 전처리한 결과. 본문 말고 바뀌는 게 없으면 뺀다.

## 3. 메타데이터

- 경로마다 정책(`src/lib/seo-route-policy.mjs` `getSeoRoutePolicy`): 종류, 색인 여부, sitemap 포함, 언어. 소스 페이지(파일·폴더·심볼과 그 목록)는 언어 접두어 없이 하나씩, 영어 사실(경로, 시그니처)로 쓴다. IDE 페이지는 10개 언어와 hreflang.
- 제목 60자, 설명 160자 안(`src/lib/seo.ts` `withSiteName`, `shortenSeoText`, `appendWhileFits`). 사이트 이름은 들어갈 때만 붙인다. 심볼 설명은 이름으로 시작하고 정의 위치와 패키지를 담는다.
- canonical은 자기 경로(운영 도메인). 공유 링크(`?` 뒤)는 canonical이 경로를 가리킨다. `*.pages.dev` 기본 주소도 열어 두고 canonical로 정리한다.
- 구조화 데이터: `SoftwareSourceCode`와 `BreadcrumbList`.
- sitemap(`astro.config.mjs`, `@astrojs/sitemap`): 경로 종류별로 파일을 나눈다(`sitemap-index.xml` 아래). 소스 페이지의 `lastmod`는 패키지 동기화 날짜(`Packages/UNITY_PACKAGE_SOURCE.json`). `robots.txt`는 빌드 때 만든다. 배포 주소는 `SITE_URL`.
- IDE 페이지(워크스페이스, 인덱스, 그래프, 문서)도 색인한다. 페이지마다 소개 문단(`src/i18n/<언어>/site.ts` `pageIntros`)이 있어 홈과 본문이 겹치지 않는다. 자바스크립트가 없으면 요약(`lib/ide-noscript.ts`)을 보인다.

## 4. 검사

- `check:site`의 `check:seo-indexability`: 빌드된 페이지의 canonical·title·description·hreflang·sitemap 정책.
- `check:cf-pages-limits`: Cloudflare Pages 무료 플랜의 파일 수(20,000)·파일 크기 한도.
- 배포 뒤 확인 기록(2026-12-09): sitemap URL 4,149개 모두 200, Lighthouse SEO 100.

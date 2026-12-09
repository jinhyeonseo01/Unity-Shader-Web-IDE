import type { SiteTextTable } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteTextTable = {
  seoTitles: {
    code: `${SITE_NAME} — Unity 6 URP 셰이더 소스와 IntelliSense`,
    edit: `셰이더 워크스페이스 편집기 | ${SITE_NAME}`,
    index: `HLSL 심볼 인덱스 | ${SITE_NAME}`,
    graph: `Include 그래프 | ${SITE_NAME}`,
    docs: `도움말과 안내 | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "Unity 6 URP/Core 셰이더 소스를 브라우저에서 IntelliSense와 함께 읽습니다. 정의·참조 이동, 호버 정보, 키워드 변형을 Unity가 컴파일하는 방식대로 보여줍니다.",
    edit: "내 .shader·.hlsl 파일을 Unity 6 URP/Core 기준으로 브라우저에서 편집합니다. 같은 IntelliSense와 폴더, ZIP 가져오기·내보내기, 공유 링크를 지원합니다.",
    index: "Unity 6 URP/Core 셰이더의 HLSL 함수·구조체·매크로·변수를 검색하고 정의 위치로 바로 이동합니다.",
    graph: "Unity 6 URP/Core 셰이더 파일 사이의 #include 관계를 그래프로 따라갑니다.",
    docs: `${SITE_NAME} 사용 안내: 화면 구성, 키워드 변형, 분석기, 표시 설정, 워크스페이스, 단축키.`,
  },
  pageIntros: {
    code: {
      heading: "Unity 셰이더 라이브러리를 IDE처럼 읽기",
      body: "URP·Core·Built-in 셰이더 파일을 열고 Unity가 컴파일하는 방식대로 따라갑니다. 정의로 이동하고, 참조를 찾고, 호버 정보를 읽고, 키워드를 바꿔 어떤 #if 분기가 살아 있는지 확인합니다.",
      points: ["URP·Core·Built-in 전체에서 정의·참조 이동", "타입·시그니처·문서 주석을 보여 주는 호버 정보", "키워드 변형과 흐리게 표시되는 비활성 #if 분기", "아웃라인, 파일 검색, 줄 단위 링크"],
    },
    edit: {
      heading: "브라우저 워크스페이스에서 셰이더 작성",
      body: "워크스페이스는 .shader·.hlsl 파일을 담는 가상 Assets 폴더입니다. URP·Core 라이브러리를 include하면 패키지 소스와 같은 정의 이동, 호버, 자동 완성, 키워드 분석이 동작합니다. 작업은 브라우저에 저장됩니다.",
      points: ["URP Unlit·Simple Lit·UI·전체 화면 블릿·파티클·컴퓨트 템플릿", "여러 워크스페이스와 ZIP 가져오기·내보내기", "워크스페이스를 링크로 공유", "워크스페이스로 로컬화로 패키지 셰이더 복사"],
    },
    index: {
      heading: "모든 HLSL 심볼 검색",
      body: "인덱스는 URP·Core·Built-in 패키지의 함수·매크로·변수·구조체·상수 버퍼 약 12,000개를 검색합니다. 종류·패키지·파일 형식으로 좁힌 뒤 정의 위치를 바로 엽니다.",
      points: ["이름 일부로 대소문자 구분 없이 검색", "종류·패키지·파일 형식 필터", "결과마다 시그니처와 파일·줄 표시", "주요 심볼의 심볼 페이지"],
    },
    graph: {
      heading: "#include 관계 따라가기",
      body: "그래프는 셰이더나 헤더 하나를 중심으로 #include 관계를 그립니다. 그 파일이 불러오는 파일이나 그 파일을 쓰는 파일을 보여 줍니다. 루트와 방향·깊이를 정하고 노드의 파일을 편집기에서 엽니다.",
      points: ["include하는 파일·include하는 곳 두 방향", "깊이 조절과 반복 include 횟수 표시", "편집기와 같은 규칙으로 해석하는 워크스페이스 파일", "노드의 파일을 Shaders 페이지에서 열기"],
    },
    docs: {
      heading: "IDE 기능별 안내",
      body: "화면 구성, 코드 읽기와 검색, 키워드 변형과 분석기, 표시 설정, 워크스페이스, 단축키를 짧은 문서로 안내합니다.",
    },
  },
  noscript: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "Unity 6 URP/Core shader 코드 탐색, 정의/참조 이동, 워크스페이스 편집, 심볼 인덱스/그래프 탐색을 제공하는 IDE입니다.",
    note: "JavaScript를 사용할 수 없는 환경을 위한 요약 목록입니다.",
    filesHeading: "대표 셰이더 코드 파일",
    routesHeading: "IDE 주요 페이지",
    routeLabels: {
      code: "Shaders",
      edit: "워크스페이스",
      index: "인덱스",
      graph: "그래프",
      docs: "문서",
    },
  },
  scaffold: {
    internalLinksLabel: "IDE 관련 링크",
    homeLabel: "홈",
    browserRequirements: "JavaScript와 최신 브라우저가 필요합니다.",
    summaryLead:
      "Unity 6 URP/Core 기본 셰이더 소스를 브라우저에서 읽고, 정의/참조 이동과 인텔리센스, 워크스페이스 편집 흐름까지 함께 탐색할 수 있는 웹 IDE입니다.",
    featuresHeading: "주요 기능",
    supportLinksHeading: "관련 문서 링크",
    sourceIndexHeading: "전체 셰이더 소스 인덱스",
    sourceIndexLabel: "셰이더 소스 인덱스",
    symbolIndexLabel: "HLSL 심볼 색인",
    sourceIndexDescription:
      "아래 링크는 검색엔진이 따라갈 수 있는 서버 렌더링 파일별 소스 페이지입니다.",
    representativeFilesDescription:
      "아래 파일 ID는 이 IDE가 기본적으로 탐색하는 대표적인 URP/Core 셰이더 기준점입니다.",
    workbenchLinksDescription:
      "아래 페이지들은 코드 읽기, 워크스페이스 편집, 심볼 검색, 그래프 탐색, 문서 확인을 위한 IDE 주요 진입점입니다.",
    featureList: [
      "Unity 6 URP/Core 셰이더 코드 탐색",
      "정의/참조 이동과 자동완성",
      "워크스페이스 편집과 ZIP 가져오기/내보내기",
      "심볼 인덱스와 include 그래프 탐색",
    ],
  },
  helpSections: {
    start: "시작하기",
    reading: "코드 읽기",
    analysis: "분석과 설정",
    workspace: "워크스페이스",
    reference: "참고",
  },
};

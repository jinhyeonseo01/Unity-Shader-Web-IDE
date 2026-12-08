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

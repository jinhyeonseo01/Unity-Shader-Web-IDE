import type { Locale } from "./i18n";

export type HomeLayoutText = {
  homeNavLabel: string;
  openIdeLabel: string;
  docsLabel: string;
  learningTrackLabel: string;
  workspacesLabel: string;
  homeButtonLabel: string;
};

export type HomeGallerySlideKey = "code" | "docs" | "index" | "graph" | "workspaces";
export type HomeGatewayRawGallerySlide = [
  HomeGallerySlideKey,
  string,
  string,
  string,
  string,
  string[],
];

type HomeGatewayLink = {
  label: string;
  detail: string;
  hrefKey: keyof HomeGatewayHrefMap;
};

type HomeGatewayCreatorCardTemplate = {
  kind: "blog" | "github";
  eyebrow: string;
  title: string;
  hrefLabel: string;
  description: string;
  tags: string[];
  hrefKey: keyof HomeGatewayHrefMap;
};

export type HomeGatewayCopy = {
  eyebrow: string;
  title: string;
  description: string;
  heroTags: string[];
  primaryAction: string;
  secondaryAction: string;
  heroStats: Array<{ value: string; label: string }>;
  proofLabel: string;
  proofTitle: string;
  proofDescription: string;
  galleryLabel: string;
  galleryTitle: string;
  galleryIntro: string;
  galleryScrollHint: string;
  galleryPrevLabel: string;
  galleryNextLabel: string;
  galleryZoomHint: string;
  galleryZoomLabel: string;
  galleryDialogLabel: string;
  galleryCloseLabel: string;
  gallerySlides: HomeGatewayRawGallerySlide[];
  capabilitiesLabel: string;
  capabilitiesIntro: string;
  capabilities: Array<{ title: string; description: string }>;
  flowLabel: string;
  flowIntro: string;
  flowSteps: Array<{ label: string; detail: string; href: string }>;
  supportLabel: string;
  supportIntro: string;
  supportLinks: Array<{ label: string; detail: string; href: string }>;
  creatorLabel: string;
  creatorTitle: string;
  creatorIntro: string;
  creatorCards: Array<{
    kind: "blog" | "github";
    eyebrow: string;
    title: string;
    hrefLabel: string;
    description: string;
    tags: string[];
    href: string;
  }>;
};

export type HomeGatewayHrefMap = {
  roadmap: string;
  ide: string;
  graph: string;
  docs: string;
  index: string;
  workspaces: string;
  blog: string;
  github: string;
};

type HomeGatewayTemplate = Omit<
  HomeGatewayCopy,
  "flowSteps" | "supportLinks" | "creatorCards"
> & {
  flowSteps: HomeGatewayLink[];
  supportLinks: HomeGatewayLink[];
  creatorCards: HomeGatewayCreatorCardTemplate[];
};

const HOME_LAYOUT_TEXT_BY_LOCALE: Record<Locale, HomeLayoutText> = {
  ko: {
    homeNavLabel: "홈 내비게이션",
    openIdeLabel: "IDE 열기",
    docsLabel: "Documents",
    learningTrackLabel: "학습 트랙",
    workspacesLabel: "Workspaces",
    homeButtonLabel: "홈",
  },
  en: {
    homeNavLabel: "Home navigation",
    openIdeLabel: "Open IDE",
    docsLabel: "Documents",
    learningTrackLabel: "Learning Track",
    workspacesLabel: "Workspaces",
    homeButtonLabel: "Home",
  },
  zh: {
    homeNavLabel: "首页导航",
    openIdeLabel: "打开 IDE",
    docsLabel: "文档",
    learningTrackLabel: "学习路径",
    workspacesLabel: "工作区",
    homeButtonLabel: "首页",
  },
  ja: {
    homeNavLabel: "ホームナビゲーション",
    openIdeLabel: "/ide を開く",
    docsLabel: "ドキュメント",
    learningTrackLabel: "学習トラック",
    workspacesLabel: "ワークスペース",
    homeButtonLabel: "ホーム",
  },
};

const HOME_GATEWAY_TEMPLATE_BY_LOCALE: Record<Locale, HomeGatewayTemplate> = {
  ko: {
    eyebrow: "Unity Web Shader IDE",
    title: "Unity Web Shader IDE로 읽는 Unity 6 URP/Core 셰이더 코드 흐름",
    description:
      "홈은 문서 디렉터리보다 `/ide` 진입을 우선합니다. 실제 파일을 열고, 정의 이동과 Graph, Documents, Workspaces를 필요할 때만 넓히는 흐름으로 학습을 바로 시작하게 합니다.",
    heroTags: ["Unity 6 URP/Core", "정의 이동", "참조 그래프", "Workspace ZIP"],
    primaryAction: "IDE 열기",
    secondaryAction: "Workspaces 열기",
    heroStats: [
      { value: "Real source", label: "실제 URP/Core 파일을 곧바로 읽습니다." },
      { value: "F12 first", label: "정의 이동과 참조 흐름이 첫 액션입니다." },
      { value: "One surface", label: "Code, Graph, Documents, Workspaces가 같은 workbench 안에 있습니다." },
    ],
    proofLabel: "/ide를 먼저 여는 이유",
    proofTitle: "코드를 먼저 열고, 필요한 순간에만 문서를 보조로 붙입니다",
    proofDescription:
      "첫 화면은 '문서 허브'보다 '작동하는 shader reader'에 가까워야 합니다. 실제 코드와 탐색이 먼저 보여야 보조 화면의 역할도 빠르게 납득됩니다.",
    galleryLabel: "실제 페이지 미리보기",
    galleryTitle: "큰 화면에서 한 장씩 넘기며 Code, Documents, Index, Graph, Workspaces를 확인합니다",
    galleryIntro:
      "스크린샷을 한 번에 나열하지 않고, 현재 화면 하나에 집중하게 구성했습니다. 이전/다음으로 넘기면서 각 페이지가 언제 필요한지 바로 읽을 수 있습니다.",
    galleryScrollHint:
      "화살표나 점을 눌러 다음 화면으로 넘기며 설명을 함께 확인할 수 있습니다.",
    galleryPrevLabel: "이전 미리보기",
    galleryNextLabel: "다음 미리보기",
    galleryZoomHint: "클릭해서 확대",
    galleryZoomLabel: "현재 미리보기 확대",
    galleryDialogLabel: "확대된 페이지 미리보기",
    galleryCloseLabel: "닫기",
    gallerySlides: [
      ["code", "Code", "Lit.shader부터 시작하는 실제 코드 화면", "Unity Web Shader IDE code page showing Lit.shader", "Files, outline, editor, minimap이 한 화면에서 이어져 코드 리듬이 끊기지 않습니다.", ["대표 파일에서 바로 출발", "툴바 액션과 코드 탐색을 한 위치에 정렬", "파일 패널과 본문 밀도를 읽기 좋게 유지"]],
      ["docs", "Documents", "개념 문서를 같은 레이아웃 안에서 이어 읽기", "Unity Web Shader IDE documents page with help navigation", "가이드와 도움말도 같은 shell 안에서 열려 코드와 문서를 오가도 위치 감각이 유지됩니다.", ["문서를 별도 포털처럼 분리하지 않음", "검색과 섹션 목록으로 필요한 문서만 호출", "코드가 막히는 순간에만 보조로 보는 구조"]],
      ["index", "Index", "프로젝트 전체 symbol을 검색형 패널로 확장", "Unity Web Shader IDE symbol index page with search results", "Index는 전체 symbol을 폭넓게 찾고 곧바로 원래 코드 위치로 점프하는 확장 화면입니다.", ["검색과 필터가 한 세로 리듬으로 정렬", "현재 코드 맥락을 잃지 않고 범위를 넓힘", "용어를 알고 있을 때 가장 빠른 전체 탐색 화면"]],
      ["graph", "Graph", "include와 참조 관계를 시각적으로 당겨 보기", "Unity Web Shader IDE graph page showing nodes and edges", "Graph는 파일과 심볼 관계를 평면 그래프로 보여줘 연결 구조를 빠르게 읽게 합니다.", ["텍스트로만 보이던 연결을 시각화", "중심 노드와 주변 의존성을 같은 캔버스에서 비교", "구조 정리가 필요할 때 가장 유용한 화면"]],
      ["workspaces", "Workspaces", "비어 있는 Assets 트리에서 실험을 분리", "Unity Web Shader IDE workspaces page with an empty Assets tree", "Workspaces는 비어 있는 Assets 트리에서 시작해 실험 파일을 원본 읽기 흐름과 분리합니다.", ["실험용 Assets 경로를 별도로 유지", "새 파일/폴더/ZIP 작업을 한 패널에 집중", "공유와 내보내기도 같은 shell 안에서 유지"]],
    ],
    capabilitiesLabel: "핵심 능력",
    capabilitiesIntro: "홈은 긴 설명보다 먼저 실제 셰이더 읽기 흐름을 짧고 명확하게 증명해야 합니다.",
    capabilities: [
      { title: "실제 URP/Core 소스 읽기", description: "브라우저에서 Unity shader source를 바로 열고 include 체인과 pass 구조를 확인합니다." },
      { title: "정의와 참조 흐름 추적", description: "F12, 참조 찾기, hover, completion으로 symbol flow를 따라가며 맥락을 넓힙니다." },
      { title: "보조 화면 확장", description: "코드 경로가 넓어질 때만 Graph, Index, Documents로 넘어가 구조를 잇습니다." },
      { title: "Workspaces 실험", description: "가상 Assets 파일을 만들고 ZIP import/export로 실험 경로를 분리합니다." },
    ],
    flowLabel: "추천 학습 흐름",
    flowIntro: "무엇을 먼저 보고, 언제 더 넓은 화면으로 넘어가야 하는지 홈에서 즉시 보여줍니다.",
    flowSteps: [
      { label: "학습 트랙", detail: "추천 챕터 순서와 개념 지도로 큰 그림을 먼저 맞춥니다.", hrefKey: "roadmap" },
      { label: "IDE", detail: "실제 shader 파일을 열고 include, 함수, 매크로 흐름을 읽습니다.", hrefKey: "ide" },
      { label: "Graph / Index", detail: "시야가 넓어져야 할 때 심볼과 참조 흐름으로 탐색 범위를 확장합니다.", hrefKey: "graph" },
      { label: "Documents", detail: "코드 흐름이 잡힌 다음 개념 문서를 이어서 읽습니다.", hrefKey: "docs" },
    ],
    supportLabel: "보조 페이지",
    supportIntro: "주 CTA는 `/ide`지만, 필요한 주변 도구는 한 번에 닿아야 합니다.",
    supportLinks: [
      { label: "Documents", detail: "IDE 안에서 개념 문서를 바로 이어 읽습니다.", hrefKey: "docs" },
      { label: "Graph", detail: "include와 참조 흐름을 시각적으로 따라갑니다.", hrefKey: "graph" },
      { label: "Index", detail: "프로젝트 전체 symbol을 검색형 index로 탐색합니다.", hrefKey: "index" },
      { label: "Workspaces", detail: "가상 Assets 파일을 만들고 실험 경로를 분리합니다.", hrefKey: "workspaces" },
      { label: "학습 트랙", detail: "추천 학습 순서와 챕터 흐름을 따라갑니다.", hrefKey: "roadmap" },
    ],
    creatorLabel: "외부 링크",
    creatorTitle: "블로그와 GitHub도 같은 톤으로 바로 이어집니다",
    creatorIntro:
      "docs 페이지 사이드바에서 쓰던 링크 패널 감각을 홈 하단에도 가져왔습니다. 글은 블로그로, 프로젝트와 작업 흐름은 GitHub 프로필로 곧바로 이어집니다.",
    creatorCards: [
      {
        kind: "blog",
        eyebrow: "Writing",
        title: "Clerin Tech Blog",
        hrefLabel: "techblog.clerindev.com",
        description:
          "셰이더 메모, 렌더링 글, 프로젝트 회고를 긴 호흡으로 정리하는 기술 블로그입니다.",
        tags: ["셰이더 노트", "렌더링 글", "개발 로그"],
        hrefKey: "blog",
      },
      {
        kind: "github",
        eyebrow: "Profile",
        title: "jinhyeonseo01 GitHub Profile",
        hrefLabel: "github.com/jinhyeonseo01",
        description:
          "이 저장소 하나가 아니라 셰이더 관련 실험, 웹 IDE 작업, 다른 프로젝트 흐름까지 한 번에 이어서 볼 수 있는 GitHub 프로필입니다.",
        tags: ["프로필", "프로젝트 모음", "활동 기록"],
        hrefKey: "github",
      },
    ],
  },
  en: {
    eyebrow: "Unity Web Shader IDE",
    title: "Unity Web Shader IDE for reading real Unity 6 URP/Core shader flow",
    description:
      "The homepage prioritizes `/ide` over a docs directory. You start from real files, then widen into go-to-definition, Graph, Documents, and Workspaces only when the code path demands it.",
    heroTags: ["Unity 6 URP/Core", "Definition Flow", "Reference Graph", "Workspace ZIP"],
    primaryAction: "Open IDE",
    secondaryAction: "Open Workspaces",
    heroStats: [
      { value: "Real source", label: "Read live URP/Core files instead of synthetic examples." },
      { value: "F12 first", label: "Definition flow is treated as a first-class learning action." },
      { value: "One surface", label: "Code, Graph, Documents, and Workspaces stay in the same rhythm." },
    ],
    proofLabel: "Why `/ide` comes first",
    proofTitle: "Open code first, then pull in supporting docs only when you need them",
    proofDescription:
      "The first fold should feel like a working shader reader, not a generic docs portal. Once real code and navigation are visible, the supporting views make immediate sense.",
    galleryLabel: "Live page preview",
    galleryTitle: "Step through Code, Documents, Index, Graph, and Workspaces one large frame at a time",
    galleryIntro:
      "Instead of laying every screenshot out at once, the gallery keeps one screen in focus so the next surface feels deliberate and easier to read.",
    galleryScrollHint:
      "Use the arrows or dots to move to the next screen and read its role alongside the preview.",
    galleryPrevLabel: "Previous preview",
    galleryNextLabel: "Next preview",
    galleryZoomHint: "Click to expand",
    galleryZoomLabel: "Open enlarged preview",
    galleryDialogLabel: "Enlarged page preview",
    galleryCloseLabel: "Close",
    gallerySlides: [
      ["code", "Code", "Start from Lit.shader in a real reading view", "Unity Web Shader IDE code page showing Lit.shader", "Files, outline, editor, and minimap stay aligned so the reading flow never feels fragmented.", ["Jump into a representative shader entry point", "Keep export and share actions on the main bar", "Balance file density and readable line height"]],
      ["docs", "Documents", "Keep concept docs attached to the same working context", "Unity Web Shader IDE documents page with help navigation", "Guides and help pages stay inside the same shell, so moving between code and explanation does not reset the user’s mental map.", ["Open support docs without leaving the workbench", "Use focused search and section navigation", "Treat docs as context on demand"]],
      ["index", "Index", "Widen into a searchable project-wide symbol surface", "Unity Web Shader IDE symbol index page with search results", "The index view is where symbol search becomes broad and deliberate while still jumping back to the right source location.", ["Search, filter, and result cards on one vertical axis", "Find symbols without losing current code context", "Best surface when you know the term already"]],
      ["graph", "Graph", "Pull include and reference relationships into one visual field", "Unity Web Shader IDE graph page showing nodes and edges", "Graph turns code relationships into a readable canvas so include chains and structural dependencies become visible at a glance.", ["Reveal structure that plain text navigation hides", "Compare the hub node and nearby dependencies", "Useful when structural clarity matters most"]],
      ["workspaces", "Workspaces", "Keep experiments isolated inside an empty Assets tree", "Unity Web Shader IDE workspaces page with an empty Assets tree", "Workspaces intentionally starts empty so experimental files stay separate from the read-only library path.", ["Separate experimental Assets paths", "Keep file, folder, and ZIP actions in one side panel", "Preserve sharing and export flow inside the same shell"]],
    ],
    capabilitiesLabel: "Core capabilities",
    capabilitiesIntro: "The homepage should prove the shader-reading workflow before it asks readers to trust the product copy.",
    capabilities: [
      { title: "Read real URP/Core source", description: "Open current Unity shader source in the browser and inspect passes, includes, and surrounding structure immediately." },
      { title: "Track definitions and references", description: "Use F12, references, hover, and completion to widen context without leaving the IDE rhythm." },
      { title: "Expand into supporting views", description: "Move into Graph, Index, and Documents only when the code path grows beyond one file or one pass." },
      { title: "Experiment in Workspaces", description: "Create virtual Assets files and keep a practical experimentation path through ZIP import/export." },
    ],
    flowLabel: "Suggested learning flow",
    flowIntro: "The first page should show where to start, then how to expand once the code path gets wider.",
    flowSteps: [
      { label: "Learning Track", detail: "Start with the recommended chapter order and concept map so the bigger picture is already in place.", hrefKey: "roadmap" },
      { label: "IDE", detail: "Open a live shader file and follow include, function, and macro flow directly.", hrefKey: "ide" },
      { label: "Graph / Index", detail: "Widen your view through symbol and reference surfaces when the structure spreads.", hrefKey: "graph" },
      { label: "Documents", detail: "Read the concept docs after the code path is already grounded.", hrefKey: "docs" },
    ],
    supportLabel: "Supporting surfaces",
    supportIntro: "The dominant CTA is still `/ide`, but the surrounding study surfaces stay one click away.",
    supportLinks: [
      { label: "Documents", detail: "Read concept docs inside the same IDE surface.", hrefKey: "docs" },
      { label: "Graph", detail: "Trace include and reference flow visually.", hrefKey: "graph" },
      { label: "Index", detail: "Search project-wide symbols through the index surface.", hrefKey: "index" },
      { label: "Workspaces", detail: "Create isolated virtual Assets files for experiments.", hrefKey: "workspaces" },
      { label: "Learning Track", detail: "Follow the recommended chapter and study sequence.", hrefKey: "roadmap" },
    ],
    creatorLabel: "サイト外リンク",
    creatorTitle: "The blog and GitHub stay one click away in the same visual language",
    creatorIntro:
      "The compact link-panel treatment from the docs sidebar now continues at the bottom of the homepage. Writing goes to the blog, while broader project activity continues through the GitHub profile.",
    creatorCards: [
      {
        kind: "blog",
        eyebrow: "Writing",
        title: "Clerin Tech Blog",
        hrefLabel: "techblog.clerindev.com",
        description:
          "Long-form shader notes, rendering articles, and project retrospectives live here.",
        tags: ["Shader Notes", "Rendering", "Dev Log"],
        hrefKey: "blog",
      },
      {
        kind: "github",
        eyebrow: "Profile",
        title: "jinhyeonseo01 on GitHub",
        hrefLabel: "github.com/jinhyeonseo01",
        description:
          "Browse the broader GitHub profile for shader experiments, IDE work, and other repositories beyond this single site.",
        tags: ["Profile", "Projects", "Activity"],
        hrefKey: "github",
      },
    ],
  },
  zh: {
    eyebrow: "Unity Web Shader IDE",
    title: "用 Unity Web Shader IDE 阅读真实 Unity 6 URP/Core 着色器流",
    description:
      "首页优先把你带进 `/ide`，而不是传统文档目录。你会先从真实文件开始，再在需要时扩展到定义跳转、Graph、Documents 与 Workspaces。",
    heroTags: ["Unity 6 URP/Core", "定义跳转", "引用图谱", "工作区 ZIP"],
    primaryAction: "打开 IDE",
    secondaryAction: "打开工作区",
    heroStats: [
      { value: "真实源码", label: "直接阅读 URP/Core 实际文件，而不是演示片段。" },
      { value: "F12 优先", label: "定义流被当作学习路径里的第一动作。" },
      { value: "同一界面", label: "Code、Graph、Documents、Workspaces 保持同一节奏。" },
    ],
    proofLabel: "为什么先进入 `/ide`",
    proofTitle: "先打开代码，再把文档与辅助视图作为按需扩展",
    proofDescription:
      "首页应该像一个真正可工作的 shader reader，而不是通用文档门户。先看见真实代码与导航能力，后续辅助视图的价值才会立刻成立。",
    galleryLabel: "真实页面预览",
    galleryTitle: "在大画面里逐张切换 Code、Documents、Index、Graph 与 Workspaces",
    galleryIntro:
      "这里不再把所有截图同时摊开，而是一次只聚焦当前页面，让每一次切换都更容易理解。",
    galleryScrollHint:
      "点击箭头或圆点，按顺序切换到下一张画面并阅读对应说明。",
    galleryPrevLabel: "上一张预览",
    galleryNextLabel: "下一张预览",
    galleryZoomHint: "点击放大",
    galleryZoomLabel: "打开放大预览",
    galleryDialogLabel: "放大页面预览",
    galleryCloseLabel: "关闭",
    gallerySlides: [
      ["code", "Code", "从 Lit.shader 开始的真实代码阅读视图", "Unity Web Shader IDE code page showing Lit.shader", "主代码页面把文件列表、outline、编辑器与 minimap 排在同一框架里，让阅读节奏保持连续。", ["从代表性 shader 入口文件出发", "导出与分享动作保持在主工具栏层级", "文件密度与代码可读性保持平衡"]],
      ["docs", "Documents", "把概念文档贴在同一工作上下文里阅读", "Unity Web Shader IDE documents page with help navigation", "帮助文档与指南继续留在同一界面壳层里，来回切换代码与说明时不会失去位置感。", ["不用离开 workbench 就能打开辅助文档", "通过搜索与章节导航只拉出真正需要的帮助页", "默认把文档当作按需上下文"]],
      ["index", "Index", "扩展到全项目 symbol 搜索界面", "Unity Web Shader IDE symbol index page with search results", "Index 用来做更大范围的 symbol 搜索，并且仍能立刻跳回正确的源码位置。", ["搜索、筛选与结果卡片保持纵向节奏", "在不丢失当前上下文的前提下快速扩大范围", "知道术语时这里是最快的总览入口"]],
      ["graph", "Graph", "把 include 与引用关系拉进同一个可视化平面", "Unity Web Shader IDE graph page showing nodes and edges", "Graph 把代码关系转换成可读图谱，让 include 链与结构依赖一眼就能看出来。", ["把文本导航里不明显的外围结构直接展开", "在同一张图上比较核心节点与相邻依赖", "结构清晰度更重要时切到这里"]],
      ["workspaces", "Workspaces", "在空的 Assets 树里隔离实验路径", "Unity Web Shader IDE workspaces page with an empty Assets tree", "Workspaces 故意从空白 Assets 树开始。你可以添加实验文件，并通过 ZIP 导入导出把它们与只读库分开。", ["把实验 Assets 路径与原始库分开", "文件、文件夹与 ZIP 动作集中在左侧面板", "分享与导出继续留在同一个壳层"]],
    ],
    capabilitiesLabel: "核心能力",
    capabilitiesIntro: "首页应该先用真正的 shader-reading workflow 证明产品，而不是靠长段说明。",
    capabilities: [
      { title: "阅读真实 URP/Core 源码", description: "直接在浏览器里打开当前 Unity shader source，查看 pass、include 与周边结构。" },
      { title: "追踪定义与引用", description: "通过 F12、引用、hover 与补全扩展上下文，而不用离开 IDE 节奏。" },
      { title: "扩展到辅助视图", description: "只有当代码路径超出单文件范围时，再切换到 Graph、Index、Documents。" },
      { title: "在 Workspaces 里实验", description: "创建虚拟 Assets 文件，并通过 ZIP 导入导出保留实际操作路径。" },
    ],
    flowLabel: "推荐学习路径",
    flowIntro: "首页要立刻告诉用户从哪里开始，以及结构变大时如何继续扩展。",
    flowSteps: [
      { label: "学习路径", detail: "先对齐推荐章节顺序与概念地图，形成整体框架。", hrefKey: "roadmap" },
      { label: "IDE", detail: "打开真实 shader 文件，直接读取 include、函数与宏的流向。", hrefKey: "ide" },
      { label: "Graph / Index", detail: "当结构扩展开来时，用符号与引用视图扩大视野。", hrefKey: "graph" },
      { label: "Documents", detail: "在代码路径已建立之后，再阅读概念说明与整理文档。", hrefKey: "docs" },
    ],
    supportLabel: "辅助页面",
    supportIntro: "主 CTA 仍然是 `/ide`，但周边学习工具需要保持一跳可达。",
    supportLinks: [
      { label: "文档", detail: "在同一 IDE 里继续阅读概念文档。", hrefKey: "docs" },
      { label: "Graph", detail: "可视化追踪 include 与引用流。", hrefKey: "graph" },
      { label: "索引", detail: "通过索引页搜索全项目 symbol。", hrefKey: "index" },
      { label: "工作区", detail: "为实验创建隔离的虚拟 Assets 文件。", hrefKey: "workspaces" },
      { label: "学习路径", detail: "沿着推荐章节与学习顺序前进。", hrefKey: "roadmap" },
    ],
    creatorLabel: "站外延伸",
    creatorTitle: "博客与 GitHub 也保持同一套链接卡片语气",
    creatorIntro:
      "首页底部现在沿用了 docs 侧栏里的紧凑链接面板风格。文章走向博客，而更完整的项目与工作轨迹则继续通往 GitHub 主页。",
    creatorCards: [
      {
        kind: "blog",
        eyebrow: "Writing",
        title: "Clerin Tech Blog",
        hrefLabel: "techblog.clerindev.com",
        description: "这里汇总更长篇的着色器笔记、渲染文章与项目回顾。",
        tags: ["着色器笔记", "渲染文章", "开发记录"],
        hrefKey: "blog",
      },
      {
        kind: "github",
        eyebrow: "Profile",
        title: "jinhyeonseo01 GitHub 主页",
        hrefLabel: "github.com/jinhyeonseo01",
        description: "这里不是单一仓库入口，而是可以继续浏览着色器实验、Web IDE 工作与其他项目的 GitHub 主页。",
        tags: ["主页", "项目集合", "活动记录"],
        hrefKey: "github",
      },
    ],
  },
  ja: {
    eyebrow: "Unity Web Shader IDE",
    title: "Unity Web Shader IDE で追う実際の Unity 6 URP/Core シェーダーフロー",
    description:
      "ホームは従来の docs ディレクトリより `/ide` を優先します。実ファイルから始め、必要な瞬間だけ定義ジャンプ、Graph、Documents、Workspaces へ広げます。",
    heroTags: ["Unity 6 URP/Core", "定義ジャンプ", "参照グラフ", "Workspace ZIP"],
    primaryAction: "IDE を開く",
    secondaryAction: "ワークスペースを開く",
    heroStats: [
      { value: "実ソース", label: "デモ断片ではなく URP/Core の実ファイルを読みます。" },
      { value: "F12 起点", label: "定義フローが最初の行動として置かれます。" },
      { value: "同じサーフェス", label: "Code、Graph、Documents、Workspaces が同じ流れに収まります。" },
    ],
    proofLabel: "なぜ `/ide` を先に開くのか",
    proofTitle: "まずコードを開き、必要になった時だけ補助ドキュメントへ広げる",
    proofDescription:
      "最初の一画面は汎用 docs ポータルではなく、実際に動く shader reader であるべきです。コードとナビゲーションが見えた後なら補助 view の意味もすぐ伝わります。",
    galleryLabel: "実ページプレビュー",
    galleryTitle: "大きな一画面で Code、Documents、Index、Graph、Workspaces を順番に送って見る",
    galleryIntro:
      "スクリーンショットを一覧で並べるのではなく、一度に一画面だけを大きく見せて次のページへ送れる構成にしています。",
    galleryScrollHint:
      "矢印かドットを押して次の画面へ進み、その役割を順番に確認できます。",
    galleryPrevLabel: "前のプレビュー",
    galleryNextLabel: "次のプレビュー",
    galleryZoomHint: "クリックで拡大",
    galleryZoomLabel: "拡大プレビューを開く",
    galleryDialogLabel: "拡大ページプレビュー",
    galleryCloseLabel: "閉じる",
    gallerySlides: [
      ["code", "Code", "Lit.shader から始める実コードの読解画面", "Unity Web Shader IDE code page showing Lit.shader", "files、outline、editor、minimap が一つのフレームに揃い、読む流れが分断されません。", ["代表的な shader エントリから始める", "export と share の操作も主ツールバーに配置", "ファイル密度と行の読みやすさを両立"]],
      ["docs", "Documents", "概念 docs を同じ作業コンテキストに接続する", "Unity Web Shader IDE documents page with help navigation", "ガイドやヘルプ文書も同じシェル内で開くので、コードと説明を往復しても位置感覚が崩れません。", ["workbench を離れずに補助 docs を開ける", "検索と章ナビで必要な説明だけ呼び出せる", "docs は必要時のコンテキストとして使う"]],
      ["index", "Index", "プロジェクト全体の symbol 検索へ広げる画面", "Unity Web Shader IDE symbol index page with search results", "Index はより広い symbol 検索を担いながら、正しいソース位置へすぐ戻れる拡張画面です。", ["検索、絞り込み、結果カードが静かな縦リズムに並ぶ", "今のコード文脈を失わずに必要な symbol を探せる", "用語が分かる時の最速の全体探索画面"]],
      ["graph", "Graph", "include と参照関係を一枚の視野に引き寄せる", "Unity Web Shader IDE graph page showing nodes and edges", "Graph はコード関係を図に変え、include チェーンや構造依存をひと目で掴ませます。", ["テキスト移動だけでは見えにくい構造を可視化", "中心ノードと隣接依存を同じキャンバスで比較", "構造理解を優先したい時に有効"]],
      ["workspaces", "Workspaces", "空の Assets ツリーで実験経路を分離する", "Unity Web Shader IDE workspaces page with an empty Assets tree", "Workspaces は空の Assets ツリーから始まり、実験ファイルを読み取り専用ライブラリと切り分けます。", ["実験用 Assets パスを元ライブラリから分離", "ファイル、フォルダ、ZIP 操作を左パネルに集中", "共有や export の流れも同じ shell のまま維持"]],
    ],
    capabilitiesLabel: "コア機能",
    capabilitiesIntro: "長い説明より先に、実際のシェーダー読解フローを画面で証明します。",
    capabilities: [
      { title: "実際の URP/Core ソースを読む", description: "ブラウザで現在の Unity shader source を開き、pass、include、周辺構造をすぐに確認します。" },
      { title: "定義と参照を追う", description: "F12、参照、hover、補完を使って、IDE の流れを切らずに文脈を広げます。" },
      { title: "補助 view に広げる", description: "コードパスが単一ファイルを超えた時だけ Graph、Index、Documents へ切り替えます。" },
      { title: "Workspaces で試す", description: "仮想 Assets ファイルを作り、ZIP import/export で実験経路も保持します。" },
    ],
    flowLabel: "推奨学習フロー",
    flowIntro: "どこから始めて、構造が広がった時にどこへ進むかをホームで即座に示します。",
    flowSteps: [
      { label: "学習トラック", detail: "推奨チャプター順と概念マップを先に見て全体像を揃えます。", hrefKey: "roadmap" },
      { label: "IDE", detail: "実際の shader ファイルを開き、include・関数・マクロの流れを読みます。", hrefKey: "ide" },
      { label: "Graph / Index", detail: "構造が広がったら、シンボルと参照 view で視野を拡張します。", hrefKey: "graph" },
      { label: "Documents", detail: "コードの流れを掴んだ後で概念 docs を読み進めます。", hrefKey: "docs" },
    ],
    supportLabel: "補助ページ",
    supportIntro: "主 CTA は `/ide` のままですが、周辺学習ツールも 1 クリックで届くべきです。",
    supportLinks: [
      { label: "ドキュメント", detail: "同じ IDE の中で概念 docs を読み進めます。", hrefKey: "docs" },
      { label: "Graph", detail: "include と参照フローを視覚的に追います。", hrefKey: "graph" },
      { label: "Index", detail: "index 画面からプロジェクト全体の symbol を探します。", hrefKey: "index" },
      { label: "ワークスペース", detail: "実験用の仮想 Assets ファイルを分離して作ります。", hrefKey: "workspaces" },
      { label: "学習トラック", detail: "推奨チャプター順と学習シーケンスを辿ります。", hrefKey: "roadmap" },
    ],
    creatorLabel: "Outside the Site",
    creatorTitle: "ブログと GitHub も同じリンクカードのトーンでつなぐ",
    creatorIntro:
      "docs サイドバーで使っているコンパクトなリンクパネルの雰囲気を、ホーム最下部にも延長しました。文章はブログへ、より広い制作記録は GitHub プロフィールへつなぎます。",
    creatorCards: [
      {
        kind: "blog",
        eyebrow: "Writing",
        title: "Clerin Tech Blog",
        hrefLabel: "techblog.clerindev.com",
        description:
          "長めのシェーダーノート、レンダリング記事、プロジェクト回顧をまとめている場所です。",
        tags: ["シェーダーノート", "レンダリング", "開発ログ"],
        hrefKey: "blog",
      },
      {
        kind: "github",
        eyebrow: "Profile",
        title: "jinhyeonseo01 GitHub Profile",
        hrefLabel: "github.com/jinhyeonseo01",
        description:
          "このリポジトリだけでなく、シェーダー実験や Web IDE 関連の他プロジェクトまで続けて見られる GitHub プロフィールです。",
        tags: ["プロフィール", "プロジェクト一覧", "活動記録"],
        hrefKey: "github",
      },
    ],
  },
};

export function getHomeLayoutText(locale: Locale): HomeLayoutText {
  return HOME_LAYOUT_TEXT_BY_LOCALE[locale];
}

export function getHomeGatewayCopy(
  locale: Locale,
  hrefMap: HomeGatewayHrefMap,
): HomeGatewayCopy {
  const template = HOME_GATEWAY_TEMPLATE_BY_LOCALE[locale];
  return {
    ...template,
    flowSteps: template.flowSteps.map((item) => ({
      label: item.label,
      detail: item.detail,
      href: hrefMap[item.hrefKey],
    })),
    supportLinks: template.supportLinks.map((item) => ({
      label: item.label,
      detail: item.detail,
      href: hrefMap[item.hrefKey],
    })),
    creatorCards: template.creatorCards.map((item) => ({
      kind: item.kind,
      eyebrow: item.eyebrow,
      title: item.title,
      hrefLabel: item.hrefLabel,
      description: item.description,
      tags: item.tags,
      href: hrefMap[item.hrefKey],
    })),
  };
}

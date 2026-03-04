import {
  INTERACTION_IDLE_MS,
  MAX_GRAPH_NODES,
  NODE_HEIGHT,
  NODE_WIDTH,
  SEARCH_RESULT_LIMIT,
  buildDragInfluenceMap,
  buildGraphModel,
  buildRadialLayout,
  buildUndirectedAdjacency,
  clamp,
  computeRootRelevanceScores,
  edgePath,
  getSearchMatches,
  traverseGraph,
  truncateMiddle,
  withLocalePrefix,
  type GraphDirection,
  type GraphFileMeta,
  type GraphFileType,
  type GraphFileTypeFilter,
  type BuildRadialLayoutOptions,
  type GraphLayout,
  type GraphModel,
  type GraphTraversalResult,
  type PositionedNode,
  type RadialLayoutVersion,
  type RootRelevanceScore,
  type TraverseGraphMode,
  type TraversedEdge,
} from "./reference-graph-core";
import {
  createForceSimulation,
  setForceHeat,
  stepForceSimulation,
  type ForceSimulation,
  type ForceStepContext,
  type ForceTuning,
} from "./reference-graph-force";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  LocateFixed,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
} from "lucide";
import type {
  ReferenceGraphIncludeEdge,
  ReferenceGraphManifest,
  ReferenceGraphShaderPassRange,
} from "./types";
import {
  SHADER_REFGRAPH_SET_ROOT_EVENT,
  type ShaderRefGraphSetRootDetail,
} from "../shader-viewer-v2/graph/events";

// Design and maintenance notes: ./REFERENCE_GRAPH_IMPLEMENTATION.md

type MountedRefGraphLayout = {
  markerId: string;
  shellEl: HTMLElement;
  searchControlsEl: HTMLElement;
  historyBackButton: HTMLButtonElement;
  historyForwardButton: HTMLButtonElement;
  resetControlsButton: HTMLButtonElement;
  cornerControlsEl: HTMLElement;
  settingsPanelEl: HTMLElement;
  settingsToggleButton: HTMLButtonElement;
  settingsToggleLabelEl: HTMLElement;
  searchToggleButton: HTMLButtonElement;
  searchInputEl: HTMLInputElement;
  searchMetaEl: HTMLElement;
  statusEl: HTMLElement;
  resultsEl: HTMLElement;
  depthRangeEl: HTMLInputElement;
  depthValueEl: HTMLElement;
  frameRateRangeEl: HTMLInputElement;
  frameRateValueEl: HTMLElement;
  centerRangeEl: HTMLInputElement;
  centerValueEl: HTMLElement;
  repulsionRangeEl: HTMLInputElement;
  repulsionValueEl: HTMLElement;
  linkRangeEl: HTMLInputElement;
  linkValueEl: HTMLElement;
  radialRangeEl: HTMLInputElement;
  radialValueEl: HTMLElement;
  linkDistanceRangeEl: HTMLInputElement;
  linkDistanceValueEl: HTMLElement;
  directionButtons: HTMLButtonElement[];
  cycleReferenceToggleButton: HTMLButtonElement;
  typeButtons: HTMLButtonElement[];
  canvasWrapEl: HTMLElement;
  panZoomEl: SVGGElement;
  edgesLayerEl: SVGGElement;
  nodesLayerEl: SVGGElement;
  arrowsLayerEl: SVGGElement;
};

type GraphViewport = {
  x: number;
  y: number;
  scale: number;
};

type PanState = {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  baseX: number;
  baseY: number;
  moved: boolean;
  moveThresholdPx: number;
};

type NodeOffset = {
  x: number;
  y: number;
};

type NodeDragState = {
  pointerId: number;
  fileId: string;
  startClientX: number;
  startClientY: number;
  startWorldX: number;
  startWorldY: number;
  baseOffsets: Map<string, NodeOffset>;
  influenceByFileId: Map<string, number>;
  nodeEl: SVGGElement;
  moved: boolean;
};

type TouchPointerState = {
  startClientX: number;
  startClientY: number;
  clientX: number;
  clientY: number;
};

type TouchPinchState = {
  pointerAId: number;
  pointerBId: number;
  startDistance: number;
  startScale: number;
  anchorWorldX: number;
  anchorWorldY: number;
};

type RenderedEdgeBinding = {
  edge: TraversedEdge;
  pathEl: SVGPathElement;
  arrowEl: SVGPathElement;
  labelEl: SVGTextElement | null;
};

type LayoutTransitionState = {
  startedAt: number;
  durationMs: number;
  fromByFileId: Map<string, { x: number; y: number }>;
};

type GraphSectorContext = {
  sharedSectorId: string;
  sectorByFileId: Map<string, string>;
  sectorWeightByFileId: Map<string, number>;
  sectorOrderById: Map<string, number>;
};

type GraphRuntimeState = {
  root: HTMLElement;
  locale: ReferenceGraphLocale;
  manifest: ReferenceGraphManifest;
  model: GraphModel;
  layout: MountedRefGraphLayout;
  layoutVersion: RadialLayoutVersion;
  traversalMode: TraverseGraphMode;
  representativeMode: "v2" | "legacy";
  selectedRootId: string;
  direction: GraphDirection;
  showCycleReferences: boolean;
  settingsPanelOpen: boolean;
  simulationActiveFps: number;
  fileTypeFilter: GraphFileTypeFilter;
  maxDepth: number;
  forceTuning: ForceTuning;
  searchQuery: string;
  searchPanelOpen: boolean;
  lastSearchResults: GraphFileMeta[];
  currentTraversal: GraphTraversalResult | null;
  currentLayout: GraphLayout | null;
  currentSectorContext: GraphSectorContext | null;
  layoutTransition: LayoutTransitionState | null;
  rootScores: Map<string, RootRelevanceScore>;
  adjacencyOut: Map<string, Set<string>>;
  adjacencyIn: Map<string, Set<string>>;
  hoveredFileId: string | null;
  pinnedHoverFileId: string | null;
  viewport: GraphViewport;
  panState: PanState | null;
  nodeDragState: NodeDragState | null;
  nodeOffsets: Map<string, NodeOffset>;
  simulation: ForceSimulation | null;
  simulationRaf: number | null;
  simulationLastTime: number;
  simulationLastEnergy: number;
  lastInteractionAt: number;
  renderedEdges: RenderedEdgeBinding[];
  nodeElements: Map<string, SVGGElement>;
  lastDraggedNode: { fileId: string; timestamp: number } | null;
  interactionTimer: number | null;
  rootHistoryBackStack: string[];
  rootHistoryForwardStack: string[];
  lastTouchSecondaryActionAt: number;
  previousPrimaryByChild: Map<string, string>;
  transientRemovedNodeIds: Set<string>;
};

type RootHistoryMode = "push" | "none";

type SelectRootOptions = {
  resetViewport: boolean;
  syncUrl: boolean;
  interactionBoost?: boolean;
  historyMode?: RootHistoryMode;
};

type SelectRootFromInteractionOptions = {
  resetViewport?: boolean;
  syncUrl?: boolean;
  freezeMotion?: boolean;
};

type ReferenceGraphLocale = "ko" | "en" | "zh" | "ja";

type RefGraphTextParams = Record<string, string | number>;

const REFERENCE_GRAPH_TEXT = {
  en: {
    "search.toggle.open": "Open file search",
    "search.toggle.close": "Close file search",
    "search.title": "File search",
    "search.placeholder": "Search by file path (.shader / .hlsl / .compute)",
    "search.filter.aria": "File type filter",
    "search.filter.all": "All",
    "search.filter.shader": "Shader",
    "search.filter.hlsl": "HLSL",
    "search.filter.compute": "Compute",
    "history.back.aria": "Go to previous root",
    "history.back.title": "Previous root",
    "history.forward.aria": "Go to next root",
    "history.forward.title": "Next root",
    "controls.reset.aria": "Reset graph controls",
    "controls.reset.title": "Reset graph controls",
    "controls.settings.off": "Graph Controls: Off",
    "controls.settings.on": "Graph Controls: On",
    "controls.direction.aria": "Graph direction",
    "controls.direction.downstream": "Downstream",
    "controls.direction.upstream": "Upstream",
    "controls.reference.off": "Reference: Off",
    "controls.reference.on": "Reference: On",
    "controls.depth": "Depth",
    "controls.center": "Center",
    "controls.repel": "Repel",
    "controls.link": "Link",
    "controls.radial": "Radial",
    "controls.linkDistance": "Link Dist",
    "controls.fps": "FPS",
    "canvas.aria": "Shader include reference graph",
    "status.empty": "No graph data",
    "status.direction.downstream": "Downstream",
    "status.direction.upstream": "Upstream",
    "status.summary":
      "{direction} · {traversal} · rep {representative} · depth {depth} · nodes {nodes}/{maxNodes} · edges {edges} · sim {heat}%{truncatedSuffix}",
    "status.truncatedSuffix": " · truncated at {maxNodes}",
    "search.meta.prompt": "Root {root} · Type to search",
    "search.meta.results": "Search results {total} · Root {root} · Depth {depth}",
    "search.meta.resultsPartial": "Search results {shown} / {total} · Root {root} · Depth {depth}",
    "search.empty": "No files matched.",
    "node.root.current": "Current root: {fileId}",
    "node.root.set": "Set as root node: {fileId}",
    "node.openViewer": "Open in Shader Viewer V2: {fileId}",
    "node.remove.current": "Current root cannot be removed: {fileId}",
    "node.remove.action": "Remove node from graph: {fileId}",
    "error.missingVersion": "Missing data-viewer-version",
    "error.noFiles": "No files found in shader viewer manifest",
    "error.initialRoot": "Unable to resolve initial root file",
    "error.bootstrap": "Shader reference graph bootstrap failed: {reason}",
  },
  ko: {
    "search.toggle.open": "파일 검색 열기",
    "search.toggle.close": "파일 검색 닫기",
    "search.title": "파일 검색",
    "search.placeholder": "파일 경로로 검색 (.shader / .hlsl / .compute)",
    "search.filter.aria": "파일 타입 필터",
    "search.filter.all": "전체",
    "search.filter.shader": "Shader",
    "search.filter.hlsl": "HLSL",
    "search.filter.compute": "Compute",
    "history.back.aria": "이전 루트로 이동",
    "history.back.title": "이전 루트",
    "history.forward.aria": "다음 루트로 이동",
    "history.forward.title": "다음 루트",
    "controls.reset.aria": "그래프 컨트롤 초기화",
    "controls.reset.title": "그래프 컨트롤 초기화",
    "controls.settings.off": "그래프 컨트롤: 끔",
    "controls.settings.on": "그래프 컨트롤: 켬",
    "controls.direction.aria": "그래프 방향",
    "controls.direction.downstream": "다운스트림",
    "controls.direction.upstream": "업스트림",
    "controls.reference.off": "참조선: 끔",
    "controls.reference.on": "참조선: 켬",
    "controls.depth": "깊이",
    "controls.center": "중심",
    "controls.repel": "반발",
    "controls.link": "링크",
    "controls.radial": "방사",
    "controls.linkDistance": "링크 거리",
    "controls.fps": "FPS",
    "canvas.aria": "셰이더 include 참조 그래프",
    "status.empty": "그래프 데이터 없음",
    "status.direction.downstream": "다운스트림",
    "status.direction.upstream": "업스트림",
    "status.summary":
      "{direction} · {traversal} · 대표 {representative} · 깊이 {depth} · 노드 {nodes}/{maxNodes} · 엣지 {edges} · 시뮬 {heat}%{truncatedSuffix}",
    "status.truncatedSuffix": " · {maxNodes}개에서 절단",
    "search.meta.prompt": "루트 {root} · 검색어를 입력하세요",
    "search.meta.results": "검색 결과 {total}개 · 루트 {root} · 깊이 {depth}",
    "search.meta.resultsPartial": "검색 결과 {shown} / {total}개 · 루트 {root} · 깊이 {depth}",
    "search.empty": "일치하는 파일이 없습니다.",
    "node.root.current": "현재 루트: {fileId}",
    "node.root.set": "루트 노드로 설정: {fileId}",
    "node.openViewer": "Shader Viewer V2에서 열기: {fileId}",
    "node.remove.current": "현재 루트는 제거할 수 없습니다: {fileId}",
    "node.remove.action": "그래프에서 노드 제거: {fileId}",
    "error.missingVersion": "data-viewer-version 값이 없습니다",
    "error.noFiles": "셰이더 뷰어 manifest에 파일이 없습니다",
    "error.initialRoot": "초기 루트 파일을 결정할 수 없습니다",
    "error.bootstrap": "Shader reference graph 초기화 실패: {reason}",
  },
  zh: {
    "search.toggle.open": "打开文件搜索",
    "search.toggle.close": "关闭文件搜索",
    "search.title": "文件搜索",
    "search.placeholder": "按文件路径搜索 (.shader / .hlsl / .compute)",
    "search.filter.aria": "文件类型筛选",
    "search.filter.all": "全部",
    "search.filter.shader": "Shader",
    "search.filter.hlsl": "HLSL",
    "search.filter.compute": "Compute",
    "history.back.aria": "跳转到上一个根节点",
    "history.back.title": "上一个根节点",
    "history.forward.aria": "跳转到下一个根节点",
    "history.forward.title": "下一个根节点",
    "controls.reset.aria": "重置图形控制",
    "controls.reset.title": "重置图形控制",
    "controls.settings.off": "图形控制：关",
    "controls.settings.on": "图形控制：开",
    "controls.direction.aria": "图方向",
    "controls.direction.downstream": "下游",
    "controls.direction.upstream": "上游",
    "controls.reference.off": "引用线：关",
    "controls.reference.on": "引用线：开",
    "controls.depth": "深度",
    "controls.center": "中心",
    "controls.repel": "排斥",
    "controls.link": "连线",
    "controls.radial": "径向",
    "controls.linkDistance": "连线距离",
    "controls.fps": "FPS",
    "canvas.aria": "Shader include 引用图",
    "status.empty": "没有图数据",
    "status.direction.downstream": "下游",
    "status.direction.upstream": "上游",
    "status.summary":
      "{direction} · {traversal} · 代表 {representative} · 深度 {depth} · 节点 {nodes}/{maxNodes} · 边 {edges} · 模拟 {heat}%{truncatedSuffix}",
    "status.truncatedSuffix": " · 在 {maxNodes} 处截断",
    "search.meta.prompt": "根节点 {root} · 输入关键词开始搜索",
    "search.meta.results": "搜索结果 {total} · 根节点 {root} · 深度 {depth}",
    "search.meta.resultsPartial": "搜索结果 {shown} / {total} · 根节点 {root} · 深度 {depth}",
    "search.empty": "没有匹配文件。",
    "node.root.current": "当前根节点：{fileId}",
    "node.root.set": "设为根节点：{fileId}",
    "node.openViewer": "在 Shader Viewer V2 中打开：{fileId}",
    "node.remove.current": "当前根节点不能移除：{fileId}",
    "node.remove.action": "从图中移除节点：{fileId}",
    "error.missingVersion": "缺少 data-viewer-version",
    "error.noFiles": "shader viewer manifest 中没有文件",
    "error.initialRoot": "无法解析初始根文件",
    "error.bootstrap": "Shader reference graph 初始化失败：{reason}",
  },
  ja: {
    "search.toggle.open": "ファイル検索を開く",
    "search.toggle.close": "ファイル検索を閉じる",
    "search.title": "ファイル検索",
    "search.placeholder": "ファイルパスで検索 (.shader / .hlsl / .compute)",
    "search.filter.aria": "ファイル種別フィルター",
    "search.filter.all": "すべて",
    "search.filter.shader": "Shader",
    "search.filter.hlsl": "HLSL",
    "search.filter.compute": "Compute",
    "history.back.aria": "前のルートへ移動",
    "history.back.title": "前のルート",
    "history.forward.aria": "次のルートへ移動",
    "history.forward.title": "次のルート",
    "controls.reset.aria": "グラフコントロールをリセット",
    "controls.reset.title": "グラフコントロールをリセット",
    "controls.settings.off": "グラフ制御: OFF",
    "controls.settings.on": "グラフ制御: ON",
    "controls.direction.aria": "グラフ方向",
    "controls.direction.downstream": "下流",
    "controls.direction.upstream": "上流",
    "controls.reference.off": "参照線: OFF",
    "controls.reference.on": "参照線: ON",
    "controls.depth": "深度",
    "controls.center": "中心",
    "controls.repel": "反発",
    "controls.link": "リンク",
    "controls.radial": "放射",
    "controls.linkDistance": "リンク距離",
    "controls.fps": "FPS",
    "canvas.aria": "Shader include 参照グラフ",
    "status.empty": "グラフデータがありません",
    "status.direction.downstream": "下流",
    "status.direction.upstream": "上流",
    "status.summary":
      "{direction} · {traversal} · 代表 {representative} · 深度 {depth} · ノード {nodes}/{maxNodes} · エッジ {edges} · シミュ {heat}%{truncatedSuffix}",
    "status.truncatedSuffix": " · {maxNodes} で打ち切り",
    "search.meta.prompt": "ルート {root} · 入力して検索",
    "search.meta.results": "検索結果 {total} · ルート {root} · 深度 {depth}",
    "search.meta.resultsPartial": "検索結果 {shown} / {total} · ルート {root} · 深度 {depth}",
    "search.empty": "一致するファイルがありません。",
    "node.root.current": "現在のルート: {fileId}",
    "node.root.set": "ルートノードに設定: {fileId}",
    "node.openViewer": "Shader Viewer V2 で開く: {fileId}",
    "node.remove.current": "現在のルートは削除できません: {fileId}",
    "node.remove.action": "グラフからノードを削除: {fileId}",
    "error.missingVersion": "data-viewer-version がありません",
    "error.noFiles": "shader viewer manifest にファイルがありません",
    "error.initialRoot": "初期ルートファイルを解決できません",
    "error.bootstrap": "Shader reference graph の初期化に失敗: {reason}",
  },
} as const;

type ReferenceGraphTextKey = keyof (typeof REFERENCE_GRAPH_TEXT)["en"];

function parseReferenceGraphLocale(value: unknown): ReferenceGraphLocale {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized.startsWith("en")) return "en";
  if (normalized.startsWith("zh")) return "zh";
  if (normalized.startsWith("ja")) return "ja";
  return "ko";
}

function resolveReferenceGraphLocale(root: HTMLElement): ReferenceGraphLocale {
  const explicit = parseReferenceGraphLocale(root.dataset.locale);
  if (root.dataset.locale) return explicit;
  const ideRoot = root.closest<HTMLElement>("[data-svv2-locale]");
  if (ideRoot?.dataset.svv2Locale) {
    return parseReferenceGraphLocale(ideRoot.dataset.svv2Locale);
  }
  return parseReferenceGraphLocale(document.documentElement.lang || "");
}

function formatReferenceGraphText(
  locale: ReferenceGraphLocale,
  key: ReferenceGraphTextKey,
  params?: RefGraphTextParams,
): string {
  const template = REFERENCE_GRAPH_TEXT[locale][key] || REFERENCE_GRAPH_TEXT.en[key];
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, token: string) => {
    const value = params[token];
    return value === undefined || value === null ? "" : String(value);
  });
}

function graphText(
  state: Pick<GraphRuntimeState, "locale">,
  key: ReferenceGraphTextKey,
  params?: RefGraphTextParams,
): string {
  return formatReferenceGraphText(state.locale, key, params);
}

const SVG_NS = "http://www.w3.org/2000/svg";
type IconNode = Array<[tag: string, attrs: Record<string, string | number | undefined>]>;

const MIN_VIEW_SCALE = 0.3;
const MAX_VIEW_SCALE = 2.5;
const NODE_DRAG_MOVE_THRESHOLD_PX = 12;
const MIDDLE_PAN_MOVE_THRESHOLD_PX = NODE_DRAG_MOVE_THRESHOLD_PX * 2;
const NODE_DRAG_CLICK_SUPPRESS_MS = 260;
const TOUCH_LONG_PRESS_MS = 480;
const TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX = 10;
const TOUCH_PINCH_MIN_DISTANCE_PX = 14;
const TOUCH_CONTEXT_CLICK_SUPPRESS_MS = 560;
const SETTINGS_PANEL_VIEWPORT_PADDING_PX = 8;
const DEFAULT_MAX_DEPTH = 7;
const MIN_MAX_DEPTH = 1;
const MAX_MAX_DEPTH = 10;
const DEFAULT_SIMULATION_ACTIVE_FPS = 30;
const MIN_SIMULATION_ACTIVE_FPS = 5;
const MAX_SIMULATION_ACTIVE_FPS = 45;
const SIMULATION_IDLE_FPS_RATIO = 0.45;
const SIMULATION_MIN_IDLE_FPS = 3;
const MIN_SIM_DT_SECONDS = 1 / 120;
const MAX_SIM_DT_SECONDS = 1 / 20;
const SIMULATION_IDLE_AFTER_MS = 7000;
const SIMULATION_LOW_MOTION_ENERGY = 0.16;
const SIMULATION_SETTLE_ENERGY = 0.05;
const SIMULATION_SETTLE_ALPHA = 0.115;
const LAYOUT_TRANSITION_DURATION_MS = 220;
const SHARED_SECTOR_ID = "__shared__";
const WORLD_GRID_EXTENT = 120000;
const WORLD_GRID_MINOR_STEP = 55;
const WORLD_GRID_MAJOR_STEP = WORLD_GRID_MINOR_STEP * 10;
const NODE_ACTION_SLOT_STEP = 24;
const NODE_ACTION_RIGHT_SLOT_X = NODE_WIDTH - 28;
const NODE_ACTION_SLOT_Y = 7;
const NODE_ACTION_ICON_OFFSET = 4;

const DEFAULT_FORCE_TUNING: ForceTuning = {
  center: 0.24,
  repulsion: 0.76,
  link: 0.28,
  radial: 0.32,
  linkDistance: 1.34,
};

const ZERO_OFFSET: NodeOffset = { x: 0, y: 0 };

function resolveNodeActionSlotX(slotFromRight: number): number {
  return NODE_ACTION_RIGHT_SLOT_X - NODE_ACTION_SLOT_STEP * slotFromRight;
}

function createSvgElement<K extends keyof SVGElementTagNameMap>(tagName: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tagName);
}

// Render Lucide icon-node data into a namespaced SVG for both HTML and SVG UI.
function createLucideIcon(iconNode: IconNode, className: string): SVGSVGElement {
  const iconEl = createSvgElement("svg");
  iconEl.setAttribute("viewBox", "0 0 24 24");
  iconEl.setAttribute("fill", "none");
  iconEl.setAttribute("stroke", "currentColor");
  iconEl.setAttribute("stroke-width", "2");
  iconEl.setAttribute("stroke-linecap", "round");
  iconEl.setAttribute("stroke-linejoin", "round");
  iconEl.setAttribute("aria-hidden", "true");
  iconEl.setAttribute("class", className);

  for (const [tagName, attrs] of iconNode) {
    const child = document.createElementNS(SVG_NS, tagName);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined) continue;
      child.setAttribute(name, String(value));
    }
    iconEl.appendChild(child);
  }
  return iconEl;
}

function mountControlIcons(root: HTMLElement): void {
  const searchIconHost = root.querySelector<HTMLElement>("[data-rg-search-icon]");
  if (searchIconHost) {
    searchIconHost.replaceChildren(createLucideIcon(Search as IconNode, "shader-refgraph-control-icon"));
  }

  const historyBackIconHost = root.querySelector<HTMLElement>("[data-rg-history-back-icon]");
  if (historyBackIconHost) {
    historyBackIconHost.replaceChildren(createLucideIcon(ChevronLeft as IconNode, "shader-refgraph-control-icon"));
  }

  const historyForwardIconHost = root.querySelector<HTMLElement>("[data-rg-history-forward-icon]");
  if (historyForwardIconHost) {
    historyForwardIconHost.replaceChildren(
      createLucideIcon(ChevronRight as IconNode, "shader-refgraph-control-icon"),
    );
  }

  const resetIconHost = root.querySelector<HTMLElement>("[data-rg-reset-icon]");
  if (resetIconHost) {
    resetIconHost.replaceChildren(createLucideIcon(RefreshCw as IconNode, "shader-refgraph-control-icon"));
  }

  const settingsIconHost = root.querySelector<HTMLElement>("[data-rg-settings-icon]");
  if (settingsIconHost) {
    settingsIconHost.replaceChildren(createLucideIcon(Settings2 as IconNode, "shader-refgraph-control-icon"));
  }
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { credentials: "same-origin" });
  if (!response.ok) {
    throw new Error(`failed to fetch: ${path} (${response.status})`);
  }
  return (await response.json()) as T;
}

async function loadReferenceGraphManifest(versionDir: string): Promise<ReferenceGraphManifest> {
  return fetchJson<ReferenceGraphManifest>(`/generated/${versionDir}/viewer-v2/manifest.json`);
}

function renderError(root: HTMLElement, message: string): void {
  root.innerHTML = "";
  const error = document.createElement("div");
  error.className = "shader-viewer-error";
  error.textContent = message;
  root.appendChild(error);
}

function copyNodeOffsets(source: Map<string, NodeOffset>): Map<string, NodeOffset> {
  const copied = new Map<string, NodeOffset>();
  for (const [fileId, offset] of source.entries()) {
    copied.set(fileId, { x: offset.x, y: offset.y });
  }
  return copied;
}

function composePosition(base: PositionedNode, offset: NodeOffset): PositionedNode {
  return {
    x: base.x + offset.x,
    y: base.y + offset.y,
    depth: base.depth,
  };
}

function getNodeOffset(state: GraphRuntimeState, fileId: string): NodeOffset {
  return state.nodeOffsets.get(fileId) || ZERO_OFFSET;
}

function getNodeTargetPosition(state: GraphRuntimeState, fileId: string): PositionedNode | null {
  const base = state.currentLayout?.positions.get(fileId);
  if (!base) return null;
  return composePosition(base, getNodeOffset(state, fileId));
}

function getRenderedPosition(state: GraphRuntimeState, fileId: string): PositionedNode | null {
  const simulated = state.simulation?.nodes.get(fileId);
  if (simulated) {
    return {
      x: simulated.x,
      y: simulated.y,
      depth: simulated.depth,
    };
  }
  return getNodeTargetPosition(state, fileId);
}

function resolveLayoutVersionFromUrl(): RadialLayoutVersion {
  // V2 hint: default to v2 unless caller explicitly asks for `?rg-layout=v1`.
  const value = new URL(window.location.href).searchParams.get("rg-layout");
  return value === "v1" ? "v1" : "v2";
}

function resolveTraversalModeFromUrl(): TraverseGraphMode {
  // Experimental toggle: `?rg-traversal=dfs` switches traversal order for one-off comparison.
  const value = new URL(window.location.href).searchParams.get("rg-traversal");
  return value === "dfs" ? "dfs" : "bfs";
}

function resolveRepresentativeModeFromUrl(): "v2" | "legacy" {
  // V2 hint: keep query fallback for representative-edge experiments (`?rg-primary=legacy`).
  const value = new URL(window.location.href).searchParams.get("rg-primary");
  return value === "legacy" ? "legacy" : "v2";
}

function resolvePackageScope(fileId: string): string {
  const normalized = String(fileId || "").replace(/\\/g, "/");
  const firstSegment = normalized.split("/").find((segment) => segment.trim().length > 0);
  return firstSegment ? firstSegment.trim() : "(unknown)";
}

function resolvePackageDirSectorId(state: GraphRuntimeState, fileId: string): string {
  const meta = state.model.filesById.get(fileId);
  const directory = (meta?.directory || "").trim() || "(root)";
  const packageScope = resolvePackageScope(fileId);
  return `pkg:${packageScope}::dir:${directory}`;
}

function toPassSectorId(passName: string): string {
  return `pass:${passName}`;
}

function isPassSectorId(sectorId: string): boolean {
  return sectorId.startsWith("pass:");
}

function resolveIncludeSourceFileId(edge: ReferenceGraphIncludeEdge): string {
  return String(edge.sourceFileId || edge.fileId || "").trim();
}

function inferPassRangesFromRootIncludes(includes: ReferenceGraphIncludeEdge[]): ReferenceGraphShaderPassRange[] {
  // V2 hint: compatibility fallback for old manifest data without `shaderPassRanges`.
  const includeLines = includes
    .map((edge) => Number(edge.range?.start?.line))
    .filter((line) => Number.isFinite(line))
    .map((line) => Math.max(1, Math.floor(line)))
    .sort((a, b) => a - b);
  if (includeLines.length === 0) {
    return [];
  }

  const clusters: Array<{ startLine: number; endLine: number }> = [];
  let clusterStart = includeLines[0];
  let clusterEnd = includeLines[0];
  for (let i = 1; i < includeLines.length; i += 1) {
    const line = includeLines[i];
    if (line - clusterEnd > 120) {
      clusters.push({ startLine: clusterStart, endLine: clusterEnd });
      clusterStart = line;
      clusterEnd = line;
      continue;
    }
    clusterEnd = line;
  }
  clusters.push({ startLine: clusterStart, endLine: clusterEnd });

  return clusters.map((cluster, index) => ({
    name: `Pass ${index + 1}`,
    startLine: cluster.startLine,
    endLine: Math.max(cluster.startLine, cluster.endLine + 60),
  }));
}

function resolvePassRangesForRoot(
  manifest: ReferenceGraphManifest,
  rootFileId: string,
  rootIncludes: ReferenceGraphIncludeEdge[],
): ReferenceGraphShaderPassRange[] {
  // V2 hint: prefer generated pass metadata, then fallback to include-line clustering.
  const explicit = manifest.shaderPassRanges?.[rootFileId] || [];
  const normalizedExplicit = explicit
    .map((range) => ({
      name: String(range.name || "").trim(),
      startLine: Math.max(1, Math.floor(Number(range.startLine) || 0)),
      endLine: Math.max(1, Math.floor(Number(range.endLine) || 0)),
    }))
    .filter((range) => range.name.length > 0 && range.endLine >= range.startLine)
    .sort((a, b) => a.startLine - b.startLine);
  if (normalizedExplicit.length > 0) {
    return normalizedExplicit;
  }

  return inferPassRangesFromRootIncludes(rootIncludes);
}

function resolvePassNameForIncludeLine(
  passRanges: ReferenceGraphShaderPassRange[],
  line: number,
): string | null {
  const lineNo = Math.max(1, Math.floor(Number(line) || 0));
  for (const passRange of passRanges) {
    if (lineNo >= passRange.startLine && lineNo <= passRange.endLine) {
      return passRange.name;
    }
  }
  return null;
}

function buildTraversalDepthByFileId(traversal: GraphTraversalResult): Map<string, number> {
  const depthByFileId = new Map<string, number>();
  for (const node of traversal.nodes) {
    depthByFileId.set(node.fileId, node.depth);
  }
  return depthByFileId;
}

function buildTraversalParentSets(
  traversal: GraphTraversalResult,
  depthByFileId: Map<string, number>,
): Map<string, Set<string>> {
  const parentSetByChild = new Map<string, Set<string>>();
  for (const edge of traversal.edges) {
    if (edge.isCycle || edge.isAuxiliaryPrimary) continue;
    const sourceDepth = depthByFileId.get(edge.source);
    const targetDepth = depthByFileId.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;

    if (targetDepth === sourceDepth + 1) {
      const set = parentSetByChild.get(edge.target) || new Set<string>();
      set.add(edge.source);
      parentSetByChild.set(edge.target, set);
      continue;
    }
    if (sourceDepth === targetDepth + 1) {
      const set = parentSetByChild.get(edge.source) || new Set<string>();
      set.add(edge.target);
      parentSetByChild.set(edge.source, set);
    }
  }
  return parentSetByChild;
}

function buildPrimaryParentByChild(traversal: GraphTraversalResult): Map<string, string> {
  const depthByFileId = buildTraversalDepthByFileId(traversal);
  const primaryParentByChild = new Map<string, string>();
  for (const edge of traversal.edges) {
    if (edge.isCycle || edge.isAuxiliaryPrimary) continue;
    const sourceDepth = depthByFileId.get(edge.source);
    const targetDepth = depthByFileId.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;

    let childId = "";
    let parentId = "";
    if (targetDepth === sourceDepth + 1) {
      childId = edge.target;
      parentId = edge.source;
    } else if (sourceDepth === targetDepth + 1) {
      childId = edge.source;
      parentId = edge.target;
    } else {
      continue;
    }

    const existingParent = primaryParentByChild.get(childId);
    if (!existingParent || parentId.localeCompare(existingParent) < 0) {
      primaryParentByChild.set(childId, parentId);
    }
  }
  return primaryParentByChild;
}

function createEmptySectorContext(sharedSectorId = SHARED_SECTOR_ID): GraphSectorContext {
  return {
    sharedSectorId,
    sectorByFileId: new Map<string, string>(),
    sectorWeightByFileId: new Map<string, number>(),
    sectorOrderById: new Map<string, number>(),
  };
}

function buildPackageDirSectorMap(
  state: GraphRuntimeState,
  traversal: GraphTraversalResult,
): Map<string, string> {
  const sectorByFileId = new Map<string, string>();
  for (const node of traversal.nodes) {
    sectorByFileId.set(node.fileId, resolvePackageDirSectorId(state, node.fileId));
  }
  return sectorByFileId;
}

function applyPackageDirSectorPolicy(
  traversal: GraphTraversalResult,
  packageSectorByFileId: Map<string, string>,
  context: GraphSectorContext,
): void {
  const allSectors = new Set<string>();
  for (const node of traversal.nodes) {
    const sectorId = packageSectorByFileId.get(node.fileId) || "pkg:(unknown)::dir:(root)";
    context.sectorByFileId.set(node.fileId, sectorId);
    context.sectorWeightByFileId.set(node.fileId, node.depth === 0 ? 0 : node.depth <= 2 ? 0.2 : 0.12);
    allSectors.add(sectorId);
  }
  [...allSectors].sort((a, b) => a.localeCompare(b)).forEach((sectorId, index) => {
    context.sectorOrderById.set(sectorId, index);
  });
}

function buildRootIncludeEdgeIndexByTarget(
  includes: ReferenceGraphIncludeEdge[],
): Map<string, ReferenceGraphIncludeEdge[]> {
  const includesByTarget = new Map<string, ReferenceGraphIncludeEdge[]>();
  for (const includeEdge of includes) {
    const target = String(includeEdge.target || "").trim();
    if (!target) continue;
    const list = includesByTarget.get(target);
    if (list) {
      list.push(includeEdge);
    } else {
      includesByTarget.set(target, [includeEdge]);
    }
  }
  return includesByTarget;
}

function resolveDepthOneShaderSector(
  fileId: string,
  packageSectorId: string,
  rootIncludeEdgesByTarget: Map<string, ReferenceGraphIncludeEdge[]>,
  passRanges: ReferenceGraphShaderPassRange[],
  sharedSectorId: string,
): { sectorId: string; weight: number } {
  const candidatePassNames = new Set<string>();
  const rootIncludesToNode = rootIncludeEdgesByTarget.get(fileId) || [];
  for (const includeEdge of rootIncludesToNode) {
    const includeLine = Number(includeEdge.range?.start?.line);
    if (!Number.isFinite(includeLine)) continue;
    const passName = resolvePassNameForIncludeLine(passRanges, includeLine);
    if (passName) {
      candidatePassNames.add(passName);
    }
  }

  if (candidatePassNames.size === 1) {
    return {
      sectorId: toPassSectorId([...candidatePassNames][0]),
      weight: 1,
    };
  }
  if (candidatePassNames.size > 1) {
    return {
      sectorId: sharedSectorId,
      weight: 0.62,
    };
  }
  return {
    sectorId: packageSectorId,
    weight: 0.2,
  };
}

function resolveDeepShaderSector(
  fileId: string,
  depth: number,
  packageSectorId: string,
  parentSetByChild: Map<string, Set<string>>,
  sectorByFileId: Map<string, string>,
  sharedSectorId: string,
): { sectorId: string; weight: number } {
  const parentIds = [...(parentSetByChild.get(fileId) || [])].sort((a, b) => a.localeCompare(b));
  const passParentSectors = new Set<string>();
  for (const parentId of parentIds) {
    const parentSectorId = sectorByFileId.get(parentId) || "";
    if (isPassSectorId(parentSectorId)) {
      passParentSectors.add(parentSectorId);
    }
  }

  if (passParentSectors.size > 1) {
    return {
      sectorId: sharedSectorId,
      weight: depth <= 2 ? 0.6 : 0.34,
    };
  }
  if (passParentSectors.size === 1) {
    return {
      sectorId: [...passParentSectors][0],
      weight: depth <= 2 ? (depth === 2 ? 0.74 : 1) : 0.42,
    };
  }
  return {
    sectorId: packageSectorId,
    weight: depth <= 2 ? 0.2 : 0.12,
  };
}

function finalizeSectorOrder(
  context: GraphSectorContext,
  passSectorIdsInDeclaredOrder: string[],
): void {
  const usedSectorIds = new Set<string>(context.sectorByFileId.values());
  let order = 0;
  for (const passSectorId of passSectorIdsInDeclaredOrder) {
    if (!usedSectorIds.has(passSectorId)) continue;
    context.sectorOrderById.set(passSectorId, order);
    order += 1;
  }

  if (usedSectorIds.has(context.sharedSectorId)) {
    context.sectorOrderById.set(context.sharedSectorId, order);
    order += 1;
  }

  const packageSectorIds = [...usedSectorIds]
    .filter((sectorId) => !isPassSectorId(sectorId) && sectorId !== context.sharedSectorId)
    .sort((a, b) => a.localeCompare(b));
  for (const sectorId of packageSectorIds) {
    context.sectorOrderById.set(sectorId, order);
    order += 1;
  }
}

// V2: topology-first sector assignment before radial scaffold build.
function resolveSectorContext(state: GraphRuntimeState, traversal: GraphTraversalResult): GraphSectorContext {
  const context = createEmptySectorContext();
  if (traversal.nodes.length === 0) {
    return context;
  }

  const rootId = state.selectedRootId;
  const rootMeta = state.model.filesById.get(rootId);
  const rootIsShader = rootMeta?.type === "shader";
  const depthByFileId = buildTraversalDepthByFileId(traversal);
  const parentSetByChild = buildTraversalParentSets(traversal, depthByFileId);
  const packageSectorByFileId = buildPackageDirSectorMap(state, traversal);

  if (!rootIsShader) {
    // V2 hint: non-shader roots stay on package+dir sectors only.
    applyPackageDirSectorPolicy(traversal, packageSectorByFileId, context);
    return context;
  }

  const rootIncludes = (state.manifest.includeGraph || []).filter((edge) => {
    return resolveIncludeSourceFileId(edge) === rootId;
  });
  const rootIncludeEdgesByTarget = buildRootIncludeEdgeIndexByTarget(rootIncludes);
  const passRanges = resolvePassRangesForRoot(state.manifest, rootId, rootIncludes);
  const passSectorIdsInDeclaredOrder = passRanges.map((range) => toPassSectorId(range.name));

  const orderedNodes = traversal.nodes.slice().sort((a, b) => {
    if (a.depth !== b.depth) return a.depth - b.depth;
    return a.fileId.localeCompare(b.fileId);
  });

  for (const node of orderedNodes) {
    const packageSectorId = packageSectorByFileId.get(node.fileId) || "pkg:(unknown)::dir:(root)";
    if (node.depth === 0) {
      context.sectorByFileId.set(node.fileId, packageSectorId);
      context.sectorWeightByFileId.set(node.fileId, 0);
      continue;
    }

    const resolved =
      node.depth === 1
        ? resolveDepthOneShaderSector(
            node.fileId,
            packageSectorId,
            rootIncludeEdgesByTarget,
            passRanges,
            context.sharedSectorId,
          )
        : resolveDeepShaderSector(
            node.fileId,
            node.depth,
            packageSectorId,
            parentSetByChild,
            context.sectorByFileId,
            context.sharedSectorId,
          );

    context.sectorByFileId.set(node.fileId, resolved.sectorId);
    context.sectorWeightByFileId.set(node.fileId, resolved.weight);
  }

  finalizeSectorOrder(context, passSectorIdsInDeclaredOrder);
  return context;
}

function captureRenderedPositionsForTraversal(
  state: GraphRuntimeState,
  traversal: GraphTraversalResult,
): Map<string, { x: number; y: number }> {
  // V2 hint: capture pre-rerender positions to interpolate root/filter transitions in 220ms.
  const fromByFileId = new Map<string, { x: number; y: number }>();
  for (const node of traversal.nodes) {
    const rendered = getRenderedPosition(state, node.fileId);
    if (!rendered) continue;
    fromByFileId.set(node.fileId, { x: rendered.x, y: rendered.y });
  }
  return fromByFileId;
}

function updateLayoutTransitionProgress(state: GraphRuntimeState, now = performance.now()): number {
  const transition = state.layoutTransition;
  if (!transition) return 1;
  const progress = clamp((now - transition.startedAt) / Math.max(1, transition.durationMs), 0, 1);
  if (progress >= 1) {
    state.layoutTransition = null;
    return 1;
  }
  return progress;
}

function resolveRadialLayoutOptions(state: GraphRuntimeState): BuildRadialLayoutOptions {
  if (state.layoutVersion === "v1" || !state.currentSectorContext) {
    return { version: "v1" };
  }

  // V2 hint: pass sector ordering/options into core radial scaffold builder.
  return {
    version: "v2",
    sectorByFileId: state.currentSectorContext.sectorByFileId,
    sectorOrderById: state.currentSectorContext.sectorOrderById,
    sharedSectorId: state.currentSectorContext.sharedSectorId,
  };
}

function formatPercent(value: number): string {
  return `${Math.round(clamp(value, 0, 1) * 100)}%`;
}

function readRangePercent(input: HTMLInputElement): number {
  const raw = Number.parseFloat(input.value);
  if (!Number.isFinite(raw)) return 0;
  return clamp(raw / 100, 0, 1);
}

function writeRangePercent(input: HTMLInputElement, value: number): void {
  input.value = String(Math.round(clamp(value, 0, 1) * 100));
}

function syncForceControlText(state: GraphRuntimeState): void {
  state.layout.depthValueEl.textContent = String(state.maxDepth);
  state.layout.frameRateValueEl.textContent = `${Math.round(state.simulationActiveFps)} fps`;
  state.layout.centerValueEl.textContent = formatPercent(state.forceTuning.center);
  state.layout.repulsionValueEl.textContent = formatPercent(state.forceTuning.repulsion);
  state.layout.linkValueEl.textContent = formatPercent(state.forceTuning.link);
  state.layout.radialValueEl.textContent = formatPercent(state.forceTuning.radial);
  state.layout.linkDistanceValueEl.textContent = `${state.forceTuning.linkDistance.toFixed(2)}x`;
}

function syncForceControlInputs(state: GraphRuntimeState): void {
  state.layout.depthRangeEl.value = String(state.maxDepth);
  state.layout.frameRateRangeEl.value = String(Math.round(state.simulationActiveFps));
  writeRangePercent(state.layout.centerRangeEl, state.forceTuning.center);
  writeRangePercent(state.layout.repulsionRangeEl, state.forceTuning.repulsion);
  writeRangePercent(state.layout.linkRangeEl, state.forceTuning.link);
  writeRangePercent(state.layout.radialRangeEl, state.forceTuning.radial);
  state.layout.linkDistanceRangeEl.value = String(Math.round(state.forceTuning.linkDistance * 100));
  syncForceControlText(state);
}

function syncSearchUiState(state: GraphRuntimeState): void {
  const isOpen = state.searchPanelOpen;
  // Scope search-open styling to the controls overlay itself to reduce cross-layout side effects.
  state.layout.searchControlsEl.dataset.searchState = isOpen ? "open" : "closed";
  state.layout.searchToggleButton.classList.toggle("is-active", isOpen);
  state.layout.searchToggleButton.setAttribute("aria-expanded", String(isOpen));
  const searchToggleLabel = isOpen
    ? graphText(state, "search.toggle.close")
    : graphText(state, "search.toggle.open");
  state.layout.searchToggleButton.setAttribute("aria-label", searchToggleLabel);
  state.layout.searchToggleButton.title = searchToggleLabel;
}

function clampSettingsPanelToViewport(state: GraphRuntimeState): void {
  const panelEl = state.layout.settingsPanelEl;
  // Reset any prior offset before measuring the natural open position.
  panelEl.style.removeProperty("--rg-settings-panel-shift-x");
  panelEl.style.removeProperty("--rg-settings-panel-shift-y");
  panelEl.style.removeProperty("--rg-settings-panel-max-height");
  if (!state.settingsPanelOpen) return;

  const rootRect = state.root.getBoundingClientRect();
  if (rootRect.width <= 0 || rootRect.height <= 0) return;

  const viewportLeft = SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const viewportTop = SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const viewportRight = window.innerWidth - SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const viewportBottom = window.innerHeight - SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const containerPad = 4;
  const allowedLeft = Math.max(viewportLeft, rootRect.left + containerPad);
  const allowedTop = Math.max(viewportTop, rootRect.top + containerPad);
  const allowedRight = Math.min(viewportRight, rootRect.right - containerPad);
  const allowedBottom = Math.min(viewportBottom, rootRect.bottom - containerPad);
  const maxHeight = Math.max(160, Math.floor(allowedBottom - allowedTop));
  panelEl.style.setProperty("--rg-settings-panel-max-height", `${maxHeight}px`);

  const panelRect = panelEl.getBoundingClientRect();
  let shiftX = 0;
  let shiftY = 0;

  if (panelRect.right > allowedRight) {
    shiftX -= panelRect.right - allowedRight;
  }
  if (panelRect.left + shiftX < allowedLeft) {
    shiftX += allowedLeft - (panelRect.left + shiftX);
  }

  if (panelRect.bottom > allowedBottom) {
    shiftY -= panelRect.bottom - allowedBottom;
  }
  if (panelRect.top + shiftY < allowedTop) {
    shiftY += allowedTop - (panelRect.top + shiftY);
  }

  panelEl.style.setProperty("--rg-settings-panel-shift-x", `${Math.round(shiftX)}px`);
  panelEl.style.setProperty("--rg-settings-panel-shift-y", `${Math.round(shiftY)}px`);
}

function syncSettingsUiState(state: GraphRuntimeState): void {
  const isOpen = state.settingsPanelOpen;
  // Keep settings-panel open/close style state local to corner controls.
  state.layout.cornerControlsEl.dataset.settingsState = isOpen ? "open" : "closed";
  state.layout.settingsToggleButton.classList.toggle("is-active", isOpen);
  state.layout.settingsToggleButton.setAttribute("aria-expanded", String(isOpen));
  state.layout.settingsToggleLabelEl.textContent = isOpen
    ? graphText(state, "controls.settings.on")
    : graphText(state, "controls.settings.off");
  if (!isOpen) {
    state.layout.settingsPanelEl.style.removeProperty("--rg-settings-panel-shift-x");
    state.layout.settingsPanelEl.style.removeProperty("--rg-settings-panel-shift-y");
    state.layout.settingsPanelEl.style.removeProperty("--rg-settings-panel-max-height");
    return;
  }
  window.requestAnimationFrame(() => {
    clampSettingsPanelToViewport(state);
  });
}

// Keep root-history buttons in sync with current back/forward stack availability.
function isRootHistoryCandidateValid(state: GraphRuntimeState, fileId: string): boolean {
  if (!fileId) return false;
  if (!state.model.filesById.has(fileId)) return false;
  if (state.transientRemovedNodeIds.has(fileId)) return false;
  return true;
}

function pruneRemovedRootsFromHistory(state: GraphRuntimeState): void {
  state.rootHistoryBackStack = state.rootHistoryBackStack.filter((fileId) =>
    isRootHistoryCandidateValid(state, fileId),
  );
  state.rootHistoryForwardStack = state.rootHistoryForwardStack.filter((fileId) =>
    isRootHistoryCandidateValid(state, fileId),
  );
}

function syncRootHistoryUi(state: GraphRuntimeState): void {
  pruneRemovedRootsFromHistory(state);
  const canGoBack = state.rootHistoryBackStack.length > 0;
  const canGoForward = state.rootHistoryForwardStack.length > 0;

  state.layout.historyBackButton.disabled = !canGoBack;
  state.layout.historyBackButton.setAttribute("aria-disabled", String(!canGoBack));
  state.layout.historyForwardButton.disabled = !canGoForward;
  state.layout.historyForwardButton.setAttribute("aria-disabled", String(!canGoForward));
}

function pushRootHistory(state: GraphRuntimeState, nextRootFileId: string): void {
  const currentRootFileId = state.selectedRootId;
  if (!currentRootFileId || currentRootFileId === nextRootFileId) return;
  if (!isRootHistoryCandidateValid(state, currentRootFileId)) return;
  state.rootHistoryBackStack.push(currentRootFileId);
  state.rootHistoryForwardStack.length = 0;
}

function popValidRootHistoryCandidate(state: GraphRuntimeState, stack: string[]): string | null {
  // Removed nodes can remain in history after graph mutations; skip them lazily at pop time.
  while (stack.length > 0) {
    const fileId = stack.pop();
    if (fileId && isRootHistoryCandidateValid(state, fileId)) {
      return fileId;
    }
  }
  return null;
}

function popBackRootHistory(state: GraphRuntimeState): string | null {
  const previous = popValidRootHistoryCandidate(state, state.rootHistoryBackStack);
  if (!previous) return null;
  if (state.selectedRootId && isRootHistoryCandidateValid(state, state.selectedRootId)) {
    state.rootHistoryForwardStack.push(state.selectedRootId);
  }
  return previous;
}

function popForwardRootHistory(state: GraphRuntimeState): string | null {
  const next = popValidRootHistoryCandidate(state, state.rootHistoryForwardStack);
  if (!next) return null;
  if (state.selectedRootId && isRootHistoryCandidateValid(state, state.selectedRootId)) {
    state.rootHistoryBackStack.push(state.selectedRootId);
  }
  return next;
}

function removeTransientNode(state: GraphRuntimeState, fileId: string): void {
  if (!fileId || fileId === state.selectedRootId) return;
  if (!state.model.filesById.has(fileId)) return;
  if (state.transientRemovedNodeIds.has(fileId)) return;

  state.transientRemovedNodeIds.add(fileId);
  state.nodeOffsets.delete(fileId);
  state.previousPrimaryByChild.clear();
  state.lastDraggedNode = null;

  if (state.hoveredFileId === fileId) {
    setHoveredNode(state, null);
  }
  if (state.pinnedHoverFileId === fileId) {
    clearPinnedHover(state);
  }

  if (state.nodeDragState?.fileId === fileId) {
    state.nodeDragState = null;
    setInteractionModeClass(state);
  }
  if (state.panState !== null) {
    state.panState = null;
    setInteractionModeClass(state);
  }

  pruneRemovedRootsFromHistory(state);
  markInteracting(state);
  renderGraph(state, { resetViewport: false });
  syncRootHistoryUi(state);
  renderSearchResults(state);
}

function enqueueReachableFile(
  state: GraphRuntimeState,
  reachable: Set<string>,
  queue: string[],
  fileId: string,
): void {
  if (!state.model.filesById.has(fileId)) return;
  if (state.transientRemovedNodeIds.has(fileId)) return;
  if (reachable.has(fileId)) return;
  reachable.add(fileId);
  queue.push(fileId);
}

function buildRootReachableFileSet(state: GraphRuntimeState): Set<string> {
  const reachable = new Set<string>();
  const rootFileId = state.selectedRootId;
  if (!rootFileId) return reachable;
  if (!state.model.filesById.has(rootFileId)) return reachable;
  if (state.transientRemovedNodeIds.has(rootFileId)) return reachable;

  const queue: string[] = [rootFileId];
  reachable.add(rootFileId);

  let head = 0;
  while (head < queue.length) {
    const currentFileId = queue[head];
    head += 1;

    const outgoingEdges = state.model.outgoing.get(currentFileId) || [];
    for (const edge of outgoingEdges) {
      // Connectivity pruning is undirected: include outgoing neighbors.
      enqueueReachableFile(state, reachable, queue, edge.target);
    }

    const incomingEdges = state.model.incoming.get(currentFileId) || [];
    for (const edge of incomingEdges) {
      // Connectivity pruning is undirected: include incoming neighbors as well.
      enqueueReachableFile(state, reachable, queue, edge.source);
    }
  }

  return reachable;
}

// Blur currently focused control only when it belongs to the given overlay/container.
function blurActiveElementInside(container: HTMLElement): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement && container.contains(active)) {
    active.blur();
  }
}

// Single entry point for search-overlay open/close so aria/class/data-state stay in sync.
function setSearchOverlayOpen(state: GraphRuntimeState, nextOpen: boolean): void {
  if (state.searchPanelOpen === nextOpen) return;
  state.searchPanelOpen = nextOpen;
  syncSearchUiState(state);
}

function closeSearchOverlay(state: GraphRuntimeState): void {
  blurActiveElementInside(state.layout.searchControlsEl);
  setSearchOverlayOpen(state, false);
}

// Single entry point for settings-overlay open/close to preserve clamp lifecycle.
function setSettingsOverlayOpen(state: GraphRuntimeState, nextOpen: boolean): void {
  if (state.settingsPanelOpen === nextOpen) return;
  state.settingsPanelOpen = nextOpen;
  syncSettingsUiState(state);
}

// Collapse right controls overlay while safely releasing focus from inner controls.
function closeSettingsOverlay(state: GraphRuntimeState): void {
  if (!state.settingsPanelOpen) return;
  blurActiveElementInside(state.layout.settingsPanelEl);
  setSettingsOverlayOpen(state, false);
}

// Restore graph-view knobs to default traversal/render tuning and rerender from scratch.
function resetGraphControls(state: GraphRuntimeState): void {
  state.direction = "downstream";
  state.showCycleReferences = true;
  state.fileTypeFilter = "all";
  state.maxDepth = DEFAULT_MAX_DEPTH;
  state.simulationActiveFps = DEFAULT_SIMULATION_ACTIVE_FPS;
  state.forceTuning = { ...DEFAULT_FORCE_TUNING };
  state.nodeOffsets.clear();
  state.previousPrimaryByChild.clear();
  state.transientRemovedNodeIds.clear();
  pruneRemovedRootsFromHistory(state);
  state.lastInteractionAt = performance.now();
  state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  clearPinnedHover(state);
  setHoveredNode(state, null);

  syncForceControlInputs(state);
  syncTabState(state);
  syncRootHistoryUi(state);
  renderSearchResults(state);
  markInteracting(state);
  renderGraph(state, { resetViewport: true });
}

function isNodeActionTarget(target: Element | null): boolean {
  return Boolean(
    target?.closest("a") ||
      target?.closest(".shader-refgraph-node-root-button") ||
      target?.closest(".shader-refgraph-node-remove-button"),
  );
}

function shouldClearPinnedHoverFromPointer(event: PointerEvent): boolean {
  return event.pointerType === "mouse" && event.button === 2;
}

// Keep a specific node visually on top by appending it as the last child.
function promoteNodeToFront(state: GraphRuntimeState, fileId: string | null): void {
  if (!fileId) return;
  const nodeEl = state.nodeElements.get(fileId);
  if (!nodeEl) return;
  state.layout.nodesLayerEl.appendChild(nodeEl);
}

function clearPinnedHover(state: GraphRuntimeState): void {
  if (state.pinnedHoverFileId === null) return;
  state.pinnedHoverFileId = null;
  promoteNodeToFront(state, state.selectedRootId);
  applyHoverState(state);
}

function pinHoverToNode(state: GraphRuntimeState, fileId: string): void {
  state.pinnedHoverFileId = fileId;
  // Ensure click-pinned node stays above overlapping neighbors.
  promoteNodeToFront(state, fileId);
  setHoveredNode(state, fileId);
}

function applyNodeTransform(nodeEl: SVGGElement, pos: PositionedNode): void {
  nodeEl.setAttribute(
    "transform",
    `translate(${(pos.x - NODE_WIDTH / 2).toFixed(2)} ${(pos.y - NODE_HEIGHT / 2).toFixed(2)})`,
  );
}

function setInteractionModeClass(state: GraphRuntimeState): void {
  state.root.classList.toggle("is-panning", state.panState !== null);
  state.root.classList.toggle("is-node-dragging", state.nodeDragState !== null);
}

function markInteracting(state: GraphRuntimeState): void {
  state.lastInteractionAt = performance.now();
  state.root.classList.add("is-interacting");
  if (state.interactionTimer !== null) {
    window.clearTimeout(state.interactionTimer);
  }
  state.interactionTimer = window.setTimeout(() => {
    state.root.classList.remove("is-interacting");
    state.interactionTimer = null;
  }, INTERACTION_IDLE_MS);
}

function boostInteractiveFrameRate(state: GraphRuntimeState): void {
  state.lastInteractionAt = performance.now();
  state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  markInteracting(state);
}

// Build one force-step context from current traversal/layout/runtime knobs.
function buildForceStepContext(state: GraphRuntimeState): ForceStepContext | null {
  if (!state.currentTraversal || !state.currentLayout) return null;
  const transitionProgress = updateLayoutTransitionProgress(state);
  const transitionFromByFileId =
    transitionProgress < 1 ? state.layoutTransition?.fromByFileId || null : null;
  // V2 hint: activate force-lock only after drag threshold crossing to avoid pre-drag snapback.
  const activeDraggedFileId = state.nodeDragState?.moved ? state.nodeDragState.fileId : null;
  return {
    traversalNodes: state.currentTraversal.nodes,
    traversalEdges: state.currentTraversal.edges,
    layout: state.currentLayout,
    offsets: state.nodeOffsets,
    tuning: state.forceTuning,
    rootFileId: state.selectedRootId,
    draggedFileId: activeDraggedFileId,
    layoutVersion: state.layoutVersion,
    sectorByFileId: state.currentSectorContext?.sectorByFileId,
    sectorWeightByFileId: state.currentSectorContext?.sectorWeightByFileId,
    sharedSectorId: state.currentSectorContext?.sharedSectorId || SHARED_SECTOR_ID,
    transitionFromByFileId,
    transitionProgress,
    // V2 hint: re-center severe outliers when topology changes (root/depth/filter).
    resetLargeOutliers: state.layoutVersion === "v2",
  };
}

function stopSimulationLoop(state: GraphRuntimeState): void {
  if (state.simulationRaf !== null) {
    window.cancelAnimationFrame(state.simulationRaf);
    state.simulationRaf = null;
  }
}

function freezeSimulationMotion(state: GraphRuntimeState): void {
  stopSimulationLoop(state);
  state.layoutTransition = null;
  const simulation = state.simulation;
  if (!simulation) return;
  simulation.alpha = 0;
  state.simulationLastEnergy = 0;
  for (const node of simulation.nodes.values()) {
    node.vx = 0;
    node.vy = 0;
  }
}

// Adaptive simulation ticker: active cadence on interaction, idle cadence on low motion.
function runSimulationStep(state: GraphRuntimeState, now: number): void {
  state.simulationRaf = null;
  const simulation = state.simulation;
  const ctx = simulation ? buildForceStepContext(state) : null;
  if (!simulation || !ctx) {
    return;
  }

  if (state.simulationLastTime <= 0) {
    state.simulationLastTime = now;
  }
  const elapsedMs = now - state.simulationLastTime;
  const elapsedSinceInteraction = now - state.lastInteractionAt;
  const idleByTimeout = elapsedSinceInteraction >= SIMULATION_IDLE_AFTER_MS;
  const idleByLowMotion =
    state.simulationLastEnergy > 0 && state.simulationLastEnergy <= SIMULATION_LOW_MOTION_ENERGY;
  const useIdleRate = idleByTimeout || idleByLowMotion;
  // Timeout is treated as a hard-stop guard: end simulation instead of running at idle FPS.
  if (idleByTimeout && state.nodeDragState === null) {
    freezeSimulationMotion(state);
    return;
  }
  const activeFps = clamp(
    Math.round(state.simulationActiveFps),
    MIN_SIMULATION_ACTIVE_FPS,
    MAX_SIMULATION_ACTIVE_FPS,
  );
  const idleFps = Math.max(
    SIMULATION_MIN_IDLE_FPS,
    Math.min(activeFps, Math.round(activeFps * SIMULATION_IDLE_FPS_RATIO)),
  );
  const frameIntervalMs = 1000 / (useIdleRate ? idleFps : activeFps);

  if (elapsedMs < frameIntervalMs) {
    state.simulationRaf = window.requestAnimationFrame((tickNow) => {
      runSimulationStep(state, tickNow);
    });
    return;
  }
  state.simulationLastTime = now;
  const dtSeconds = clamp(elapsedMs / 1000, MIN_SIM_DT_SECONDS, MAX_SIM_DT_SECONDS);
  const energy = stepForceSimulation(simulation, ctx, dtSeconds);
  state.simulationLastEnergy = energy;
  refreshGraphGeometry(state);

  const transitionInProgress = state.layoutTransition !== null;
  const keepRunning =
    transitionInProgress ||
    energy > SIMULATION_SETTLE_ENERGY ||
    simulation.alpha > SIMULATION_SETTLE_ALPHA ||
    state.nodeDragState !== null;
  if (keepRunning) {
    state.simulationRaf = window.requestAnimationFrame((tickNow) => {
      runSimulationStep(state, tickNow);
    });
    return;
  }

  syncSimulatedPositionsToTargets(
    state,
    ctx.traversalNodes.map((node) => node.fileId),
  );
  refreshGraphGeometry(state);
}

function ensureSimulationLoop(state: GraphRuntimeState): void {
  if (!state.simulation || state.simulationRaf !== null) {
    return;
  }
  state.simulationLastTime = performance.now();
  state.simulationRaf = window.requestAnimationFrame((now) => {
    runSimulationStep(state, now);
  });
}

function reheatSimulation(state: GraphRuntimeState, alpha = 0.6): void {
  setForceHeat(state.simulation, alpha);
  ensureSimulationLoop(state);
}

function syncSimulatedPositionsToTargets(state: GraphRuntimeState, fileIds: Iterable<string>): void {
  const simulation = state.simulation;
  if (!simulation) return;
  for (const fileId of fileIds) {
    const node = simulation.nodes.get(fileId);
    if (!node) continue;
    const target = getNodeTargetPosition(state, fileId);
    if (!target) continue;
    node.x = target.x;
    node.y = target.y;
    node.vx = 0;
    node.vy = 0;
  }
}

function applyViewportTransform(state: GraphRuntimeState): void {
  const { x, y, scale } = state.viewport;
  state.layout.panZoomEl.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
}

function toWorldPointFromClient(
  state: GraphRuntimeState,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  const canvasX = clientX - rect.left;
  const canvasY = clientY - rect.top;
  return {
    x: (canvasX - state.viewport.x) / state.viewport.scale,
    y: (canvasY - state.viewport.y) / state.viewport.scale,
  };
}

function computeVisibleBounds(state: GraphRuntimeState): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
} | null {
  const layout = state.currentLayout;
  if (!layout) return null;

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const fileId of layout.positions.keys()) {
    const pos = getRenderedPosition(state, fileId);
    if (!pos) continue;
    minX = Math.min(minX, pos.x - NODE_WIDTH / 2);
    minY = Math.min(minY, pos.y - NODE_HEIGHT / 2);
    maxX = Math.max(maxX, pos.x + NODE_WIDTH / 2);
    maxY = Math.max(maxY, pos.y + NODE_HEIGHT / 2);
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return null;
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

function fitViewportToBounds(state: GraphRuntimeState): void {
  const bounds = computeVisibleBounds(state);
  if (!bounds) {
    return;
  }

  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    state.viewport = { x: 28, y: 28, scale: 1 };
    applyViewportTransform(state);
    return;
  }

  const pad = 28;
  const fitScaleX = (rect.width - pad * 2) / Math.max(bounds.width, 1);
  const fitScaleY = (rect.height - pad * 2) / Math.max(bounds.height, 1);
  const scale = clamp(Math.min(fitScaleX, fitScaleY, 1), MIN_VIEW_SCALE, MAX_VIEW_SCALE);
  const contentWidth = bounds.width * scale;
  const contentHeight = bounds.height * scale;

  state.viewport.scale = scale;
  state.viewport.x = Math.round((rect.width - contentWidth) / 2 - bounds.minX * scale);
  state.viewport.y = Math.round((rect.height - contentHeight) / 2 - bounds.minY * scale);
  applyViewportTransform(state);
}

function syncStatusText(state: GraphRuntimeState): void {
  const traversal = state.currentTraversal;
  if (!traversal) {
    state.layout.statusEl.textContent = graphText(state, "status.empty");
    return;
  }

  const directionLabel = state.direction === "downstream"
    ? graphText(state, "status.direction.downstream")
    : graphText(state, "status.direction.upstream");
  const traversalLabel = state.traversalMode.toUpperCase();
  const representativeLabel = state.representativeMode === "legacy" ? "legacy" : "v2";
  const truncatedSuffix = traversal.truncated
    ? graphText(state, "status.truncatedSuffix", { maxNodes: MAX_GRAPH_NODES })
    : "";
  const heat = state.simulation ? Math.round(state.simulation.alpha * 100) : 0;
  state.layout.statusEl.textContent = graphText(state, "status.summary", {
    direction: directionLabel,
    traversal: traversalLabel,
    representative: representativeLabel,
    depth: state.maxDepth,
    nodes: traversal.nodes.length,
    maxNodes: MAX_GRAPH_NODES,
    edges: traversal.edges.length,
    heat,
    truncatedSuffix,
  });
}

function syncTabState(state: GraphRuntimeState): void {
  for (const button of state.layout.directionButtons) {
    const active = button.dataset.rgDirection === state.direction;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
  const showCycleReferences = state.showCycleReferences;
  state.layout.cycleReferenceToggleButton.classList.toggle("is-active", showCycleReferences);
  state.layout.cycleReferenceToggleButton.setAttribute("aria-pressed", String(showCycleReferences));
  state.layout.cycleReferenceToggleButton.textContent = showCycleReferences
    ? graphText(state, "controls.reference.on")
    : graphText(state, "controls.reference.off");
  for (const button of state.layout.typeButtons) {
    const active = button.dataset.rgFileType === state.fileTypeFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
}

function applyCycleReferenceVisibility(state: GraphRuntimeState): void {
  for (const binding of state.renderedEdges) {
    const hidden = binding.edge.isCycle && !state.showCycleReferences;
    binding.pathEl.classList.toggle("is-hidden", hidden);
    binding.arrowEl.classList.toggle("is-hidden", hidden);
    if (binding.labelEl) {
      binding.labelEl.classList.toggle("is-hidden", hidden);
    }
  }
}

function renderSearchResults(state: GraphRuntimeState): void {
  const query = state.searchQuery.trim();
  if (!query) {
    state.lastSearchResults = [];
    state.layout.searchMetaEl.textContent = graphText(state, "search.meta.prompt", {
      root: state.selectedRootId,
    });
    state.layout.resultsEl.innerHTML = "";
    return;
  }

  const matches = getSearchMatches(state.model, query, state.fileTypeFilter).filter(
    (file) => !state.transientRemovedNodeIds.has(file.fileId),
  );
  state.lastSearchResults = matches.slice(0, SEARCH_RESULT_LIMIT);

  const total = matches.length;
  const shown = state.lastSearchResults.length;
  state.layout.searchMetaEl.textContent = total > shown
    ? graphText(state, "search.meta.resultsPartial", {
      shown,
      total,
      root: state.selectedRootId,
      depth: state.maxDepth,
    })
    : graphText(state, "search.meta.results", {
      total,
      root: state.selectedRootId,
      depth: state.maxDepth,
    });

  state.layout.resultsEl.innerHTML = "";
  if (state.lastSearchResults.length === 0) {
    const empty = document.createElement("p");
    empty.className = "shader-refgraph-empty";
    empty.textContent = graphText(state, "search.empty");
    state.layout.resultsEl.appendChild(empty);
    return;
  }

  for (const file of state.lastSearchResults) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shader-refgraph-result-item";
    if (file.fileId === state.selectedRootId) {
      button.classList.add("is-active");
    }

    const pathEl = document.createElement("span");
    pathEl.className = "shader-refgraph-result-path";
    pathEl.textContent = file.fileId;

    const badgeEl = document.createElement("span");
    badgeEl.className = "shader-refgraph-result-type";
    badgeEl.textContent = file.type.toUpperCase();

    button.append(pathEl, badgeEl);
    button.addEventListener("click", () => {
      selectRootFromInteraction(state, file.fileId, { resetViewport: true });
    });
    state.layout.resultsEl.appendChild(button);
  }
}

function syncRootToUrl(rootFileId: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("file", rootFileId);
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

function pruneNodeOffsets(state: GraphRuntimeState): void {
  const traversal = state.currentTraversal;
  if (!traversal) {
    state.nodeOffsets.clear();
    return;
  }

  const visibleFiles = new Set(traversal.nodes.map((node) => node.fileId));
  for (const fileId of state.nodeOffsets.keys()) {
    if (!visibleFiles.has(fileId)) {
      state.nodeOffsets.delete(fileId);
    }
  }
}

function rebuildDirectionAdjacency(state: GraphRuntimeState): void {
  state.adjacencyOut.clear();
  state.adjacencyIn.clear();
  const traversal = state.currentTraversal;
  if (!traversal) return;

  for (const edge of traversal.edges) {
    const outSet = state.adjacencyOut.get(edge.source) || new Set<string>();
    outSet.add(edge.target);
    state.adjacencyOut.set(edge.source, outSet);

    const inSet = state.adjacencyIn.get(edge.target) || new Set<string>();
    inSet.add(edge.source);
    state.adjacencyIn.set(edge.target, inSet);
  }
}

// Keep arrow marker layer behind nodes by default, and move it above nodes only in focused state.
function syncArrowLayerOrder(state: GraphRuntimeState, showAboveNodes: boolean): void {
  const { panZoomEl, nodesLayerEl, arrowsLayerEl } = state.layout;
  if (showAboveNodes) {
    if (panZoomEl.lastElementChild !== arrowsLayerEl) {
      panZoomEl.appendChild(arrowsLayerEl);
    }
    return;
  }
  if (arrowsLayerEl.nextElementSibling !== nodesLayerEl) {
    panZoomEl.insertBefore(arrowsLayerEl, nodesLayerEl);
  }
}

// Apply relation-focused classes from pinned/hovered node to nodes and edges.
function applyHoverState(state: GraphRuntimeState): void {
  const focusedFileId = state.pinnedHoverFileId ?? state.hoveredFileId;
  if (!focusedFileId) {
    state.root.classList.remove("has-focus");
    syncArrowLayerOrder(state, false);
    for (const nodeEl of state.nodeElements.values()) {
      nodeEl.classList.remove("is-hover-root", "is-hover-incoming", "is-hover-outgoing", "is-dimmed");
    }
    for (const binding of state.renderedEdges) {
      binding.pathEl.classList.remove("is-hover-incoming", "is-hover-outgoing", "is-dimmed");
      binding.arrowEl.classList.remove("is-hover-incoming", "is-hover-outgoing", "is-dimmed");
      if (binding.labelEl) {
        binding.labelEl.classList.remove("is-dimmed");
      }
    }
    return;
  }
  state.root.classList.add("has-focus");
  syncArrowLayerOrder(state, true);

  const incoming = state.adjacencyIn.get(focusedFileId) || new Set<string>();
  const outgoing = state.adjacencyOut.get(focusedFileId) || new Set<string>();

  for (const [fileId, nodeEl] of state.nodeElements.entries()) {
    const isRoot = fileId === focusedFileId;
    const isIncoming = incoming.has(fileId);
    const isOutgoing = outgoing.has(fileId);
    const isRelated = isRoot || isIncoming || isOutgoing;

    nodeEl.classList.toggle("is-hover-root", isRoot);
    nodeEl.classList.toggle("is-hover-incoming", isIncoming);
    nodeEl.classList.toggle("is-hover-outgoing", isOutgoing);
    nodeEl.classList.toggle("is-dimmed", !isRelated);
  }

  for (const binding of state.renderedEdges) {
    const isIncoming = binding.edge.target === focusedFileId;
    const isOutgoing = binding.edge.source === focusedFileId;
    const isActive = isIncoming || isOutgoing;

    binding.pathEl.classList.toggle("is-hover-incoming", isIncoming);
    binding.pathEl.classList.toggle("is-hover-outgoing", isOutgoing);
    binding.pathEl.classList.toggle("is-dimmed", !isActive);
    binding.arrowEl.classList.toggle("is-hover-incoming", isIncoming);
    binding.arrowEl.classList.toggle("is-hover-outgoing", isOutgoing);
    binding.arrowEl.classList.toggle("is-dimmed", !isActive);
    if (binding.labelEl) {
      binding.labelEl.classList.toggle("is-dimmed", !isActive);
    }
  }
}

function setHoveredNode(state: GraphRuntimeState, fileId: string | null): void {
  if (state.hoveredFileId === fileId) return;
  state.hoveredFileId = fileId;
  applyHoverState(state);
}

function refreshGraphGeometry(state: GraphRuntimeState): void {
  if (!state.currentLayout) return;

  for (const [fileId, nodeEl] of state.nodeElements.entries()) {
    const pos = getRenderedPosition(state, fileId);
    if (!pos) continue;
    applyNodeTransform(nodeEl, pos);
  }

  for (const binding of state.renderedEdges) {
    const sourcePos = getRenderedPosition(state, binding.edge.source);
    const targetPos = getRenderedPosition(state, binding.edge.target);
    if (!sourcePos || !targetPos) {
      binding.pathEl.setAttribute("d", "");
      binding.arrowEl.setAttribute("d", "");
      if (binding.labelEl) {
        binding.labelEl.setAttribute("x", "-9999");
        binding.labelEl.setAttribute("y", "-9999");
      }
      continue;
    }

    // Reverse path endpoints so arrow direction and attachment endpoint both flip.
    const geometry = edgePath(targetPos, sourcePos, binding.edge.isCycle);
    binding.pathEl.setAttribute("d", geometry.path);
    binding.arrowEl.setAttribute("d", geometry.path);
    if (binding.labelEl) {
      binding.labelEl.setAttribute("x", geometry.labelX.toFixed(2));
      binding.labelEl.setAttribute("y", geometry.labelY.toFixed(2));
    }
  }

  syncStatusText(state);
}

function buildDragInfluenceFor(state: GraphRuntimeState, fileId: string): Map<string, number> {
  const traversal = state.currentTraversal;
  if (!traversal) {
    return new Map<string, number>([[fileId, 1]]);
  }

  const adjacency = buildUndirectedAdjacency(traversal.edges);
  const influence = buildDragInfluenceMap(adjacency, fileId, 3);
  if (!influence.has(fileId)) {
    influence.set(fileId, 1);
  }
  return influence;
}

function buildDragBaseOffsets(
  state: GraphRuntimeState,
  influenceByFileId: Map<string, number>,
): Map<string, NodeOffset> {
  const baseOffsets = copyNodeOffsets(state.nodeOffsets);
  for (const fileId of influenceByFileId.keys()) {
    const rendered = getRenderedPosition(state, fileId);
    const layoutPos = state.currentLayout?.positions.get(fileId);
    if (!rendered || !layoutPos) continue;
    baseOffsets.set(fileId, {
      x: rendered.x - layoutPos.x,
      y: rendered.y - layoutPos.y,
    });
  }
  return baseOffsets;
}

function startNodeDrag(
  state: GraphRuntimeState,
  event: PointerEvent,
  nodeEl: SVGGElement,
  fileId: string,
): boolean {
  if (event.button !== 0) return false;

  const target = event.target as Element | null;
  if (isNodeActionTarget(target)) {
    return false;
  }

  if (state.nodeDragState || state.panState) {
    return false;
  }

  closeSearchOverlay(state);
  clearPinnedHover(state);
  const influenceByFileId = buildDragInfluenceFor(state, fileId);
  const startWorld = toWorldPointFromClient(state, event.clientX, event.clientY);
  state.nodeDragState = {
    pointerId: event.pointerId,
    fileId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    startWorldX: startWorld.x,
    startWorldY: startWorld.y,
    baseOffsets: buildDragBaseOffsets(state, influenceByFileId),
    influenceByFileId,
    nodeEl,
    moved: false,
  };

  setHoveredNode(state, fileId);
  nodeEl.classList.add("is-dragging");
  state.layout.canvasWrapEl.setPointerCapture(event.pointerId);
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  event.stopPropagation();
  return true;
}

// Threshold-gated drag with stable client->world conversion and neighbor influence smoothing.
function updateNodeDrag(state: GraphRuntimeState, event: PointerEvent): boolean {
  const drag = state.nodeDragState;
  if (!drag || event.pointerId !== drag.pointerId) {
    return false;
  }

  let deltaX = event.clientX - drag.startClientX;
  let deltaY = event.clientY - drag.startClientY;
  if (!drag.moved) {
    if (Math.hypot(deltaX, deltaY) < NODE_DRAG_MOVE_THRESHOLD_PX) {
      event.preventDefault();
      return true;
    }
    drag.moved = true;
    // Rebase drag baseline at threshold crossing to avoid an initial jump.
    drag.startClientX = event.clientX;
    drag.startClientY = event.clientY;
    const rebaseWorld = toWorldPointFromClient(state, event.clientX, event.clientY);
    drag.startWorldX = rebaseWorld.x;
    drag.startWorldY = rebaseWorld.y;
    // Rebase from currently rendered node positions, not stale offset cache.
    // This keeps drag baseline aligned with what users actually see on screen.
    drag.baseOffsets = buildDragBaseOffsets(state, drag.influenceByFileId);
    deltaX = 0;
    deltaY = 0;
  }

  const pointerWorld = toWorldPointFromClient(state, event.clientX, event.clientY);
  const worldDeltaX = pointerWorld.x - drag.startWorldX;
  const worldDeltaY = pointerWorld.y - drag.startWorldY;

  for (const [fileId, weight] of drag.influenceByFileId.entries()) {
    const base = drag.baseOffsets.get(fileId) || ZERO_OFFSET;
    const current = state.nodeOffsets.get(fileId) || base;
    const targetX = base.x + worldDeltaX * weight;
    const targetY = base.y + worldDeltaY * weight;
    const smoothing = fileId === drag.fileId ? 1 : 0.45;
    state.nodeOffsets.set(fileId, {
      x: current.x + (targetX - current.x) * smoothing,
      y: current.y + (targetY - current.y) * smoothing,
    });
  }

  // Keep dragged neighborhood aligned to offset targets while dragging.
  // We intentionally avoid live force-step reheating here to prevent
  // center/radial tension snaps on far-from-center nodes.
  syncSimulatedPositionsToTargets(state, drag.influenceByFileId.keys());
  refreshGraphGeometry(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function stopNodeDrag(state: GraphRuntimeState, event: PointerEvent): boolean {
  const drag = state.nodeDragState;
  if (!drag || event.pointerId !== drag.pointerId) {
    return false;
  }

  if (state.layout.canvasWrapEl.hasPointerCapture(event.pointerId)) {
    state.layout.canvasWrapEl.releasePointerCapture(event.pointerId);
  }

  if (drag.moved) {
    state.lastDraggedNode = {
      fileId: drag.fileId,
      timestamp: performance.now(),
    };
  }
  drag.nodeEl.classList.remove("is-dragging");
  state.nodeDragState = null;
  setInteractionModeClass(state);
  markInteracting(state);
  if (drag.moved) {
    setHoveredNode(state, null);
    reheatSimulation(state, 0.32);
  } else {
    // Treat pointer up below drag threshold as a click-like activation for focus lock.
    pinHoverToNode(state, drag.fileId);
  }
  event.preventDefault();
  return true;
}

function startPan(state: GraphRuntimeState, event: PointerEvent): boolean {
  if (state.nodeDragState || state.panState) {
    return false;
  }

  const isMiddleButton = event.button === 1;
  if (!isMiddleButton && event.button !== 0) {
    return false;
  }

  if (!isMiddleButton) {
    const target = event.target as Element | null;
    if (target?.closest("[data-rg-node]")) {
      return false;
    }
  }

  closeSearchOverlay(state);
  state.panState = {
    pointerId: event.pointerId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    baseX: state.viewport.x,
    baseY: state.viewport.y,
    moved: false,
    moveThresholdPx: isMiddleButton ? MIDDLE_PAN_MOVE_THRESHOLD_PX : 0,
  };

  state.layout.canvasWrapEl.setPointerCapture(event.pointerId);
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function updatePan(state: GraphRuntimeState, event: PointerEvent): boolean {
  const pan = state.panState;
  if (!pan || event.pointerId !== pan.pointerId) {
    return false;
  }

  const deltaX = event.clientX - pan.startClientX;
  const deltaY = event.clientY - pan.startClientY;
  if (!pan.moved && pan.moveThresholdPx > 0) {
    if (Math.hypot(deltaX, deltaY) < pan.moveThresholdPx) {
      event.preventDefault();
      return true;
    }
    pan.moved = true;
    // Rebase baseline at threshold crossing to avoid a visible jump.
    pan.startClientX = event.clientX;
    pan.startClientY = event.clientY;
    pan.baseX = state.viewport.x;
    pan.baseY = state.viewport.y;
    event.preventDefault();
    return true;
  }

  state.viewport.x = pan.baseX + deltaX;
  state.viewport.y = pan.baseY + deltaY;
  applyViewportTransform(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function stopPan(state: GraphRuntimeState, event: PointerEvent): boolean {
  const pan = state.panState;
  if (!pan || event.pointerId !== pan.pointerId) {
    return false;
  }

  if (state.layout.canvasWrapEl.hasPointerCapture(event.pointerId)) {
    state.layout.canvasWrapEl.releasePointerCapture(event.pointerId);
  }
  state.panState = null;
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function cancelActivePointerInteractions(state: GraphRuntimeState): void {
  const canvasWrap = state.layout.canvasWrapEl;

  const drag = state.nodeDragState;
  if (drag) {
    if (canvasWrap.hasPointerCapture(drag.pointerId)) {
      canvasWrap.releasePointerCapture(drag.pointerId);
    }
    drag.nodeEl.classList.remove("is-dragging");
    state.nodeDragState = null;
  }

  const pan = state.panState;
  if (pan) {
    if (canvasWrap.hasPointerCapture(pan.pointerId)) {
      canvasWrap.releasePointerCapture(pan.pointerId);
    }
    state.panState = null;
  }

  setInteractionModeClass(state);
}

function performSecondaryPointerAction(state: GraphRuntimeState): void {
  clearPinnedHover(state);
  setHoveredNode(state, null);
  freezeSimulationMotion(state);
  markInteracting(state);
}

function distanceBetweenTouchPointers(a: TouchPointerState, b: TouchPointerState): number {
  return Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
}

function createTouchPinchState(
  state: GraphRuntimeState,
  pointerAId: number,
  pointerBId: number,
  activeTouches: Map<number, TouchPointerState>,
): TouchPinchState | null {
  const pointerA = activeTouches.get(pointerAId);
  const pointerB = activeTouches.get(pointerBId);
  if (!pointerA || !pointerB) {
    return null;
  }

  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }

  const startDistance = Math.max(
    TOUCH_PINCH_MIN_DISTANCE_PX,
    distanceBetweenTouchPointers(pointerA, pointerB),
  );
  if (!Number.isFinite(startDistance) || startDistance <= 0) {
    return null;
  }

  const centerCanvasX = (pointerA.clientX + pointerB.clientX) * 0.5 - rect.left;
  const centerCanvasY = (pointerA.clientY + pointerB.clientY) * 0.5 - rect.top;
  return {
    pointerAId,
    pointerBId,
    startDistance,
    startScale: state.viewport.scale,
    anchorWorldX: (centerCanvasX - state.viewport.x) / state.viewport.scale,
    anchorWorldY: (centerCanvasY - state.viewport.y) / state.viewport.scale,
  };
}

function applyTouchPinch(
  state: GraphRuntimeState,
  pinch: TouchPinchState,
  activeTouches: Map<number, TouchPointerState>,
): boolean {
  const pointerA = activeTouches.get(pinch.pointerAId);
  const pointerB = activeTouches.get(pinch.pointerBId);
  if (!pointerA || !pointerB) {
    return false;
  }

  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return false;
  }

  const distance = distanceBetweenTouchPointers(pointerA, pointerB);
  if (!Number.isFinite(distance) || distance <= 0) {
    return false;
  }

  const centerCanvasX = (pointerA.clientX + pointerB.clientX) * 0.5 - rect.left;
  const centerCanvasY = (pointerA.clientY + pointerB.clientY) * 0.5 - rect.top;
  const nextScale = clamp(
    pinch.startScale * (distance / pinch.startDistance),
    MIN_VIEW_SCALE,
    MAX_VIEW_SCALE,
  );
  const nextX = centerCanvasX - pinch.anchorWorldX * nextScale;
  const nextY = centerCanvasY - pinch.anchorWorldY * nextScale;

  const changed =
    Math.abs(nextScale - state.viewport.scale) > 0.0001 ||
    Math.abs(nextX - state.viewport.x) > 0.01 ||
    Math.abs(nextY - state.viewport.y) > 0.01;
  if (!changed) {
    return false;
  }

  state.viewport.scale = nextScale;
  state.viewport.x = nextX;
  state.viewport.y = nextY;
  applyViewportTransform(state);
  markInteracting(state);
  return true;
}

function createRootActionButton(state: GraphRuntimeState, fileId: string): SVGGElement {
  const rootButtonEl = createSvgElement("g");
  const isCurrentRoot = fileId === state.selectedRootId;
  rootButtonEl.setAttribute(
    "class",
    `shader-refgraph-node-root-button${isCurrentRoot ? " is-current-root" : ""}`,
  );
  rootButtonEl.setAttribute(
    "transform",
    `translate(${resolveNodeActionSlotX(1)} ${NODE_ACTION_SLOT_Y})`,
  );
  rootButtonEl.setAttribute("role", "button");
  rootButtonEl.setAttribute("tabindex", "0");
  rootButtonEl.setAttribute("focusable", "true");
  rootButtonEl.setAttribute(
    "aria-label",
    isCurrentRoot
      ? graphText(state, "node.root.current", { fileId })
      : graphText(state, "node.root.set", { fileId }),
  );
  if (isCurrentRoot) {
    rootButtonEl.setAttribute("aria-disabled", "true");
  }

  const rootButtonHitEl = createSvgElement("rect");
  rootButtonHitEl.setAttribute("x", "0");
  rootButtonHitEl.setAttribute("y", "0");
  rootButtonHitEl.setAttribute("rx", "5");
  rootButtonHitEl.setAttribute("ry", "5");
  rootButtonHitEl.setAttribute("width", "20");
  rootButtonHitEl.setAttribute("height", "20");
  rootButtonHitEl.setAttribute("class", "shader-refgraph-node-root-button-hit");
  rootButtonEl.appendChild(rootButtonHitEl);

  const rootButtonIconEl = createLucideIcon(
    (isCurrentRoot ? CircleDot : LocateFixed) as IconNode,
    "shader-refgraph-node-root-button-icon",
  );
  rootButtonIconEl.setAttribute("x", String(NODE_ACTION_ICON_OFFSET));
  rootButtonIconEl.setAttribute("y", String(NODE_ACTION_ICON_OFFSET));
  rootButtonIconEl.setAttribute("width", "12");
  rootButtonIconEl.setAttribute("height", "12");
  rootButtonEl.appendChild(rootButtonIconEl);

  const setNodeAsRoot = () => {
    if (isCurrentRoot) return;
    clearPinnedHover(state);
    setHoveredNode(state, null);
    selectRootFromInteraction(state, fileId, { resetViewport: true });
  };

  rootButtonEl.addEventListener("pointerdown", (event: PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
  });
  rootButtonEl.addEventListener("click", (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setNodeAsRoot();
  });
  rootButtonEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    setNodeAsRoot();
  });

  return rootButtonEl;
}

function isIdeGraphHost(state: GraphRuntimeState): boolean {
  return state.root.classList.contains("shader-viewer-v2-graph-root")
    || !!state.root.closest(".shader-code-viewer-root--v2");
}

function buildGraphNodeLinkHref(state: GraphRuntimeState, file: GraphFileMeta): string {
  if (isIdeGraphHost(state)) {
    const url = new URL(withLocalePrefix("/ide/"), window.location.origin);
    url.searchParams.set("file", file.fileId);
    return `${url.pathname}${url.search}`;
  }
  return withLocalePrefix(file.routePath);
}

function appendRouteLink(state: GraphRuntimeState, nodeEl: SVGGElement, file: GraphFileMeta): void {
  if (!file.routePath && !isIdeGraphHost(state)) return;

  const linkEl = createSvgElement("a");
  linkEl.setAttribute("class", "shader-refgraph-node-link");
  linkEl.setAttribute("href", buildGraphNodeLinkHref(state, file));
  linkEl.setAttribute("aria-label", graphText(state, "node.openViewer", { fileId: file.fileId }));

  const hitEl = createSvgElement("rect");
  hitEl.setAttribute("x", String(resolveNodeActionSlotX(0)));
  hitEl.setAttribute("y", String(NODE_ACTION_SLOT_Y));
  hitEl.setAttribute("rx", "5");
  hitEl.setAttribute("ry", "5");
  hitEl.setAttribute("width", "20");
  hitEl.setAttribute("height", "20");
  hitEl.setAttribute("class", "shader-refgraph-node-link-hit");
  linkEl.appendChild(hitEl);

  const iconEl = createLucideIcon(ArrowUpRight as IconNode, "shader-refgraph-node-link-icon");
  iconEl.setAttribute("x", String(resolveNodeActionSlotX(0) + NODE_ACTION_ICON_OFFSET));
  iconEl.setAttribute("y", String(NODE_ACTION_SLOT_Y + NODE_ACTION_ICON_OFFSET));
  iconEl.setAttribute("width", "12");
  iconEl.setAttribute("height", "12");

  linkEl.appendChild(iconEl);
  linkEl.addEventListener("pointerdown", (event: PointerEvent) => {
    event.stopPropagation();
  });
  linkEl.addEventListener("click", (event: MouseEvent) => {
    event.stopPropagation();
  });
  nodeEl.appendChild(linkEl);
}

function createNodeRemoveButton(state: GraphRuntimeState, fileId: string): SVGGElement {
  const removeButtonEl = createSvgElement("g");
  const isCurrentRoot = fileId === state.selectedRootId;
  removeButtonEl.setAttribute(
    "class",
    `shader-refgraph-node-remove-button${isCurrentRoot ? " is-disabled" : ""}`,
  );
  removeButtonEl.setAttribute("transform", `translate(${resolveNodeActionSlotX(2)} ${NODE_ACTION_SLOT_Y})`);
  removeButtonEl.setAttribute("role", "button");
  removeButtonEl.setAttribute("tabindex", "0");
  removeButtonEl.setAttribute("focusable", "true");
  removeButtonEl.setAttribute(
    "aria-label",
    isCurrentRoot
      ? graphText(state, "node.remove.current", { fileId })
      : graphText(state, "node.remove.action", { fileId }),
  );
  if (isCurrentRoot) {
    removeButtonEl.setAttribute("aria-disabled", "true");
  }

  const removeHitEl = createSvgElement("rect");
  removeHitEl.setAttribute("x", "0");
  removeHitEl.setAttribute("y", "0");
  removeHitEl.setAttribute("rx", "5");
  removeHitEl.setAttribute("ry", "5");
  removeHitEl.setAttribute("width", "20");
  removeHitEl.setAttribute("height", "20");
  removeHitEl.setAttribute("class", "shader-refgraph-node-remove-button-hit");
  removeButtonEl.appendChild(removeHitEl);

  const removeIconEl = createLucideIcon(Trash2 as IconNode, "shader-refgraph-node-remove-button-icon");
  removeIconEl.setAttribute("x", String(NODE_ACTION_ICON_OFFSET));
  removeIconEl.setAttribute("y", String(NODE_ACTION_ICON_OFFSET));
  removeIconEl.setAttribute("width", "12");
  removeIconEl.setAttribute("height", "12");
  removeButtonEl.appendChild(removeIconEl);

  const removeNode = () => {
    if (isCurrentRoot) return;
    removeTransientNode(state, fileId);
  };

  removeButtonEl.addEventListener("pointerdown", (event: PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
  });
  removeButtonEl.addEventListener("click", (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    removeNode();
  });
  removeButtonEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    removeNode();
  });

  return removeButtonEl;
}

// Full graph render pipeline for root/direction/depth changes.
function renderGraph(state: GraphRuntimeState, options: { resetViewport: boolean }): void {
  stopSimulationLoop(state);
  const rootType: GraphFileType = state.model.filesById.get(state.selectedRootId)?.type || "hlsl";
  const representativeV2Enabled = state.representativeMode !== "legacy";
  const rootReachableFileIds = buildRootReachableFileSet(state);
  // Keep traversal confined to the alive connected component from the current root.
  const baseTraverseOptions = {
    maxDepth: state.maxDepth,
    traversalMode: state.traversalMode,
    enableRepresentativeV2: representativeV2Enabled,
    previousPrimaryByChild: state.previousPrimaryByChild,
    excludedFileIds: state.transientRemovedNodeIds,
    allowedFileIds: rootReachableFileIds,
    representativeHints: {
      rootType,
    },
  };

  const provisionalTraversal = traverseGraph(
    state.model,
    state.selectedRootId,
    state.direction,
    baseTraverseOptions,
  );
  let nextTraversal = provisionalTraversal;
  if (state.layoutVersion === "v2" && representativeV2Enabled) {
    // V2 hint: pass A traversal seeds sector context, pass B applies pass/sector-aware representative scoring.
    const provisionalSectorContext = resolveSectorContext(state, provisionalTraversal);
    nextTraversal = traverseGraph(state.model, state.selectedRootId, state.direction, {
      ...baseTraverseOptions,
      representativeHints: {
        rootType,
        sectorByFileId: provisionalSectorContext.sectorByFileId,
        sharedSectorId: provisionalSectorContext.sharedSectorId,
      },
    });
  }

  const transitionFromByFileId =
    state.layoutVersion === "v2"
      ? captureRenderedPositionsForTraversal(state, nextTraversal)
      : new Map<string, { x: number; y: number }>();

  state.currentTraversal = nextTraversal;
  state.previousPrimaryByChild = buildPrimaryParentByChild(nextTraversal);
  // V2 hint: sector context is resolved once per traversal and reused by layout+force.
  state.currentSectorContext =
    state.layoutVersion === "v2" ? resolveSectorContext(state, nextTraversal) : null;
  state.currentLayout = buildRadialLayout(
    nextTraversal.nodes,
    nextTraversal.edges,
    resolveRadialLayoutOptions(state),
  );
  state.rootScores = computeRootRelevanceScores(nextTraversal, state.selectedRootId, 2);
  state.layoutTransition =
    state.layoutVersion === "v2" && transitionFromByFileId.size > 0
      ? {
          startedAt: performance.now(),
          durationMs: LAYOUT_TRANSITION_DURATION_MS,
          fromByFileId: transitionFromByFileId,
        }
      : null;

  if (options.resetViewport) {
    state.nodeOffsets.clear();
    // Always clear pinned focus on refresh-style rerender.
    state.pinnedHoverFileId = null;
  }
  pruneNodeOffsets(state);
  rebuildDirectionAdjacency(state);
  if (!options.resetViewport && state.pinnedHoverFileId) {
    const hasPinned = state.currentTraversal.nodes.some((node) => node.fileId === state.pinnedHoverFileId);
    if (!hasPinned) {
      state.pinnedHoverFileId = null;
    }
  }
  state.hoveredFileId = null;

  state.renderedEdges = [];
  state.nodeElements.clear();
  state.layout.edgesLayerEl.replaceChildren();
  state.layout.nodesLayerEl.replaceChildren();
  state.layout.arrowsLayerEl.replaceChildren();

  for (const edge of state.currentTraversal.edges) {
    const pathEl = createSvgElement("path");
    const edgeClassName = edge.isAuxiliaryPrimary
      ? "shader-refgraph-edge is-aux-primary"
      : edge.isCycle
        ? "shader-refgraph-edge is-cycle"
        : "shader-refgraph-edge";
    const arrowClassName = edge.isAuxiliaryPrimary
      ? "shader-refgraph-edge-arrow is-aux-primary"
      : edge.isCycle
        ? "shader-refgraph-edge-arrow is-cycle"
        : "shader-refgraph-edge-arrow";
    pathEl.setAttribute("class", edgeClassName);
    state.layout.edgesLayerEl.appendChild(pathEl);

    const arrowEl = createSvgElement("path");
    // V2 hint: keep line stroke below nodes, but render marker arrows on top during focus.
    arrowEl.setAttribute("class", arrowClassName);
    arrowEl.setAttribute("marker-end", `url(#${state.layout.markerId})`);
    state.layout.arrowsLayerEl.appendChild(arrowEl);

    let labelEl: SVGTextElement | null = null;
    if (edge.count > 1) {
      labelEl = createSvgElement("text");
      labelEl.setAttribute("class", "shader-refgraph-edge-label");
      labelEl.setAttribute("text-anchor", "middle");
      labelEl.textContent = `x${edge.count}`;
      state.layout.edgesLayerEl.appendChild(labelEl);
    }

    state.renderedEdges.push({
      edge,
      pathEl,
      arrowEl,
      labelEl,
    });
  }
  applyCycleReferenceVisibility(state);

  for (const traversedNode of state.currentTraversal.nodes) {
    const meta = state.model.filesById.get(traversedNode.fileId);
    if (!meta) continue;
    const relevanceScore = state.rootScores.get(meta.fileId)?.combined ?? 0;

    const nodeEl = createSvgElement("g");
    const classNames = ["shader-refgraph-node", `is-${meta.type}`];
    if (meta.fileId === state.selectedRootId) {
      classNames.push("is-root");
    }
    nodeEl.setAttribute("class", classNames.join(" "));
    nodeEl.setAttribute("data-rg-node", "true");
    nodeEl.setAttribute("data-file-id", meta.fileId);
    nodeEl.setAttribute("tabindex", "0");
    nodeEl.setAttribute("role", "button");
    nodeEl.style.setProperty("--rg-score", relevanceScore.toFixed(3));
    nodeEl.setAttribute("aria-label", `${meta.fileId} (focus node, relevance ${Math.round(relevanceScore * 100)})`);

    const titleEl = createSvgElement("title");
    titleEl.textContent = meta.fileId;
    nodeEl.appendChild(titleEl);

    const cardEl = createSvgElement("rect");
    cardEl.setAttribute("x", "0");
    cardEl.setAttribute("y", "0");
    cardEl.setAttribute("rx", "12");
    cardEl.setAttribute("ry", "12");
    cardEl.setAttribute("width", String(NODE_WIDTH));
    cardEl.setAttribute("height", String(NODE_HEIGHT));
    nodeEl.appendChild(cardEl);

    const typeEl = createSvgElement("text");
    typeEl.setAttribute("x", "12");
    typeEl.setAttribute("y", "18");
    typeEl.setAttribute("class", "shader-refgraph-node-kind");
    typeEl.textContent = meta.type.toUpperCase();
    nodeEl.appendChild(typeEl);

    const nameEl = createSvgElement("text");
    nameEl.setAttribute("x", "12");
    nameEl.setAttribute("y", "38");
    nameEl.setAttribute("class", "shader-refgraph-node-name");
    nameEl.textContent = truncateMiddle(meta.basename, 35);
    nodeEl.appendChild(nameEl);

    const dirEl = createSvgElement("text");
    dirEl.setAttribute("x", "12");
    dirEl.setAttribute("y", "57");
    dirEl.setAttribute("class", "shader-refgraph-node-dir");
    dirEl.textContent = truncateMiddle(meta.directory || "(root)", 40);
    nodeEl.appendChild(dirEl);

    const scoreEl = createSvgElement("text");
    scoreEl.setAttribute("x", String(NODE_WIDTH - 10));
    scoreEl.setAttribute("y", "57");
    scoreEl.setAttribute("text-anchor", "end");
    scoreEl.setAttribute("class", "shader-refgraph-node-score");
    scoreEl.textContent = String(Math.round(relevanceScore * 100));
    nodeEl.appendChild(scoreEl);

    nodeEl.appendChild(createRootActionButton(state, meta.fileId));
    appendRouteLink(state, nodeEl, meta);
    nodeEl.appendChild(createNodeRemoveButton(state, meta.fileId));

    nodeEl.addEventListener("pointerdown", (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (isNodeActionTarget(target)) {
        return;
      }
      startNodeDrag(state, event, nodeEl, meta.fileId);
    });

    nodeEl.addEventListener("pointerenter", () => {
      setHoveredNode(state, meta.fileId);
    });
    nodeEl.addEventListener("pointerleave", () => {
      setHoveredNode(state, null);
    });
    nodeEl.addEventListener("focus", () => {
      setHoveredNode(state, meta.fileId);
    });
    nodeEl.addEventListener("blur", () => {
      setHoveredNode(state, null);
    });

    nodeEl.addEventListener("click", (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (isNodeActionTarget(target)) {
        return;
      }

      if (performance.now() - state.lastTouchSecondaryActionAt < TOUCH_CONTEXT_CLICK_SUPPRESS_MS) {
        event.preventDefault();
        return;
      }

      const lastDraggedNode = state.lastDraggedNode;
      if (
        lastDraggedNode &&
        lastDraggedNode.fileId === meta.fileId &&
        performance.now() - lastDraggedNode.timestamp < NODE_DRAG_CLICK_SUPPRESS_MS
      ) {
        return;
      }

      freezeSimulationMotion(state);
      pinHoverToNode(state, meta.fileId);
      markInteracting(state);
    });

    nodeEl.addEventListener("keydown", (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      freezeSimulationMotion(state);
      pinHoverToNode(state, meta.fileId);
      markInteracting(state);
    });

    state.nodeElements.set(meta.fileId, nodeEl);
    state.layout.nodesLayerEl.appendChild(nodeEl);
  }

  // Keep selected root node visually on top of other nodes.
  promoteNodeToFront(state, state.selectedRootId);
  // Click-pinned node should remain the front-most layer.
  promoteNodeToFront(state, state.pinnedHoverFileId);

  const simCtx = buildForceStepContext(state);
  const previousSimulation = options.resetViewport ? null : state.simulation;
  state.simulation = simCtx ? createForceSimulation(simCtx, previousSimulation) : null;
  setForceHeat(state.simulation, 0.56);

  refreshGraphGeometry(state);
  applyHoverState(state);

  if (options.resetViewport) {
    fitViewportToBounds(state);
  } else {
    applyViewportTransform(state);
  }

  syncStatusText(state);
  ensureSimulationLoop(state);
}

function selectRootFile(
  state: GraphRuntimeState,
  fileId: string,
  options: SelectRootOptions,
): void {
  if (!state.model.filesById.has(fileId)) return;
  if (state.transientRemovedNodeIds.has(fileId)) return;
  if ((options.historyMode ?? "none") === "push") {
    pushRootHistory(state, fileId);
  }
  if (state.selectedRootId === fileId) {
    if (options.syncUrl) {
      syncRootToUrl(fileId);
    }
    syncRootHistoryUi(state);
    renderSearchResults(state);
    return;
  }
  state.selectedRootId = fileId;
  state.previousPrimaryByChild.clear();
  state.lastDraggedNode = null;
  if (options.interactionBoost) {
    state.lastInteractionAt = performance.now();
    state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  }
  if (options.syncUrl) {
    syncRootToUrl(fileId);
  }
  renderGraph(state, { resetViewport: options.resetViewport });
  syncRootHistoryUi(state);
  renderSearchResults(state);
}

// Interaction-facing root selection entry point (search results, node actions, etc.).
function selectRootFromInteraction(
  state: GraphRuntimeState,
  fileId: string,
  options: SelectRootFromInteractionOptions = {},
): void {
  if (options.freezeMotion) {
    freezeSimulationMotion(state);
  }
  selectRootFile(state, fileId, {
    resetViewport: options.resetViewport ?? false,
    syncUrl: options.syncUrl ?? true,
    interactionBoost: true,
    historyMode: "push",
  });
}

// Shared history navigation handler for back/forward root transitions.
function selectRootFromHistory(
  state: GraphRuntimeState,
  popHistoryTarget: (state: GraphRuntimeState) => string | null,
): void {
  const historyRootFileId = popHistoryTarget(state);
  if (!historyRootFileId) {
    syncRootHistoryUi(state);
    return;
  }
  clearPinnedHover(state);
  setHoveredNode(state, null);
  selectRootFile(state, historyRootFileId, {
    resetViewport: true,
    syncUrl: true,
    interactionBoost: true,
    historyMode: "none",
  });
}

function selectPreviousRootFromHistory(state: GraphRuntimeState): void {
  selectRootFromHistory(state, popBackRootHistory);
}

function selectNextRootFromHistory(state: GraphRuntimeState): void {
  selectRootFromHistory(state, popForwardRootHistory);
}

// Register pan/zoom and pointer arbitration for canvas interactions.
function registerPanZoomHandlers(state: GraphRuntimeState): void {
  const canvasWrap = state.layout.canvasWrapEl;
  const activeTouches = new Map<number, TouchPointerState>();
  let pinchState: TouchPinchState | null = null;
  let longPressTimerId: number | null = null;
  let longPressPointerId: number | null = null;

  const clearLongPressTimer = () => {
    if (longPressTimerId !== null) {
      window.clearTimeout(longPressTimerId);
      longPressTimerId = null;
    }
    longPressPointerId = null;
  };

  const clearTouchPointer = (pointerId: number) => {
    activeTouches.delete(pointerId);
    if (longPressPointerId === pointerId) {
      clearLongPressTimer();
    }
  };

  const scheduleLongPress = (pointerId: number) => {
    clearLongPressTimer();
    const tracked = activeTouches.get(pointerId);
    if (!tracked || activeTouches.size !== 1) {
      return;
    }
    longPressPointerId = pointerId;
    longPressTimerId = window.setTimeout(() => {
      const activePointer = longPressPointerId !== null ? activeTouches.get(longPressPointerId) : null;
      if (!activePointer || activeTouches.size !== 1) {
        clearLongPressTimer();
        return;
      }
      const movedDistance = Math.hypot(
        activePointer.clientX - activePointer.startClientX,
        activePointer.clientY - activePointer.startClientY,
      );
      if (movedDistance >= TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX) {
        clearLongPressTimer();
        return;
      }

      cancelActivePointerInteractions(state);
      performSecondaryPointerAction(state);
      state.lastTouchSecondaryActionAt = performance.now();
      clearLongPressTimer();
    }, TOUCH_LONG_PRESS_MS);
  };

  // Long-press dispatch can emit a follow-up click on release; swallow that click window.
  canvasWrap.addEventListener(
    "click",
    (event: MouseEvent) => {
      if (performance.now() - state.lastTouchSecondaryActionAt >= TOUCH_CONTEXT_CLICK_SUPPRESS_MS) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true },
  );

  // Capture touch input before node-level handlers so long-press can mimic right-click without
  // disrupting existing mouse/pen interaction paths.
  canvasWrap.addEventListener(
    "pointerdown",
    (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;

      activeTouches.set(event.pointerId, {
        startClientX: event.clientX,
        startClientY: event.clientY,
        clientX: event.clientX,
        clientY: event.clientY,
      });

      if (activeTouches.size >= 2) {
        clearLongPressTimer();
        cancelActivePointerInteractions(state);
        const touchIds = Array.from(activeTouches.keys());
        pinchState = createTouchPinchState(state, touchIds[0], touchIds[1], activeTouches);
        if (pinchState && applyTouchPinch(state, pinchState, activeTouches)) {
          boostInteractiveFrameRate(state);
        } else {
          markInteracting(state);
        }
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      pinchState = null;
      scheduleLongPress(event.pointerId);
    },
    { capture: true },
  );

  canvasWrap.addEventListener(
    "pointermove",
    (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;

      const tracked = activeTouches.get(event.pointerId);
      if (!tracked) return;
      tracked.clientX = event.clientX;
      tracked.clientY = event.clientY;

      if (longPressPointerId === event.pointerId) {
        const movedDistance = Math.hypot(
          tracked.clientX - tracked.startClientX,
          tracked.clientY - tracked.startClientY,
        );
        if (movedDistance >= TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX) {
          clearLongPressTimer();
        }
      }

      if (activeTouches.size < 2) {
        return;
      }

      clearLongPressTimer();
      if (
        !pinchState ||
        !activeTouches.has(pinchState.pointerAId) ||
        !activeTouches.has(pinchState.pointerBId)
      ) {
        const touchIds = Array.from(activeTouches.keys());
        pinchState = createTouchPinchState(state, touchIds[0], touchIds[1], activeTouches);
      }

      if (pinchState && applyTouchPinch(state, pinchState, activeTouches)) {
        boostInteractiveFrameRate(state);
      } else {
        markInteracting(state);
      }
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true },
  );

  const stopTouchCaptureInteraction = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    clearTouchPointer(event.pointerId);
    if (activeTouches.size < 2) {
      pinchState = null;
    }
    if (activeTouches.size === 0) {
      clearLongPressTimer();
    }
  };

  canvasWrap.addEventListener("pointerup", stopTouchCaptureInteraction, { capture: true });
  canvasWrap.addEventListener("pointercancel", stopTouchCaptureInteraction, { capture: true });

  canvasWrap.addEventListener("mousedown", (event: MouseEvent) => {
    if (event.button === 1) {
      event.preventDefault();
    }
  });

  canvasWrap.addEventListener("auxclick", (event: MouseEvent) => {
    if (event.button === 1) {
      event.preventDefault();
    }
  });

  // Disable native browser context menu inside the graph surface.
  canvasWrap.addEventListener("contextmenu", (event: MouseEvent) => {
    event.preventDefault();
  });

  canvasWrap.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.defaultPrevented) return;

    if (event.button === 2) {
      performSecondaryPointerAction(state);
      event.preventDefault();
      return;
    }

    const target = event.target as Element | null;
    if (!target?.closest("[data-rg-node]") && shouldClearPinnedHoverFromPointer(event)) {
      clearPinnedHover(state);
      setHoveredNode(state, null);
    }
    startPan(state, event);
  });

  canvasWrap.addEventListener("pointermove", (event: PointerEvent) => {
    if (event.defaultPrevented) return;
    if (updateNodeDrag(state, event)) return;
    updatePan(state, event);
  });

  const stopPointerInteraction = (event: PointerEvent) => {
    if (event.defaultPrevented) return;
    stopNodeDrag(state, event);
    stopPan(state, event);
  };

  canvasWrap.addEventListener("pointerup", stopPointerInteraction);
  canvasWrap.addEventListener("pointercancel", stopPointerInteraction);
  canvasWrap.addEventListener("pointerleave", () => {
    setHoveredNode(state, null);
  });

  canvasWrap.addEventListener(
    "wheel",
    (event: WheelEvent) => {
      event.preventDefault();
      const rect = canvasWrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const cursorX = event.clientX - rect.left;
      const cursorY = event.clientY - rect.top;
      const zoomFactor = event.deltaY < 0 ? 1.1 : 1 / 1.1;
      const nextScale = clamp(state.viewport.scale * zoomFactor, MIN_VIEW_SCALE, MAX_VIEW_SCALE);
      if (nextScale === state.viewport.scale) return;

      const worldX = (cursorX - state.viewport.x) / state.viewport.scale;
      const worldY = (cursorY - state.viewport.y) / state.viewport.scale;
      state.viewport.scale = nextScale;
      state.viewport.x = cursorX - worldX * nextScale;
      state.viewport.y = cursorY - worldY * nextScale;
      applyViewportTransform(state);
      markInteracting(state);
    },
    { passive: false },
  );

  canvasWrap.addEventListener("dblclick", (event: MouseEvent) => {
    const target = event.target as Element | null;
    if (target?.closest("[data-rg-node]")) return;
    freezeSimulationMotion(state);
    fitViewportToBounds(state);
  });
}

// Mount static graph-view DOM and cache typed element handles.
function mountLayout(root: HTMLElement, locale: ReferenceGraphLocale): MountedRefGraphLayout {
  const t = (key: ReferenceGraphTextKey, params?: RefGraphTextParams) =>
    formatReferenceGraphText(locale, key, params);
  const markerId = `shader-refgraph-arrow-${Math.random().toString(36).slice(2, 10)}`;
  const worldGridMinorId = `shader-refgraph-world-grid-minor-${markerId}`;
  const worldGridMajorId = `shader-refgraph-world-grid-major-${markerId}`;
  const searchInputId = `shader-refgraph-search-${markerId}`;
  const depthRangeId = `shader-refgraph-depth-${markerId}`;
  const frameRateRangeId = `shader-refgraph-framerate-${markerId}`;
  const centerRangeId = `shader-refgraph-center-${markerId}`;
  const repulsionRangeId = `shader-refgraph-repulsion-${markerId}`;
  const linkRangeId = `shader-refgraph-link-${markerId}`;
  const radialRangeId = `shader-refgraph-radial-${markerId}`;
  const linkDistanceRangeId = `shader-refgraph-linkdistance-${markerId}`;
  const defaultCenterPct = Math.round(DEFAULT_FORCE_TUNING.center * 100);
  const defaultRepulsionPct = Math.round(DEFAULT_FORCE_TUNING.repulsion * 100);
  const defaultLinkPct = Math.round(DEFAULT_FORCE_TUNING.link * 100);
  const defaultRadialPct = Math.round(DEFAULT_FORCE_TUNING.radial * 100);
  const defaultLinkDistancePct = Math.round(DEFAULT_FORCE_TUNING.linkDistance * 100);
  root.innerHTML = `
    <div class="shader-refgraph-shell">
      <div class="shader-refgraph-search-controls" data-rg-search-controls data-search-state="closed">
        <div class="shader-refgraph-search-actions">
          <button
            type="button"
            class="shader-refgraph-action-button shader-refgraph-search-toggle"
            data-rg-toggle-search
            aria-label="${t("search.toggle.open")}"
            aria-expanded="false"
            title="${t("search.toggle.open")}"
          >
            <span class="shader-refgraph-action-icon" data-rg-search-icon></span>
            <span class="shader-refgraph-search-toggle-label">${t("search.title")}</span>
          </button>
        </div>
        <section class="shader-refgraph-controls">
          <div class="shader-refgraph-search-row">
            <div class="shader-refgraph-search-body">
              <div class="shader-refgraph-search-head">
                <label class="shader-refgraph-input-label" for="${searchInputId}">${t("search.title")}</label>
              </div>
              <input
                id="${searchInputId}"
                class="shader-refgraph-input"
                type="search"
                autocomplete="off"
                spellcheck="false"
                placeholder="${t("search.placeholder")}"
              />
            </div>
          </div>
          <div class="shader-refgraph-search-panel">
            <div class="shader-refgraph-tab-row">
              <div class="shader-refgraph-tabs" role="tablist" aria-label="${t("search.filter.aria")}">
                <button type="button" class="shader-refgraph-tab is-active" data-rg-file-type="all" aria-selected="true">${t("search.filter.all")}</button>
                <button type="button" class="shader-refgraph-tab" data-rg-file-type="shader" aria-selected="false">${t("search.filter.shader")}</button>
                <button type="button" class="shader-refgraph-tab" data-rg-file-type="hlsl" aria-selected="false">${t("search.filter.hlsl")}</button>
                <button type="button" class="shader-refgraph-tab" data-rg-file-type="compute" aria-selected="false">${t("search.filter.compute")}</button>
              </div>
            </div>
            <p class="shader-refgraph-search-meta" data-rg-search-meta></p>
            <div class="shader-refgraph-search-results" data-rg-results></div>
          </div>
        </section>
      </div>

      <div class="shader-refgraph-corner-controls" data-rg-corner-controls data-settings-state="closed">
        <div class="shader-refgraph-corner-actions">
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-history-button"
            data-rg-history-back
            aria-label="${t("history.back.aria")}"
            title="${t("history.back.title")}"
            disabled
          >
            <span class="shader-refgraph-icon-slot" data-rg-history-back-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-history-button"
            data-rg-history-forward
            aria-label="${t("history.forward.aria")}"
            title="${t("history.forward.title")}"
            disabled
          >
            <span class="shader-refgraph-icon-slot" data-rg-history-forward-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-reset-controls"
            data-rg-reset-controls
            aria-label="${t("controls.reset.aria")}"
            title="${t("controls.reset.title")}"
          >
            <span class="shader-refgraph-icon-slot" data-rg-reset-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-action-button shader-refgraph-settings-toggle"
            data-rg-toggle-settings
            aria-expanded="false"
          >
            <span class="shader-refgraph-action-icon" data-rg-settings-icon></span>
            <span data-rg-settings-label>${t("controls.settings.off")}</span>
          </button>
        </div>
        <section class="shader-refgraph-settings-panel" data-rg-settings-panel>
          <div class="shader-refgraph-tab-row">
            <div class="shader-refgraph-tabs" role="tablist" aria-label="${t("controls.direction.aria")}">
              <button type="button" class="shader-refgraph-tab is-active" data-rg-direction="downstream" aria-selected="true">${t("controls.direction.downstream")}</button>
              <button type="button" class="shader-refgraph-tab" data-rg-direction="upstream" aria-selected="false">${t("controls.direction.upstream")}</button>
            </div>
            <button
              type="button"
              class="shader-refgraph-tab shader-refgraph-cycle-toggle is-active"
              data-rg-toggle-cycle-references
              aria-pressed="true"
            >
              ${t("controls.reference.on")}
            </button>
          </div>
          <div class="shader-refgraph-force-grid">
            <label class="shader-refgraph-range-label" for="${depthRangeId}">
              ${t("controls.depth")} <span data-rg-depth-value>${DEFAULT_MAX_DEPTH}</span>
            </label>
            <input
              id="${depthRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="${MIN_MAX_DEPTH}"
              max="${MAX_MAX_DEPTH}"
              step="1"
              value="${DEFAULT_MAX_DEPTH}"
              data-rg-depth-range
            />

            <label class="shader-refgraph-range-label" for="${centerRangeId}">
              ${t("controls.center")} <span data-rg-center-value>${defaultCenterPct}%</span>
            </label>
            <input
              id="${centerRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultCenterPct}"
              data-rg-center-range
            />

            <label class="shader-refgraph-range-label" for="${repulsionRangeId}">
              ${t("controls.repel")} <span data-rg-repulsion-value>${defaultRepulsionPct}%</span>
            </label>
            <input
              id="${repulsionRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultRepulsionPct}"
              data-rg-repulsion-range
            />

            <label class="shader-refgraph-range-label" for="${linkRangeId}">
              ${t("controls.link")} <span data-rg-link-value>${defaultLinkPct}%</span>
            </label>
            <input
              id="${linkRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultLinkPct}"
              data-rg-link-range
            />

            <label class="shader-refgraph-range-label" for="${radialRangeId}">
              ${t("controls.radial")} <span data-rg-radial-value>${defaultRadialPct}%</span>
            </label>
            <input
              id="${radialRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultRadialPct}"
              data-rg-radial-range
            />

            <label class="shader-refgraph-range-label" for="${linkDistanceRangeId}">
              ${t("controls.linkDistance")} <span data-rg-linkdistance-value>${DEFAULT_FORCE_TUNING.linkDistance.toFixed(2)}x</span>
            </label>
            <input
              id="${linkDistanceRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="60"
              max="180"
              step="1"
              value="${defaultLinkDistancePct}"
              data-rg-linkdistance-range
            />
          </div>
          <div class="shader-refgraph-fps-block">
            <label class="shader-refgraph-range-label" for="${frameRateRangeId}">
              ${t("controls.fps")} <span data-rg-framerate-value>${DEFAULT_SIMULATION_ACTIVE_FPS} fps</span>
            </label>
            <input
              id="${frameRateRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="${MIN_SIMULATION_ACTIVE_FPS}"
              max="${MAX_SIMULATION_ACTIVE_FPS}"
              step="1"
              value="${DEFAULT_SIMULATION_ACTIVE_FPS}"
              data-rg-framerate-range
            />
          </div>
          <p class="shader-refgraph-status" data-rg-status></p>
        </section>
      </div>

      <section class="shader-refgraph-canvas-wrap" data-rg-canvas-wrap>
        <svg class="shader-refgraph-canvas" data-rg-canvas aria-label="${t("canvas.aria")}" role="graphics-document">
          <defs>
            <pattern
              id="${worldGridMinorId}"
              width="${WORLD_GRID_MINOR_STEP}"
              height="${WORLD_GRID_MINOR_STEP}"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M${WORLD_GRID_MINOR_STEP} 0 L0 0 0 ${WORLD_GRID_MINOR_STEP}"
                class="shader-refgraph-world-grid-minor-stroke"
                fill="none"
              ></path>
            </pattern>
            <pattern
              id="${worldGridMajorId}"
              width="${WORLD_GRID_MAJOR_STEP}"
              height="${WORLD_GRID_MAJOR_STEP}"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M${WORLD_GRID_MAJOR_STEP} 0 L0 0 0 ${WORLD_GRID_MAJOR_STEP}"
                class="shader-refgraph-world-grid-major-underlay"
                fill="none"
              ></path>
              <path
                d="M${WORLD_GRID_MAJOR_STEP} 0 L0 0 0 ${WORLD_GRID_MAJOR_STEP}"
                class="shader-refgraph-world-grid-major-stroke"
                fill="none"
              ></path>
            </pattern>
            <marker
              id="${markerId}"
              markerWidth="9"
              markerHeight="9"
              refX="8"
              refY="4.5"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L9,4.5 L0,9 Z" class="shader-refgraph-arrow-head"></path>
            </marker>
          </defs>
          <g data-rg-panzoom>
            <g class="shader-refgraph-world-grid-layer" aria-hidden="true">
              <rect
                x="${-WORLD_GRID_EXTENT}"
                y="${-WORLD_GRID_EXTENT}"
                width="${WORLD_GRID_EXTENT * 2}"
                height="${WORLD_GRID_EXTENT * 2}"
                fill="url(#${worldGridMinorId})"
                class="shader-refgraph-world-grid-minor-fill"
              ></rect>
              <rect
                x="${-WORLD_GRID_EXTENT}"
                y="${-WORLD_GRID_EXTENT}"
                width="${WORLD_GRID_EXTENT * 2}"
                height="${WORLD_GRID_EXTENT * 2}"
                fill="url(#${worldGridMajorId})"
                class="shader-refgraph-world-grid-major-fill"
              ></rect>
              <line
                x1="${-WORLD_GRID_EXTENT}"
                y1="0"
                x2="${WORLD_GRID_EXTENT}"
                y2="0"
                class="shader-refgraph-world-axis-underlay-line is-x"
              ></line>
              <line
                x1="0"
                y1="${-WORLD_GRID_EXTENT}"
                x2="0"
                y2="${WORLD_GRID_EXTENT}"
                class="shader-refgraph-world-axis-underlay-line is-y"
              ></line>
              <line
                x1="${-WORLD_GRID_EXTENT}"
                y1="0"
                x2="${WORLD_GRID_EXTENT}"
                y2="0"
                class="shader-refgraph-world-axis-line is-x"
              ></line>
              <line
                x1="0"
                y1="${-WORLD_GRID_EXTENT}"
                x2="0"
                y2="${WORLD_GRID_EXTENT}"
                class="shader-refgraph-world-axis-line is-y"
              ></line>
            </g>
            <g data-rg-edges></g>
            <g data-rg-nodes></g>
            <g data-rg-edge-arrows></g>
          </g>
        </svg>
      </section>
    </div>
  `;

  const layout: MountedRefGraphLayout = {
    markerId,
    shellEl: root.querySelector<HTMLElement>(".shader-refgraph-shell")!,
    searchControlsEl: root.querySelector<HTMLElement>("[data-rg-search-controls]")!,
    historyBackButton: root.querySelector<HTMLButtonElement>("[data-rg-history-back]")!,
    historyForwardButton: root.querySelector<HTMLButtonElement>("[data-rg-history-forward]")!,
    resetControlsButton: root.querySelector<HTMLButtonElement>("[data-rg-reset-controls]")!,
    cornerControlsEl: root.querySelector<HTMLElement>("[data-rg-corner-controls]")!,
    settingsPanelEl: root.querySelector<HTMLElement>("[data-rg-settings-panel]")!,
    settingsToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-settings]")!,
    settingsToggleLabelEl: root.querySelector<HTMLElement>("[data-rg-settings-label]")!,
    searchToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-search]")!,
    searchInputEl: root.querySelector<HTMLInputElement>(".shader-refgraph-input")!,
    searchMetaEl: root.querySelector<HTMLElement>("[data-rg-search-meta]")!,
    statusEl: root.querySelector<HTMLElement>("[data-rg-status]")!,
    resultsEl: root.querySelector<HTMLElement>("[data-rg-results]")!,
    depthRangeEl: root.querySelector<HTMLInputElement>("[data-rg-depth-range]")!,
    depthValueEl: root.querySelector<HTMLElement>("[data-rg-depth-value]")!,
    frameRateRangeEl: root.querySelector<HTMLInputElement>("[data-rg-framerate-range]")!,
    frameRateValueEl: root.querySelector<HTMLElement>("[data-rg-framerate-value]")!,
    centerRangeEl: root.querySelector<HTMLInputElement>("[data-rg-center-range]")!,
    centerValueEl: root.querySelector<HTMLElement>("[data-rg-center-value]")!,
    repulsionRangeEl: root.querySelector<HTMLInputElement>("[data-rg-repulsion-range]")!,
    repulsionValueEl: root.querySelector<HTMLElement>("[data-rg-repulsion-value]")!,
    linkRangeEl: root.querySelector<HTMLInputElement>("[data-rg-link-range]")!,
    linkValueEl: root.querySelector<HTMLElement>("[data-rg-link-value]")!,
    radialRangeEl: root.querySelector<HTMLInputElement>("[data-rg-radial-range]")!,
    radialValueEl: root.querySelector<HTMLElement>("[data-rg-radial-value]")!,
    linkDistanceRangeEl: root.querySelector<HTMLInputElement>("[data-rg-linkdistance-range]")!,
    linkDistanceValueEl: root.querySelector<HTMLElement>("[data-rg-linkdistance-value]")!,
    directionButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-direction]")),
    cycleReferenceToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-cycle-references]")!,
    typeButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-file-type]")),
    canvasWrapEl: root.querySelector<HTMLElement>("[data-rg-canvas-wrap]")!,
    panZoomEl: root.querySelector<SVGGElement>("[data-rg-panzoom]")!,
    edgesLayerEl: root.querySelector<SVGGElement>("[data-rg-edges]")!,
    nodesLayerEl: root.querySelector<SVGGElement>("[data-rg-nodes]")!,
    arrowsLayerEl: root.querySelector<SVGGElement>("[data-rg-edge-arrows]")!,
  };
  mountControlIcons(root);
  return layout;
}

function resolveInitialRootFileId(model: GraphModel, root: HTMLElement): string | null {
  const queryFile = new URL(window.location.href).searchParams.get("file");
  if (queryFile && model.filesById.has(queryFile)) {
    return queryFile;
  }

  const dataFileId = String(root.dataset.fileId || "").trim();
  if (dataFileId && model.filesById.has(dataFileId)) {
    return dataFileId;
  }

  const preferred = "<URP>/Shaders/Lit.shader";
  if (model.filesById.has(preferred)) {
    return preferred;
  }

  const firstShader = model.filesSorted.find((file) => file.type === "shader");
  if (firstShader) {
    return firstShader.fileId;
  }

  return model.filesSorted[0]?.fileId || null;
}

function createRuntimeState(
  root: HTMLElement,
  locale: ReferenceGraphLocale,
  manifest: ReferenceGraphManifest,
  model: GraphModel,
  layout: MountedRefGraphLayout,
  layoutVersion: RadialLayoutVersion,
  traversalMode: TraverseGraphMode,
  representativeMode: "v2" | "legacy",
): GraphRuntimeState {
  return {
    root,
    locale,
    manifest,
    model,
    layout,
    layoutVersion,
    traversalMode,
    representativeMode,
    selectedRootId: "",
    direction: "downstream",
    showCycleReferences: true,
    settingsPanelOpen: false,
    simulationActiveFps: DEFAULT_SIMULATION_ACTIVE_FPS,
    fileTypeFilter: "all",
    maxDepth: DEFAULT_MAX_DEPTH,
    forceTuning: { ...DEFAULT_FORCE_TUNING },
    searchQuery: "",
    searchPanelOpen: false,
    lastSearchResults: [],
    currentTraversal: null,
    currentLayout: null,
    currentSectorContext: null,
    layoutTransition: null,
    rootScores: new Map<string, RootRelevanceScore>(),
    adjacencyOut: new Map<string, Set<string>>(),
    adjacencyIn: new Map<string, Set<string>>(),
    hoveredFileId: null,
    pinnedHoverFileId: null,
    viewport: { x: 0, y: 0, scale: 1 },
    panState: null,
    nodeDragState: null,
    nodeOffsets: new Map<string, NodeOffset>(),
    simulation: null,
    simulationRaf: null,
    simulationLastTime: 0,
    simulationLastEnergy: 0,
    lastInteractionAt: performance.now(),
    renderedEdges: [],
    nodeElements: new Map<string, SVGGElement>(),
    lastDraggedNode: null,
    interactionTimer: null,
    rootHistoryBackStack: [],
    rootHistoryForwardStack: [],
    lastTouchSecondaryActionAt: 0,
    previousPrimaryByChild: new Map<string, string>(),
    transientRemovedNodeIds: new Set<string>(),
  };
}

function parseClampedInt(value: string, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(value, 10);
  return clamp(Number.isFinite(parsed) ? parsed : fallback, min, max);
}

// Unified interaction bump for UI control changes (mark active + reheat).
function bumpSimulationFromControlInput(state: GraphRuntimeState, alpha = 0.52): void {
  boostInteractiveFrameRate(state);
  reheatSimulation(state, alpha);
}

// Bind 0..100 range input into a force tuning slot with shared redraw/reheat behavior.
function bindPercentForceControl(
  state: GraphRuntimeState,
  input: HTMLInputElement,
  applyValue: (value: number) => void,
): void {
  input.addEventListener("input", () => {
    applyValue(readRangePercent(input));
    syncForceControlText(state);
    bumpSimulationFromControlInput(state);
  });
}

// Bind UI events for search/toggles/controls and outside-click overlay handling.
function registerUiHandlers(state: GraphRuntimeState): void {
  const scheduleSettingsPanelClamp = () => {
    if (!state.settingsPanelOpen) return;
    window.requestAnimationFrame(() => {
      clampSettingsPanelToViewport(state);
    });
  };

  window.addEventListener("resize", scheduleSettingsPanelClamp, { passive: true });
  window.visualViewport?.addEventListener("resize", scheduleSettingsPanelClamp);
  window.visualViewport?.addEventListener("scroll", scheduleSettingsPanelClamp);

  state.root.addEventListener(SHADER_REFGRAPH_SET_ROOT_EVENT, (event: Event) => {
    const detail = (event as CustomEvent<ShaderRefGraphSetRootDetail>).detail || {};
    const fileId = String(detail.fileId || "").trim();
    if (!fileId) return;
    selectRootFile(state, fileId, {
      resetViewport: detail.resetViewport ?? true,
      syncUrl: detail.syncUrl ?? true,
      interactionBoost: detail.interactionBoost ?? true,
      historyMode: detail.historyMode ?? "push",
    });
  });

  document.addEventListener("pointerdown", (event: PointerEvent) => {
    const target = event.target as Node | null;
    const targetElement = target instanceof Element ? target : null;
    const clickedNode = Boolean(targetElement?.closest("[data-rg-node]"));
    if (!clickedNode && shouldClearPinnedHoverFromPointer(event)) {
      clearPinnedHover(state);
      setHoveredNode(state, null);
    }
    if (target && state.layout.searchControlsEl.contains(target)) {
      return;
    }
    if (target && state.layout.cornerControlsEl.contains(target)) {
      return;
    }
    closeSearchOverlay(state);
    closeSettingsOverlay(state);
  });

  state.layout.searchControlsEl.addEventListener("focusin", () => {
    const target = document.activeElement as Element | null;
    if (target?.closest("[data-rg-toggle-search]")) return;
    setSearchOverlayOpen(state, true);
  });
  state.layout.searchControlsEl.addEventListener("focusout", (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && state.layout.searchControlsEl.contains(next)) return;
    closeSearchOverlay(state);
  });

  state.layout.searchInputEl.addEventListener("input", () => {
    state.searchQuery = state.layout.searchInputEl.value;
    renderSearchResults(state);
    setSearchOverlayOpen(state, true);
  });

  state.layout.searchInputEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      state.searchQuery = "";
      state.layout.searchInputEl.value = "";
      renderSearchResults(state);
      closeSearchOverlay(state);
      state.layout.searchToggleButton.focus();
      return;
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    const first = state.lastSearchResults[0];
    if (!first) return;
    selectRootFromInteraction(state, first.fileId, { resetViewport: true, freezeMotion: true });
  });

  state.layout.searchToggleButton.addEventListener("click", () => {
    const nextOpen = !state.searchPanelOpen;
    if (!nextOpen) {
      closeSearchOverlay(state);
      return;
    }
    // Open search from compact button mode and immediately focus the input.
    setSearchOverlayOpen(state, true);
    window.requestAnimationFrame(() => {
      state.layout.searchInputEl.focus();
    });
  });

  state.layout.resetControlsButton.addEventListener("click", () => {
    resetGraphControls(state);
  });
  state.layout.historyBackButton.addEventListener("click", () => {
    selectPreviousRootFromHistory(state);
  });
  state.layout.historyForwardButton.addEventListener("click", () => {
    selectNextRootFromHistory(state);
  });

  for (const button of state.layout.directionButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgDirection;
      if (next !== "downstream" && next !== "upstream") return;
      if (next === state.direction) return;
      boostInteractiveFrameRate(state);
      state.direction = next;
      state.previousPrimaryByChild.clear();
      syncTabState(state);
      renderGraph(state, { resetViewport: true });
    });
  }

  state.layout.cycleReferenceToggleButton.addEventListener("click", () => {
    state.showCycleReferences = !state.showCycleReferences;
    syncTabState(state);
    applyCycleReferenceVisibility(state);
  });
  state.layout.settingsToggleButton.addEventListener("click", () => {
    setSettingsOverlayOpen(state, !state.settingsPanelOpen);
  });

  for (const button of state.layout.typeButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgFileType;
      if (next !== "all" && next !== "shader" && next !== "hlsl" && next !== "compute") return;
      if (next === state.fileTypeFilter) return;
      state.fileTypeFilter = next;
      syncTabState(state);
      renderSearchResults(state);
    });
  }

  state.layout.depthRangeEl.addEventListener("input", () => {
    const nextDepth = parseClampedInt(
      state.layout.depthRangeEl.value,
      DEFAULT_MAX_DEPTH,
      MIN_MAX_DEPTH,
      MAX_MAX_DEPTH,
    );
    if (nextDepth === state.maxDepth) return;
    state.maxDepth = nextDepth;
    syncForceControlText(state);
    boostInteractiveFrameRate(state);
    renderGraph(state, { resetViewport: true });
    renderSearchResults(state);
  });
  state.layout.frameRateRangeEl.addEventListener("input", () => {
    const nextFps = parseClampedInt(
      state.layout.frameRateRangeEl.value,
      DEFAULT_SIMULATION_ACTIVE_FPS,
      MIN_SIMULATION_ACTIVE_FPS,
      MAX_SIMULATION_ACTIVE_FPS,
    );
    if (nextFps === state.simulationActiveFps) return;
    state.simulationActiveFps = nextFps;
    syncForceControlText(state);
    bumpSimulationFromControlInput(state, 0.34);
  });

  bindPercentForceControl(state, state.layout.centerRangeEl, (value) => {
    state.forceTuning.center = value;
  });
  bindPercentForceControl(state, state.layout.repulsionRangeEl, (value) => {
    state.forceTuning.repulsion = value;
  });
  bindPercentForceControl(state, state.layout.linkRangeEl, (value) => {
    state.forceTuning.link = value;
  });
  bindPercentForceControl(state, state.layout.radialRangeEl, (value) => {
    state.forceTuning.radial = value;
  });
  state.layout.linkDistanceRangeEl.addEventListener("input", () => {
    const raw = Number.parseFloat(state.layout.linkDistanceRangeEl.value);
    state.forceTuning.linkDistance = clamp((Number.isFinite(raw) ? raw : 100) / 100, 0.6, 1.8);
    syncForceControlText(state);
    bumpSimulationFromControlInput(state);
  });

  window.addEventListener("resize", () => {
    if (!state.currentLayout) return;
    fitViewportToBounds(state);
  });

}

// Bootstrap a single graph root: load data, initialize state, bind handlers, and render.
async function bootstrapRoot(root: HTMLElement): Promise<void> {
  const locale = resolveReferenceGraphLocale(root);
  const versionDir = String(root.dataset.viewerVersion || "").trim();
  if (!versionDir) {
    renderError(root, formatReferenceGraphText(locale, "error.missingVersion"));
    return;
  }

  const manifest = await loadReferenceGraphManifest(versionDir);
  const model = buildGraphModel(manifest);
  if (model.filesSorted.length === 0) {
    throw new Error(formatReferenceGraphText(locale, "error.noFiles"));
  }

  const layout = mountLayout(root, locale);
  const layoutVersion = resolveLayoutVersionFromUrl();
  const traversalMode = resolveTraversalModeFromUrl();
  const representativeMode = resolveRepresentativeModeFromUrl();
  const state = createRuntimeState(
    root,
    locale,
    manifest,
    model,
    layout,
    layoutVersion,
    traversalMode,
    representativeMode,
  );
  syncForceControlInputs(state);
  syncSearchUiState(state);
  syncSettingsUiState(state);
  syncRootHistoryUi(state);

  const initialRoot = resolveInitialRootFileId(model, root);
  if (!initialRoot) {
    throw new Error(formatReferenceGraphText(locale, "error.initialRoot"));
  }
  state.selectedRootId = initialRoot;

  syncTabState(state);
  registerUiHandlers(state);
  registerPanZoomHandlers(state);
  renderSearchResults(state);
  renderGraph(state, { resetViewport: true });
}

export function mountShaderReferenceGraphs(roots: HTMLElement[]): void {
  for (const root of roots) {
    void bootstrapRoot(root).catch((error: unknown) => {
      const locale = resolveReferenceGraphLocale(root);
      const reason = error instanceof Error ? error.message : String(error);
      renderError(root, formatReferenceGraphText(locale, "error.bootstrap", { reason }));
      console.error("[shader-refgraph]", error);
    });
  }
}

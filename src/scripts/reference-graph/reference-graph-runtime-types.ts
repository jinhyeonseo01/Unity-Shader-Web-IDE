import type {
  GraphDirection,
  GraphFileMeta,
  GraphFileTypeFilter,
  GraphLayout,
  GraphModel,
  GraphTraversalResult,
  RootRelevanceScore,
  TraverseGraphMode,
  TraversedEdge,
} from "./reference-graph-core";
import { NODE_WIDTH } from "./reference-graph-core";
import type { ForceSimulation, ForceTuning } from "./reference-graph-force";
import type { ReferenceGraphLocale } from "./i18n";
import type { ReferenceGraphManifest } from "./types";

export type MountedRefGraphLayout = {
  markerId: string;
  shellEl: HTMLElement;
  searchControlsEl: HTMLElement;
  historyBackButton: HTMLButtonElement;
  historyForwardButton: HTMLButtonElement;
  resetControlsButton: HTMLButtonElement;
  cornerControlsEl: HTMLElement;
  settingsPanelEl: HTMLElement;
  settingsToggleButton: HTMLButtonElement;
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
  zoomControlsEl: HTMLElement;
  zoomOutButton: HTMLButtonElement;
  zoomInButton: HTMLButtonElement;
  zoomResetButton: HTMLButtonElement;
  zoomFitButton: HTMLButtonElement;
  zoomRootButton: HTMLButtonElement;
  panZoomEl: SVGGElement;
  edgesLayerEl: SVGGElement;
  nodesLayerEl: SVGGElement;
  arrowsLayerEl: SVGGElement;
};

export type GraphViewport = {
  x: number;
  y: number;
  scale: number;
};

export type PanState = {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  baseX: number;
  baseY: number;
  moved: boolean;
  moveThresholdPx: number;
};

export type NodeOffset = {
  x: number;
  y: number;
};

export type NodeDragState = {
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

export type TouchPointerState = {
  startClientX: number;
  startClientY: number;
  clientX: number;
  clientY: number;
};

export type TouchPinchState = {
  pointerAId: number;
  pointerBId: number;
  startDistance: number;
  startScale: number;
  anchorWorldX: number;
  anchorWorldY: number;
};

export type RenderedEdgeBinding = {
  edge: TraversedEdge;
  pathEl: SVGPathElement;
  arrowEl: SVGPathElement;
  labelEl: SVGTextElement | null;
};

export type LayoutTransitionState = {
  startedAt: number;
  durationMs: number;
  fromByFileId: Map<string, { x: number; y: number }>;
};

export type GraphSectorContext = {
  sharedSectorId: string;
  sectorByFileId: Map<string, string>;
  sectorWeightByFileId: Map<string, number>;
  sectorOrderById: Map<string, number>;
};

export type GraphRuntimeState = {
  root: HTMLElement;
  locale: ReferenceGraphLocale;
  manifest: ReferenceGraphManifest;
  model: GraphModel;
  layout: MountedRefGraphLayout;
  traversalMode: TraverseGraphMode;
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
  // The last press on a node that was not a drag: a second one soon after is a double press.
  lastNodePress: { fileId: string; timestamp: number } | null;
  interactionTimer: number | null;
  rootHistoryBackStack: string[];
  rootHistoryForwardStack: string[];
  lastTouchSecondaryActionAt: number;
  previousPrimaryByChild: Map<string, string>;
  transientRemovedNodeIds: Set<string>;
  renderCallbacks: GraphRenderCallbacks | null;
};

export type RootHistoryMode = "push" | "none";

export type SelectRootOptions = {
  resetViewport: boolean;
  syncUrl: boolean;
  interactionBoost?: boolean;
  historyMode?: RootHistoryMode;
};

export type SelectRootFromInteractionOptions = {
  resetViewport?: boolean;
  syncUrl?: boolean;
  freezeMotion?: boolean;
};

export type GraphRenderCallbacks = {
  renderGraph: (
    state: GraphRuntimeState,
    options: { resetViewport: boolean },
  ) => void;
  startNodeDrag: (
    state: GraphRuntimeState,
    event: PointerEvent,
    nodeEl: SVGGElement,
    fileId: string,
  ) => boolean;
  selectRootFromInteraction: (
    state: GraphRuntimeState,
    fileId: string,
    options?: SelectRootFromInteractionOptions,
  ) => void;
  removeTransientNode: (state: GraphRuntimeState, fileId: string) => void;
  setHoveredNode: (state: GraphRuntimeState, fileId: string | null) => void;
  clearPinnedHover: (state: GraphRuntimeState) => void;
  markInteracting: (state: GraphRuntimeState) => void;
  freezeSimulationMotion: (state: GraphRuntimeState) => void;
  syncStatusText: (state: GraphRuntimeState) => void;
};

export const MIN_VIEW_SCALE = 0.3;
export const MAX_VIEW_SCALE = 2.5;
// Below this scale node text cannot be read: the first view of a graph shows
// the root at this scale instead of fitting everything (plan §9 7o ③).
export const READABLE_VIEW_SCALE = 0.7;
// Below this scale a node shows only its file name, large (plan §9 7o ④).
export const FAR_VIEW_SCALE = 0.55;
// Zoom buttons step by this factor.
export const ZOOM_BUTTON_FACTOR = 1.25;
export const NODE_DRAG_MOVE_THRESHOLD_PX = 12;
export const MIDDLE_PAN_MOVE_THRESHOLD_PX = NODE_DRAG_MOVE_THRESHOLD_PX * 2;
export const NODE_DRAG_CLICK_SUPPRESS_MS = 260;
// Two presses on one node within this many ms make it the root (plan §9 7o ⑤).
export const NODE_DOUBLE_PRESS_MS = 400;
export const TOUCH_LONG_PRESS_MS = 480;
export const TOUCH_LONG_PRESS_MOVE_THRESHOLD_PX = 10;
export const TOUCH_PINCH_MIN_DISTANCE_PX = 14;
export const TOUCH_CONTEXT_CLICK_SUPPRESS_MS = 560;
export const SETTINGS_PANEL_VIEWPORT_PADDING_PX = 8;
export const DEFAULT_MAX_DEPTH = 7;
export const MIN_MAX_DEPTH = 1;
export const MAX_MAX_DEPTH = 10;
export const DEFAULT_SIMULATION_ACTIVE_FPS = 30;
export const MIN_SIMULATION_ACTIVE_FPS = 5;
export const MAX_SIMULATION_ACTIVE_FPS = 45;
export const MIN_FORCE_LINK_DISTANCE = 0.6;
export const MAX_FORCE_LINK_DISTANCE = 1.8;
export const SIMULATION_IDLE_FPS_RATIO = 0.45;
export const SIMULATION_MIN_IDLE_FPS = 3;
export const MIN_SIM_DT_SECONDS = 1 / 120;
export const MAX_SIM_DT_SECONDS = 1 / 20;
export const SIMULATION_IDLE_AFTER_MS = 7000;
export const SIMULATION_LOW_MOTION_ENERGY = 0.16;
export const SIMULATION_SETTLE_ENERGY = 0.05;
export const SIMULATION_SETTLE_ALPHA = 0.115;
export const LAYOUT_TRANSITION_DURATION_MS = 220;
export const SHARED_SECTOR_ID = "__shared__";
export const WORLD_GRID_EXTENT = 120000;
export const WORLD_GRID_MINOR_STEP = 55;
export const WORLD_GRID_MAJOR_STEP = WORLD_GRID_MINOR_STEP * 10;
export const NODE_ACTION_SLOT_STEP = 24;
export const NODE_ACTION_RIGHT_SLOT_X = NODE_WIDTH - 28;
export const NODE_ACTION_SLOT_Y = 7;
export const NODE_ACTION_ICON_SIZE = 12;
export const NODE_ACTION_ICON_OFFSET = 2;

export const DEFAULT_FORCE_TUNING: ForceTuning = {
  center: 0.24,
  repulsion: 0.76,
  link: 0.28,
  radial: 0.32,
  linkDistance: 1.34,
};

export const ZERO_OFFSET: NodeOffset = { x: 0, y: 0 };

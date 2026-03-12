import type {
  ViewerV2Diagnostic,
  ViewerV2FilePayload,
  ViewerV2Manifest,
} from "../types";
import type { UnityLanguageCatalog } from "../language/catalog";
import { getViewerV2Text, type ViewerV2Locale } from "../i18n";
import type { HighlightMacroPresetId } from "../highlight-macro-controls";
import { ShaderViewerV2LsClient } from "../ls/client";
import type { LSInactiveBranchRangesResponse } from "../ls/protocol";
import { createDocumentState } from "../state/document-state";
import { createInitialUiState } from "../state/ui-state";
import {
  createInitialWorkbenchState,
  type ViewerV2WorkbenchPageId,
} from "../state/workbench-state";
import type { ViewerV2TabCursor } from "../state/session-storage";
import {
  createInitialVirtualWorkspaceState,
  type VirtualWorkspaceState,
} from "../state/virtual-workspace-state";
import type { VirtualWorkspaceEntryKey } from "../state/workspace-selection-state";
import { toWorkspaceFolderSelectionKey } from "../state/workspace-selection-state";
import { createSymbolIndexQueryCache, type SymbolIndexQueryCache } from "../index/symbol-index-query";
import { mountViewerV2Layout } from "../ui/layout";
import type { ViewerV2IndexSymbolEntry } from "../ui/symbol-index-page";
import type { ViewerHelpCatalog, ViewerHelpDoc } from "../docs/help-doc-types";
import type { ViewerV2DocsTocEntry } from "../docs/toc";
import type { WorkspaceClipboard } from "../workspace/context-menu";
import type { ViewerV2SymbolLoadFailureKind } from "../symbol-index-loader-shared";
import type {
  AnalysisBridgeHostProgramResolution,
  AnalysisBridgeIncludeChain,
} from "../shared/analysis-bridge-host-context";
import type { QuickStartGroup } from "./quick-start";

export type MonacoLike = any;

type MonacoEventListener<T> = (event: T) => void;

export type MonacoEventEmitter<T> = {
  event: (
    listener: MonacoEventListener<T>,
    thisArgs?: unknown,
    disposables?: Array<{ dispose: () => void }>,
  ) => { dispose: () => void };
  fire: (event: T) => void;
};

export type RuntimeModelState = {
  byFileId: Map<string, any>;
  fileIdByUri: Map<string, string>;
  versionByFileId: Map<string, number>;
};

export type ViewerV2NavigationEntry = {
  fileId: string;
  line: number;
  col: number;
};

export type ViewerV2LocaleRouteMap = Record<ViewerV2Locale, Record<ViewerV2WorkbenchPageId, string>>;

export type PreciseAnalysisStatus = "fast-ready" | "precise-pending" | "precise-ready" | "stale";

export type FilePreciseAnalysisState = {
  status: PreciseAnalysisStatus;
  analysisKey: string | null;
  version: number;
  taskId: string | null;
};

export type PreciseOverlayMacroState = {
  analysisKey: string;
  macroNames: string[];
};

export type PreciseActiveIncludeTargetsState = {
  analysisKey: string;
  fileIds: string[];
};

export type PreciseOverlayCoverageState = {
  analysisKey: string;
  readyFileIds: string[];
};

export type RootWarmupPlannerState = {
  analysisKey: string;
  augmentTargetFileIds: string[];
};

export type PreciseDemandCompletenessMode = "best-effort" | "strict-complete";

export type PreciseDemandCompletenessState = {
  analysisKey: string;
  requiredSourceComplete: boolean;
  requiredSourceMissingCount: number;
  missingRequiredSourceFileIds: string[];
  exactMissingRoundCount: number;
  demandCompleteness: PreciseDemandCompletenessMode;
};

export type HighlightSettingsTabId = "general" | "analyzer";
export type HighlightSettingsMacroTabId = "presets" | "individual";

export type AnalysisBridgeSettings = {
  hostShaderFileId: string | null;
  hostProgramBlockId: string | null;
  includeAllHostPrograms: boolean;
  manualExtraFileIds: string[];
};

export type AnalysisBridgeOption = {
  fileId: string;
  displayPath: string;
};

export type AnalysisBridgeProgramOption = {
  blockId: string;
  label: string;
};

export type AnalysisBridgeResolvedState = {
  ownerFileId: string;
  applicable: boolean;
  readOnlyReason: "missing" | "shaderlab" | "unsupported" | null;
  settings: AnalysisBridgeSettings;
  hostCandidates: AnalysisBridgeOption[];
  manualCandidates: AnalysisBridgeOption[];
  hostShaderFileId: string | null;
  hostShaderDisplayPath: string | null;
  hostProgramBlockId: string | null;
  hostProgramBlockIds: string[];
  hostProgramOptions: AnalysisBridgeProgramOption[];
  hostProgramResolution: AnalysisBridgeHostProgramResolution;
  strictReady: boolean;
  overlay: import("../types").ViewerV2AnalysisContextOverlay | null;
  overlaySignature: string;
  derivedReachableFileIds: string[];
  derivedMacroNames: string[];
  bridgeIncludeChains: AnalysisBridgeIncludeChain[];
  dependencyFileIds: string[];
};

export type ProgressiveInteractiveKind = "hover" | "completion" | "signature";

export type ProgressiveInteractivePhase = "pending-precise" | "fast-settled" | "precise-active";

export type ProgressiveInteractiveSessionState = {
  sessionId: string;
  fileId: string;
  requestUri: string;
  requestVersion: number;
  requestEpoch: number;
  line: number;
  col: number;
  enforceCursorPosition: boolean;
  phase: ProgressiveInteractivePhase;
  lastPayloadKey: string | null;
};

export type PreprocessBackgroundTaskKind =
  | "interactive-include-preload"
  | "precise-include-source-prime"
  | "precise-preprocess"
  | "interactive-precise-overlay";

export type PreprocessBackgroundTaskPopupPolicy = "none" | "auto" | "immediate";

export type PreprocessBackgroundTask = {
  taskId: string;
  taskKey: string;
  kind: PreprocessBackgroundTaskKind;
  fileId: string;
  analysisKey: string | null;
  targetFileId: string | null;
  priority: number;
  popupPolicy: PreprocessBackgroundTaskPopupPolicy;
  dependsOn: string[];
  progressToken: string | null;
  demandCompleteness: PreciseDemandCompletenessMode;
  createdAt: number;
  enqueuedAt: number;
  queueLengthAtEnqueue: number;
  runSliceCount: number;
  status: "pending" | "running";
  run: () => Promise<void>;
  promise: Promise<void>;
  resolve: () => void;
  reject: (error: unknown) => void;
};

export type StoredHighlightMacroSettings = {
  presetId: HighlightMacroPresetId;
  enabledMacros: Set<string>;
  savedCustomMacros: Set<string>;
};

export type RuntimeState = {
  root: HTMLElement;
  monaco: MonacoLike;
  editor: any;
  locale: ViewerV2Locale;
  localeRoutes: ViewerV2LocaleRouteMap;
  workbenchPageRoutes: Record<ViewerV2WorkbenchPageId, string>;
  helpCatalog: ViewerHelpCatalog;
  helpDocsById: Map<string, ViewerHelpDoc>;
  activeHelpDocId: string | null;
  manifest: ViewerV2Manifest;
  catalog: UnityLanguageCatalog;
  layout: ReturnType<typeof mountViewerV2Layout>;
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
  documentState: ReturnType<typeof createDocumentState>;
  uiState: ReturnType<typeof createInitialUiState>;
  workbenchState: ReturnType<typeof createInitialWorkbenchState>;
  modelState: RuntimeModelState;
  filePayloadPromises: Map<string, Promise<ViewerV2FilePayload>>;
  diagnosticsByFileId: Map<string, ViewerV2Diagnostic[]>;
  updateTimers: Map<string, number>;
  updateInFlightByFileId: Map<string, Promise<void>>;
  indexedWorkerDocsByFileId: Set<string>;
  preciseAnalysisIndexedDocsByFileId: Set<string>;
  preciseAnalysisDocVersionByFileId: Map<string, number>;
  includeTargetsBySource: Map<string, Set<string>>;
  baseIncludeGraph: ViewerV2Manifest["includeGraph"];
  includeLiteralToTargets: Map<string, string[]>;
  virtualWorkspace: VirtualWorkspaceState;
  virtualIncludeEdgesBySource: Map<string, ViewerV2Manifest["includeGraph"]>;
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
  projectSymbolHydrationInFlight: boolean;
  projectSymbolRefreshFailed: boolean;
  projectSymbolLastFailurePhase: "load" | "configure" | null;
  projectSymbolLastFailureKind: ViewerV2SymbolLoadFailureKind | null;
  projectSymbolLastFailureMessage: string | null;
  projectSymbolCount: number;
  projectReferenceCount: number;
  projectChunkCount: number;
  projectIndexEntries: ViewerV2IndexSymbolEntry[];
  indexQueryCache: SymbolIndexQueryCache;
  indexKindOptions: string[];
  indexKindOptionsRenderKey: string;
  indexQuery: string;
  indexKindFilter: string;
  projectConfigEpoch: number;
  projectConfigInFlight: boolean;
  semanticTokenCacheByFileId: Map<string, Uint32Array>;
  semanticTokensDidChange: MonacoEventEmitter<void>;
  preciseBranchTrackingEnabled: boolean;
  backgroundPrecisePreparationEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  highlightSettingsPopoverOpen: boolean;
  highlightSettingsActiveTab: HighlightSettingsTabId;
  highlightSettingsMacroActiveTab: HighlightSettingsMacroTabId;
  highlightMacroPresetId: HighlightMacroPresetId;
  highlightEnabledMacros: Set<string>;
  highlightSavedCustomMacros: Set<string>;
  highlightContextMacros: string[];
  highlightContextSourceFileIds: string[];
  analysisBridgeSettingsByFileId: Map<string, AnalysisBridgeSettings>;
  analysisBridgeResolvedStateByFileId: Map<string, AnalysisBridgeResolvedState>;
  highlightAnalysisBusy: boolean;
  highlightAnalysisPopupTimerId: number | null;
  highlightAnalysisQueuedPopupTimerId: number | null;
  highlightAnalysisQueuedPopupTaskKey: string | null;
  highlightAnalysisPopupShownAt: number;
  highlightAnalysisPopupVisible: boolean;
  highlightAnalysisProgressToken: string | null;
  highlightAnalysisPreloadStepCount: number;
  highlightAnalysisRecursiveVisitCount: number;
  highlightAnalysisPopupTitle: string;
  highlightAnalysisPopupDetail: string;
  preprocessTaskQueue: PreprocessBackgroundTask[];
  preprocessTaskByKey: Map<string, PreprocessBackgroundTask>;
  preprocessTaskRunner: Promise<void> | null;
  preprocessTaskSequence: number;
  preciseAnalysisStateByFileId: Map<string, FilePreciseAnalysisState>;
  preciseOverlayMacroStateByFileId: Map<string, PreciseOverlayMacroState>;
  preciseActiveIncludeTargetsByFileId: Map<string, PreciseActiveIncludeTargetsState>;
  interactiveOverlayCoverageByFileId: Map<string, PreciseOverlayCoverageState>;
  rootWarmupPlannerStateByFileId: Map<string, RootWarmupPlannerState>;
  preciseDemandCompletenessByFileId: Map<string, PreciseDemandCompletenessState>;
  progressiveInteractiveSessionByKind: Map<ProgressiveInteractiveKind, ProgressiveInteractiveSessionState>;
  inactiveBranchRangesByFileId: Map<string, LSInactiveBranchRangesResponse>;
  inactiveBranchRangeDecorationIdsByFileId: Map<string, string[]>;
  codeZoomPercent: number;
  navBack: ViewerV2NavigationEntry[];
  navForward: ViewerV2NavigationEntry[];
  currentNav: ViewerV2NavigationEntry | null;
  tabCursorByFileId: Map<string, ViewerV2TabCursor>;
  workspaceClipboard: WorkspaceClipboard | null;
  workspaceSelectedEntryKeys: Set<VirtualWorkspaceEntryKey>;
  workspaceSelectionAnchorKey: VirtualWorkspaceEntryKey | null;
  workspaceEditModeInitialized: boolean;
  quickStartGroups: QuickStartGroup[];
  graphSelectedFileId: string | null;
  graphBootstrapped: boolean;
  graphBootstrapPromise: Promise<void> | null;
  docsTocEntries: ViewerV2DocsTocEntry[];
  docsTocActiveId: string | null;
  docsTocResizeObserver: ResizeObserver | null;
};

export function markPreciseAnalysisState(
  state: RuntimeState,
  fileId: string,
  status: PreciseAnalysisStatus,
  analysisKey: string | null,
  version: number,
  taskId: string | null = null,
): void {
  state.preciseAnalysisStateByFileId.set(fileId, {
    status,
    analysisKey,
    version: Math.max(1, Math.floor(Number(version || 1))),
    taskId,
  });
}

export type MonacoCommandService = {
  executeCommand: (commandId: string, ...args: unknown[]) => Promise<unknown>;
  __svv2DefinitionBridgeInstalled?: boolean;
};

export type DefinitionNavigationSource =
  | "provider-definition"
  | "editor-keyboard"
  | "editor-mouse-modifier"
  | "editor-context-menu";

type CreateRuntimeStateArgs = {
  root: HTMLElement;
  monaco: MonacoLike;
  editor: any;
  locale: ViewerV2Locale;
  localeRoutes: ViewerV2LocaleRouteMap;
  workbenchPageRoutes: Record<ViewerV2WorkbenchPageId, string>;
  helpCatalog: ViewerHelpCatalog;
  helpDocsById: Map<string, ViewerHelpDoc>;
  activeHelpDocId: string | null;
  manifest: ViewerV2Manifest;
  catalog: UnityLanguageCatalog;
  layout: ReturnType<typeof mountViewerV2Layout>;
  lsClient: ShaderViewerV2LsClient;
  preciseAnalysisClient: ShaderViewerV2LsClient;
  routePageId: ViewerV2WorkbenchPageId;
  storedHighlightMacroSettings: StoredHighlightMacroSettings;
  storedAnalysisBridgeSettings: Map<string, AnalysisBridgeSettings>;
  preciseBranchTrackingEnabled: boolean;
  backgroundPrecisePreparationEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  quickStartGroups: QuickStartGroup[];
  initialZoomPercent: number;
};

function normalizeIncludeLiteral(value: string): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

function buildIncludeLiteralTargetIndex(
  includeGraph: ViewerV2Manifest["includeGraph"],
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const edge of includeGraph || []) {
    const literal = normalizeIncludeLiteral(edge.literal || "");
    if (!literal || !edge.target) continue;
    const list = map.get(literal) || [];
    if (!list.includes(edge.target)) list.push(edge.target);
    map.set(literal, list);
  }
  return map;
}

function createMonacoEventEmitter<T>(): MonacoEventEmitter<T> {
  const listeners = new Set<MonacoEventListener<T>>();
  return {
    event: (listener, thisArgs, disposables) => {
      const wrapped: MonacoEventListener<T> = thisArgs
        ? (event) => listener.call(thisArgs, event)
        : listener;
      listeners.add(wrapped);
      const disposable = {
        dispose: () => {
          listeners.delete(wrapped);
        },
      };
      if (Array.isArray(disposables)) {
        disposables.push(disposable);
      }
      return disposable;
    },
    fire: (event) => {
      for (const listener of [...listeners]) {
        listener(event);
      }
    },
  };
}

export function createRuntimeState(args: CreateRuntimeStateArgs): RuntimeState {
  const documentState = createDocumentState(args.manifest);
  const workbenchState = createInitialWorkbenchState();
  workbenchState.activePageId = args.routePageId;
  const uiState = createInitialUiState(args.root);
  const virtualWorkspace = createInitialVirtualWorkspaceState(args.manifest.versionDir);
  if (args.routePageId === "edit") {
    uiState.isEditable = true;
  }

  return {
    root: args.root,
    monaco: args.monaco,
    editor: args.editor,
    locale: args.locale,
    localeRoutes: args.localeRoutes,
    workbenchPageRoutes: args.workbenchPageRoutes,
    helpCatalog: args.helpCatalog,
    helpDocsById: args.helpDocsById,
    activeHelpDocId: args.activeHelpDocId,
    manifest: args.manifest,
    catalog: args.catalog,
    layout: args.layout,
    lsClient: args.lsClient,
    preciseAnalysisClient: args.preciseAnalysisClient,
    documentState,
    uiState,
    workbenchState,
    modelState: {
      byFileId: new Map(),
      fileIdByUri: new Map(),
      versionByFileId: new Map(),
    },
    filePayloadPromises: new Map(),
    diagnosticsByFileId: new Map(),
    updateTimers: new Map(),
    updateInFlightByFileId: new Map(),
    indexedWorkerDocsByFileId: new Set(),
    preciseAnalysisIndexedDocsByFileId: new Set(),
    preciseAnalysisDocVersionByFileId: new Map(),
    includeTargetsBySource: new Map(),
    baseIncludeGraph: args.manifest.includeGraph || [],
    includeLiteralToTargets: buildIncludeLiteralTargetIndex(args.manifest.includeGraph || []),
    virtualWorkspace,
    virtualIncludeEdgesBySource: new Map(),
    projectSymbolsReady: false,
    projectSymbolsFailed: false,
    projectSymbolHydrationInFlight: false,
    projectSymbolRefreshFailed: false,
    projectSymbolLastFailurePhase: null,
    projectSymbolLastFailureKind: null,
    projectSymbolLastFailureMessage: null,
    projectSymbolCount: 0,
    projectReferenceCount: 0,
    projectChunkCount: 0,
    projectIndexEntries: [],
    indexQueryCache: createSymbolIndexQueryCache(),
    indexKindOptions: ["all"],
    indexKindOptionsRenderKey: "",
    indexQuery: "",
    indexKindFilter: "all",
    projectConfigEpoch: 0,
    projectConfigInFlight: false,
    semanticTokenCacheByFileId: new Map(),
    semanticTokensDidChange: createMonacoEventEmitter<void>(),
    preciseBranchTrackingEnabled: args.preciseBranchTrackingEnabled,
    backgroundPrecisePreparationEnabled: args.backgroundPrecisePreparationEnabled,
    inactiveSemanticDimmingEnabled: args.inactiveSemanticDimmingEnabled,
    inactiveBranchRangeDimmingEnabled: args.inactiveBranchRangeDimmingEnabled,
    highlightSettingsPopoverOpen: false,
    highlightSettingsActiveTab: "general",
    highlightSettingsMacroActiveTab: "presets",
    highlightMacroPresetId: args.storedHighlightMacroSettings.presetId,
    highlightEnabledMacros: new Set(args.storedHighlightMacroSettings.enabledMacros),
    highlightSavedCustomMacros: new Set(args.storedHighlightMacroSettings.savedCustomMacros),
    highlightContextMacros: [],
    highlightContextSourceFileIds: [],
    analysisBridgeSettingsByFileId: new Map(args.storedAnalysisBridgeSettings),
    analysisBridgeResolvedStateByFileId: new Map(),
    highlightAnalysisBusy: false,
    highlightAnalysisPopupTimerId: null,
    highlightAnalysisQueuedPopupTimerId: null,
    highlightAnalysisQueuedPopupTaskKey: null,
    highlightAnalysisPopupShownAt: 0,
    highlightAnalysisPopupVisible: false,
    highlightAnalysisProgressToken: null,
    highlightAnalysisPreloadStepCount: 0,
    highlightAnalysisRecursiveVisitCount: 0,
    highlightAnalysisPopupTitle: getViewerV2Text(args.locale, "loading.popup.preprocessAnalysisTitle"),
    highlightAnalysisPopupDetail: getViewerV2Text(args.locale, "loading.popup.preprocessAnalysisDetail"),
    preprocessTaskQueue: [],
    preprocessTaskByKey: new Map(),
    preprocessTaskRunner: null,
    preprocessTaskSequence: 0,
    preciseAnalysisStateByFileId: new Map(),
    preciseOverlayMacroStateByFileId: new Map(),
    preciseActiveIncludeTargetsByFileId: new Map(),
    interactiveOverlayCoverageByFileId: new Map(),
    rootWarmupPlannerStateByFileId: new Map(),
    preciseDemandCompletenessByFileId: new Map(),
    progressiveInteractiveSessionByKind: new Map(),
    inactiveBranchRangesByFileId: new Map(),
    inactiveBranchRangeDecorationIdsByFileId: new Map(),
    codeZoomPercent: args.initialZoomPercent,
    navBack: [],
    navForward: [],
    currentNav: null,
    tabCursorByFileId: new Map(),
    workspaceClipboard: null,
    workspaceSelectedEntryKeys: new Set<VirtualWorkspaceEntryKey>([
      toWorkspaceFolderSelectionKey(virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath),
    ]),
    workspaceSelectionAnchorKey: toWorkspaceFolderSelectionKey(
      virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath,
    ),
    workspaceEditModeInitialized: false,
    quickStartGroups: args.quickStartGroups,
    graphSelectedFileId: null,
    graphBootstrapped: false,
    graphBootstrapPromise: null,
    docsTocEntries: [],
    docsTocActiveId: null,
    docsTocResizeObserver: null,
  };
}

import { getViewerV2Text } from "../i18n";
import { createSymbolIndexQueryCache } from "../index/symbol-index-query";
import { toWorkspaceFolderSelectionKey } from "../state/workspace-selection-state";
import type {
  CreateRuntimeStateArgs,
  MonacoEventEmitter,
  RuntimeModelState,
} from "./runtime-state-types";

export function createMonacoEventEmitter<T>(): MonacoEventEmitter<T> {
  const listeners = new Set<(event: T) => void>();
  return {
    event: (listener, thisArgs, disposables) => {
      const wrapped = thisArgs
        ? (event: T) => listener.call(thisArgs, event)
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

export function createRuntimeModelState(): RuntimeModelState {
  return {
    byFileId: new Map(),
    fileIdByUri: new Map(),
    versionByFileId: new Map(),
  };
}

export function createProjectSymbolState() {
  return {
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
    projectIndexSource: "v2" as const,
    indexQueryCache: createSymbolIndexQueryCache(),
    indexKindOptions: ["all"],
    indexKindOptionsRenderKey: "",
    indexQuery: "",
    indexKindFilter: "all",
    projectConfigEpoch: 0,
    projectConfigInFlight: false,
    projectSemanticSnapshotId: null,
    semanticWorkerConfigInFlight: false,
  };
}

export function createHighlightSettingsState(args: CreateRuntimeStateArgs) {
  return {
    runtimeTraceEnabled: args.runtimeTraceEnabled,
    disableSymbolCacheEnabled: args.disableSymbolCacheEnabled,
    disablePersistedPreprocessCacheEnabled: args.disablePersistedPreprocessCacheEnabled,
    preciseBranchTrackingEnabled: args.preciseBranchTrackingEnabled,
    backgroundPrecisePreparationEnabled: args.backgroundPrecisePreparationEnabled,
    inactiveSemanticDimmingEnabled: args.inactiveSemanticDimmingEnabled,
    inactiveBranchRangeDimmingEnabled: args.inactiveBranchRangeDimmingEnabled,
    highlightSettingsPopoverOpen: false,
    highlightSettingsActiveTab: "analyzer" as const,
    highlightSettingsMacroActiveTab: "presets" as const,
    highlightMacroSearchQuery: "",
    highlightMacroPresetId: args.storedHighlightMacroSettings.presetId,
    highlightEnabledMacros: new Set(args.storedHighlightMacroSettings.enabledMacros),
    highlightSavedCustomMacros: new Set(args.storedHighlightMacroSettings.savedCustomMacros),
    highlightContextMacros: [],
    highlightContextSourceFileIds: [],
    analysisBridgeSettingsByFileId: new Map(args.storedAnalysisBridgeSettings),
    analysisBridgeResolvedStateByFileId: new Map(),
    highlightAnalysisBusy: false,
    highlightAnalysisPopupTimerId: null,
    highlightAnalysisQueuedPopupTimerByTaskId: new Map(),
    highlightAnalysisPopupShownAt: 0,
    highlightAnalysisPopupVisible: false,
    highlightAnalysisProgressToken: null,
    highlightAnalysisPreloadStepCount: 0,
    highlightAnalysisRecursiveVisitCount: 0,
    highlightAnalysisProgressByToken: new Map(),
    highlightAnalysisPopupTitle: getViewerV2Text(
      args.locale,
      "loading.popup.preprocessAnalysisTitle",
    ),
    highlightAnalysisPopupDetail: getViewerV2Text(
      args.locale,
      "loading.popup.preprocessAnalysisDetail",
    ),
    initialStrictBackgroundWarmupScheduled: false,
  };
}

export function createPreprocessRuntimeState() {
  return {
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
    visiblePreprocessPresentationEpochSequence: 0,
    visiblePreprocessPresentationState: null,
    visibleConvergenceStageState: null,
    visibleSemanticTokenRequestState: null,
    backgroundSemanticTokenRequestStateByFileId: new Map(),
    preparedVisiblePreprocessPresentation: null,
    inactiveBranchRangesByFileId: new Map(),
    inactiveBranchRangeDecorationIdsByFileId: new Map(),
  };
}

export function createWorkspaceUiState(args: CreateRuntimeStateArgs, rootPath: string) {
  const selectedFolderKey = toWorkspaceFolderSelectionKey(rootPath);
  return {
    codeZoomPercent: args.initialZoomPercent,
    navBack: [],
    navForward: [],
    currentNav: null,
    tabCursorByFileId: new Map(),
    workspaceClipboard: null,
    workspaceSelectedEntryKeys: new Set([selectedFolderKey]),
    workspaceSelectionAnchorKey: selectedFolderKey,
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

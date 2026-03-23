import { createDocumentState } from "../state/document-state";
import { createInitialUiState } from "../state/ui-state";
import { createInitialWorkbenchState } from "../state/workbench-state";
import { createInitialVirtualWorkspaceState } from "../state/virtual-workspace-state";
import {
  buildIncludeLiteralTargetIndex,
} from "./runtime-state-include-literals";
import {
  createHighlightSettingsState,
  createMonacoEventEmitter,
  createPreprocessRuntimeState,
  createProjectSymbolState,
  createRuntimeModelState,
  createWorkspaceUiState,
} from "./runtime-state-factories";
import type {
  CreateRuntimeStateArgs,
  PreciseAnalysisStatus,
  RuntimeState,
} from "./runtime-state-types";

export type {
  AnalysisBridgeOption,
  AnalysisBridgeProgramOption,
  AnalysisBridgeResolvedState,
  AnalysisBridgeSettings,
  CreateRuntimeStateArgs,
  DocumentSignature,
  DefinitionNavigationSource,
  FilePreciseAnalysisState,
  HighlightSettingsMacroTabId,
  HighlightSettingsTabId,
  MonacoCommandService,
  MonacoEventEmitter,
  MonacoLike,
  PreciseActiveIncludeTargetsState,
  PreciseAnalysisStatus,
  PreciseDemandCompletenessMode,
  PreciseDemandCompletenessState,
  PreciseOverlayCoverageState,
  PreciseOverlayMacroState,
  PreprocessBackgroundTask,
  PreprocessBackgroundTaskKind,
  PreprocessBackgroundTaskPopupPolicy,
  PreprocessTaskDependency,
  ProgressiveInteractiveKind,
  ProgressiveInteractivePhase,
  ProgressiveInteractiveSessionState,
  RootWarmupPlannerState,
  RuntimeModelState,
  RuntimeState,
  StoredHighlightMacroSettings,
  PreparedVisiblePreprocessPresentation,
  ProjectSnapshotId,
  SemanticEnvironmentFlavor,
  SemanticEnvironmentSignature,
  VisibleConvergenceStageId,
  VisibleConvergenceStageState,
  VisibleSemanticTokenRequestDescriptor,
  VisibleSemanticTokenRequestIdentity,
  VisibleSemanticTokenRequestKind,
  VisibleSemanticTokenRequestLifecycle,
  VisibleSemanticTokenRequestState,
  VisiblePreprocessPresentationStage,
  VisiblePreprocessPresentationState,
  ViewerV2EmbedLineRange,
  ViewerV2LocaleRouteMap,
  ViewerV2NavigationEntry,
} from "./runtime-state-types";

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

export function createRuntimeState(args: CreateRuntimeStateArgs): RuntimeState {
  const documentState = createDocumentState(args.manifest);
  const workbenchState = createInitialWorkbenchState();
  workbenchState.activePageId = args.routePageId;
  const uiState = createInitialUiState(args.root);
  const virtualWorkspace = createInitialVirtualWorkspaceState(args.manifest.versionDir);

  return {
    root: args.root,
    monaco: args.monaco,
    editor: args.editor,
    locale: args.locale,
    embedSurface: args.embedSurface,
    embedMode: args.embedMode,
    embedLineRange: args.embedLineRange,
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
    modelState: createRuntimeModelState(),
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
    ...createProjectSymbolState(),
    semanticTokenCacheByFileId: new Map(),
    semanticTokensDidChange: createMonacoEventEmitter<void>(),
    ...createHighlightSettingsState(args),
    ...createPreprocessRuntimeState(),
    ...createWorkspaceUiState(
      args,
      virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath,
    ),
  };
}

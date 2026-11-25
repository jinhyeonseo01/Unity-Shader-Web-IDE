import type {
  ViewerV2AnalysisContextOverlay,
  ViewerV2Diagnostic,
  ViewerV2FilePayload,
  ViewerV2Manifest,
} from "../types";
import type { FileView } from "../../../analysis-core/services/file-view";
import type { SemanticToken } from "../../../analysis-core/services/semantic-tokens";
import type { UnityLanguageCatalog } from "../language/catalog";
import type { ViewerV2Locale } from "../i18n";
import type { HighlightMacroPresetId } from "../highlight-macro-controls";
import { createDocumentState } from "../state/document-state";
import { createInitialUiState } from "../state/ui-state";
import {
  createInitialWorkbenchState,
  type ViewerV2WorkbenchPageId,
} from "../state/workbench-state";
import type { ViewerV2TabCursor } from "../state/session-storage";
import {
  type VirtualWorkspaceState,
} from "../state/virtual-workspace-state";
import type { VirtualWorkspaceEntryKey } from "../state/workspace-selection-state";
import type { SymbolIndexQueryCache } from "../index/symbol-index-query";
import { mountViewerV2Layout } from "../ui/layout";
import type { ViewerV2IndexSymbolEntry } from "../ui/symbol-index-page";
import type { ViewerHelpCatalog, ViewerHelpDoc } from "../docs/help-doc-types";
import type { ViewerV2DocsTocEntry } from "../docs/toc";
import type { WorkspaceClipboard } from "../workspace/context-menu";
// Why the project symbol load failed (shown on the Index page).
export type ViewerV2SymbolLoadFailureKind =
  | "indexFetch"
  | "chunkFetch"
  | "mixedBuild"
  | "missingChunkEntries"
  | "invalidPayload"
  | "servedTreeMismatch";
import type {
  AnalysisBridgeHostProgramResolution,
  AnalysisBridgeIncludeChain,
} from "../shared/analysis-bridge-host-context";
import type { QuickStartGroup } from "./quick-start";

export type MonacoLike = any;

export type MonacoEventEmitter<T> = {
  event: (
    listener: (event: T) => void,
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

export type ViewerV2LocaleRouteMap = Record<
  ViewerV2Locale,
  Record<ViewerV2WorkbenchPageId, string>
>;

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

export type ProjectSnapshotId = string;
export type SemanticEnvironmentFlavor = "provisional" | "stable";
export type ViewerV2EmbedSurface = "none" | "code";
export type ViewerV2EmbedMode = "readonly" | "editable";
export type ViewerV2EmbedLineRange = {
  startLine: number;
  endLine: number;
};

export type DocumentSignature = {
  fileId: string;
  docVersion: number;
};

export type SemanticEnvironmentSignature = DocumentSignature & {
  analysisKey: string;
  projectSnapshotId: ProjectSnapshotId | null;
  flavor: SemanticEnvironmentFlavor;
  key: string;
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
  overlay: ViewerV2AnalysisContextOverlay | null;
  overlaySignature: string;
  derivedReachableFileIds: string[];
  derivedMacroNames: string[];
  bridgeIncludeChains: AnalysisBridgeIncludeChain[];
  dependencyFileIds: string[];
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
  embedSurface: ViewerV2EmbedSurface;
  embedMode: ViewerV2EmbedMode;
  embedLineRange: ViewerV2EmbedLineRange | null;
  localeRoutes: ViewerV2LocaleRouteMap;
  workbenchPageRoutes: Record<ViewerV2WorkbenchPageId, string>;
  helpCatalog: ViewerHelpCatalog;
  helpDocsById: Map<string, ViewerHelpDoc>;
  activeHelpDocId: string | null;
  manifest: ViewerV2Manifest;
  catalog: UnityLanguageCatalog;
  layout: ReturnType<typeof mountViewerV2Layout>;
  documentState: ReturnType<typeof createDocumentState>;
  uiState: ReturnType<typeof createInitialUiState>;
  workbenchState: ReturnType<typeof createInitialWorkbenchState>;
  modelState: RuntimeModelState;
  filePayloadPromises: Map<string, Promise<ViewerV2FilePayload>>;
  updateTimers: Map<string, number>;
  updateInFlightByFileId: Map<string, Promise<void>>;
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
  projectIndexSource: "v2" | "v5"; // v5 entries are never replaced by v2 hydration
  indexQueryCache: SymbolIndexQueryCache;
  indexKindOptions: string[];
  indexKindOptionsRenderKey: string;
  indexQuery: string;
  indexKindFilter: string;
  projectSemanticSnapshotId: ProjectSnapshotId | null;
  semanticTokensDidChange: MonacoEventEmitter<void>;
  runtimeTraceEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  highlightSettingsPopoverOpen: boolean;
  highlightSettingsActiveTab: HighlightSettingsTabId;
  highlightSettingsMacroActiveTab: HighlightSettingsMacroTabId;
  highlightMacroSearchQuery: string;
  highlightMacroPresetId: HighlightMacroPresetId;
  highlightEnabledMacros: Set<string>;
  highlightSavedCustomMacros: Set<string>;
  highlightContextMacros: string[];
  highlightContextSourceFileIds: string[];
  analysisBridgeSettingsByFileId: Map<string, AnalysisBridgeSettings>;
  analysisBridgeResolvedStateByFileId: Map<string, AnalysisBridgeResolvedState>;
  highlightAnalysisBusy: boolean;
  highlightAnalysisPopupTimerId: number | null;
  highlightAnalysisPopupShownAt: number;
  highlightAnalysisPopupVisible: boolean;
  highlightAnalysisProgressToken: string | null;
  highlightAnalysisPreloadStepCount: number;
  highlightAnalysisPopupTitle: string;
  highlightAnalysisPopupDetail: string;
  preciseAnalysisStateByFileId: Map<string, FilePreciseAnalysisState>;
  preciseOverlayMacroStateByFileId: Map<string, PreciseOverlayMacroState>;
  preciseActiveIncludeTargetsByFileId: Map<string, PreciseActiveIncludeTargetsState>;
  interactiveOverlayCoverageByFileId: Map<string, PreciseOverlayCoverageState>;
  rootWarmupPlannerStateByFileId: Map<string, RootWarmupPlannerState>;
  preciseDemandCompletenessByFileId: Map<string, PreciseDemandCompletenessState>;
  fileViewByFileId: Map<string, ViewerV2AppliedFileView>;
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

export type MonacoCommandService = {
  executeCommand: (commandId: string, ...args: unknown[]) => Promise<unknown>;
  __svv2DefinitionBridgeInstalled?: boolean;
};

export type DefinitionNavigationSource =
  | "provider-definition"
  | "editor-keyboard"
  | "editor-mouse-modifier"
  | "editor-context-menu";

export type CreateRuntimeStateArgs = {
  root: HTMLElement;
  monaco: MonacoLike;
  editor: any;
  locale: ViewerV2Locale;
  embedSurface: ViewerV2EmbedSurface;
  embedMode: ViewerV2EmbedMode;
  embedLineRange: ViewerV2EmbedLineRange | null;
  localeRoutes: ViewerV2LocaleRouteMap;
  workbenchPageRoutes: Record<ViewerV2WorkbenchPageId, string>;
  helpCatalog: ViewerHelpCatalog;
  helpDocsById: Map<string, ViewerHelpDoc>;
  activeHelpDocId: string | null;
  manifest: ViewerV2Manifest;
  catalog: UnityLanguageCatalog;
  layout: ReturnType<typeof mountViewerV2Layout>;
  routePageId: ViewerV2WorkbenchPageId;
  storedHighlightMacroSettings: StoredHighlightMacroSettings;
  storedAnalysisBridgeSettings: Map<string, AnalysisBridgeSettings>;
  runtimeTraceEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  quickStartGroups: QuickStartGroup[];
  initialZoomPercent: number;
};

// A file's current view (plan §3.11) and the document version and profile it was made for.
export type ViewerV2AppliedFileView = {
  view: FileView;
  inactiveTokens: SemanticToken[]; // tokens of the view's inactive ranges, `inactive` modifier (plan §3.11.5)
  docVersion: number;
  profileKey: string; // index-v5-bridge profileKey(fileId): keywords and host
  source: "index" | "analysis";
  // Workspace files: diagnostics of the same analysis (plan §3.11.6); package files: none.
  diagnostics: ViewerV2FileViewDiagnostic[];
};

export type ViewerV2FileViewDiagnostic = { severity: string; code: string; message: string; line: number; col: number; endLine: number; endCol: number };

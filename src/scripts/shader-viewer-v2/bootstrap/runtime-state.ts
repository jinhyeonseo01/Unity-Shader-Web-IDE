import { createDocumentState } from "../state/document-state";
import { createInitialUiState, parseCollapsedDataset } from "../state/ui-state";
import { createSideViewController } from "../ui/side-views";
import { getViewerV2Text } from "../i18n";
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
  HighlightSettingsMacroTabId,
  HighlightSettingsTabId,
  MonacoCommandService,
  MonacoEventEmitter,
  MonacoLike,
  RuntimeModelState,
  RuntimeState,
  StoredHighlightMacroSettings,
  ProjectSnapshotId,
  SemanticEnvironmentFlavor,
  SemanticEnvironmentSignature,
  ViewerV2EmbedLineRange,
  ViewerV2LocaleRouteMap,
  ViewerV2AppliedFileView,
  ViewerV2FileViewDiagnostic,
  ViewerV2NavigationEntry,
} from "./runtime-state-types";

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
    // The left rail and its one panel slot (ui/side-views.ts). Files is the
    // first view and shows by default.
    sideViews: createSideViewController({
      shellEl: args.layout.shellEl,
      railEl: args.layout.sideRailEl,
      slotEl: args.layout.sideSlotEl,
      labels: {
        open: (tool) => getViewerV2Text(args.locale, "layout.toolPanel.open", { tool }),
        close: (tool) => getViewerV2Text(args.locale, "layout.toolPanel.close", { tool }),
      },
      storageKey: "shader-viewer-v2.layout.sideView.v1",
      defaultId: parseCollapsedDataset(args.root.dataset.initialFilesCollapsed, false) ? null : "files",
    }),
    documentState,
    uiState,
    workbenchState,
    modelState: createRuntimeModelState(),
    filePayloadPromises: new Map(),
    updateTimers: new Map(),
    updateInFlightByFileId: new Map(),
    includeTargetsBySource: new Map(),
    baseIncludeGraph: args.manifest.includeGraph || [],
    includeLiteralToTargets: buildIncludeLiteralTargetIndex(args.manifest.includeGraph || []),
    virtualWorkspace,
    virtualIncludeEdgesBySource: new Map(),
    ...createProjectSymbolState(),
    semanticTokensDidChange: createMonacoEventEmitter<void>(),
    ...createHighlightSettingsState(args),
    ...createPreprocessRuntimeState(),
    ...createWorkspaceUiState(
      args,
      virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath,
    ),
  };
}

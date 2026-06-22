import { isEditorWorkbenchPageId } from "../state/workbench-state";
import { traceRuntime } from "../runtime-trace";
import type { EditorDocumentController } from "./editor-document-controller";
import type { HighlightPreprocessController } from "./highlight-preprocess-controller";
import type { BootstrapRouting } from "./routing";
import type { RuntimeState } from "./runtime-state";
import type { WorkbenchController } from "./workbench-controller";

type TextFn = (
  key: string,
  params?: Record<string, string | number>,
) => string;

export type BootstrapStartupFlowDeps = {
  routing: BootstrapRouting;
  text: TextFn;
  workbenchController: WorkbenchController;
  highlightController: HighlightPreprocessController;
  editorDocumentController: EditorDocumentController;
  initializeWorkers: () => Promise<void>;
  refreshTopbarCounter: () => void;
  rebuildIncludeGraph: () => void;
  configureEmptyProjectState: () => Promise<void>;
  registerRuntime: () => Promise<void>;
  resolveInitialFileId: (preferredFileId: string | null) => string;
  scheduleProjectSymbolHydration: () => void;
  setStatus: (text: string) => void;
};

export async function runBootstrapStartupFlow(
  state: RuntimeState,
  deps: BootstrapStartupFlowDeps,
): Promise<void> {
  const {
    routing,
    workbenchController,
    highlightController,
    editorDocumentController,
    initializeWorkers,
    refreshTopbarCounter,
    rebuildIncludeGraph,
    configureEmptyProjectState,
    registerRuntime,
    resolveInitialFileId,
    scheduleProjectSymbolHydration,
    setStatus,
    text,
  } = deps;

  await initializeWorkers();
  traceRuntime("bootstrap", "workers-ready");
  refreshTopbarCounter();

  let preferredDeepLinkFileId = routing.deepLink.fileId;
  if (routing.deepLink.workspacePayload) {
    const restored = workbenchController.applyWorkspaceSharePayload(routing.deepLink.workspacePayload);
    if (restored.restored) {
      state.workbenchState.activePageId = "edit";
      state.uiState.isEditable = state.embedSurface !== "code" || state.embedMode === "editable";
      if (!preferredDeepLinkFileId && restored.preferredFileId) {
        preferredDeepLinkFileId = restored.preferredFileId;
      }
      setStatus(text("status.workspace.sharedRestored", { count: restored.fileCount }));
      traceRuntime("bootstrap", "workspace-share-restored", {
        fileCount: restored.fileCount,
        preferredFileId: restored.preferredFileId,
      });
    } else {
      console.warn("[shader-viewer-v2] workspace share payload decode failed");
    }
  } else if (routing.deepLink.pageId) {
    state.workbenchState.activePageId = routing.deepLink.pageId;
  }
<<<<<<< Updated upstream
=======
<<<<<<< HEAD
<<<<<<< Updated upstream
=======
=======
>>>>>>> main
>>>>>>> Stashed changes
  if (
    state.embedSurface === "code"
    && state.workbenchState.activePageId !== "code"
    && state.workbenchState.activePageId !== "edit"
  ) {
    state.workbenchState.activePageId = routing.routePageId === "edit" ? "edit" : "code";
  }
<<<<<<< Updated upstream
=======
<<<<<<< HEAD
  const datasetInitialFileId = String(state.root.dataset.fileId || "").trim();
  const hasDatasetInitialFileRequest = state.root.dataset.initialAutoOpen === "true"
    && !!datasetInitialFileId
    && state.documentState.filesById.has(datasetInitialFileId);
>>>>>>> Stashed changes
=======
>>>>>>> main
>>>>>>> Stashed changes
  workbenchController.syncActivePageRoutePath();
  if (hasDatasetInitialFileRequest && !preferredDeepLinkFileId) {
    workbenchController.syncActiveFileQueryParam(datasetInitialFileId);
  }
  traceRuntime("bootstrap", "active-page-route-synced", {
    activePageId: state.workbenchState.activePageId,
    initialFileId: hasDatasetInitialFileRequest ? datasetInitialFileId : null,
  });

  workbenchController.registerVirtualWorkspaceFiles();
  workbenchController.primeRecentHistoryState();
  const hasExplicitDeepLinkLocation = !!preferredDeepLinkFileId
    || !!routing.deepLink.line
    || !!routing.deepLink.col
    || !!routing.deepLink.embedLineRange
    || !!routing.deepLink.workspacePayload
    || !!routing.deepLinkHelpDocId
    || hasDatasetInitialFileRequest;
  if (!hasExplicitDeepLinkLocation) {
    workbenchController.restoreRecentHistoryForCurrentPage();
  }
  if (!hasExplicitDeepLinkLocation && isEditorWorkbenchPageId(state.workbenchState.activePageId)) {
    const savedSession = workbenchController.readSessionSnapshot(state.workbenchState.activePageId);
    if (savedSession) {
      workbenchController.restoreSessionSnapshot(savedSession);
      traceRuntime("bootstrap", "session-restored", {
        pageId: state.workbenchState.activePageId,
      });
    }
  }

  rebuildIncludeGraph();
  traceRuntime("bootstrap", "include-graph-built", {
    sourceCount: state.includeTargetsBySource.size,
  });

  highlightController.registerWorkerListeners();
  traceRuntime("bootstrap", "worker-listeners-registered");

  await configureEmptyProjectState();
  await registerRuntime();
  traceRuntime("bootstrap", "registrations-complete");
  traceRuntime("bootstrap", "workbench-ui-synced");

  if (preferredDeepLinkFileId && !state.documentState.filesById.has(preferredDeepLinkFileId)) {
    const workspaceResolved = workbenchController.resolveSharedWorkspaceFileId(preferredDeepLinkFileId);
    if (workspaceResolved) {
      preferredDeepLinkFileId = workspaceResolved;
    }
  }
  const hasExplicitLocationRequest = !!preferredDeepLinkFileId
    || !!routing.deepLink.line
<<<<<<< Updated upstream
    || !!routing.deepLink.col
    || !!routing.deepLink.embedLineRange;
=======
<<<<<<< HEAD
<<<<<<< Updated upstream
    || !!routing.deepLink.col;
=======
    || !!routing.deepLink.col
    || !!routing.deepLink.embedLineRange
    || hasDatasetInitialFileRequest;
  const preferredValidFileId = preferredDeepLinkFileId && state.documentState.filesById.has(preferredDeepLinkFileId)
    ? preferredDeepLinkFileId
    : null;
  const routeInitialFileId = preferredValidFileId
    || (hasDatasetInitialFileRequest ? datasetInitialFileId : null);
>>>>>>> Stashed changes
=======
    || !!routing.deepLink.col
    || !!routing.deepLink.embedLineRange;
>>>>>>> main
>>>>>>> Stashed changes
  const preferredTabFileId = state.workbenchState.activeTabFileId && state.documentState.filesById.has(state.workbenchState.activeTabFileId)
    ? state.workbenchState.activeTabFileId
    : (state.workbenchState.openTabFileIds.find((fileId) => state.documentState.filesById.has(fileId)) || null);
  const shouldAutoOpenInitialFile = hasExplicitLocationRequest
    || !!preferredTabFileId
    || (state.embedSurface === "code" && state.workbenchState.activePageId === "code");
  const initialFileId = shouldAutoOpenInitialFile
    ? (routeInitialFileId || preferredTabFileId || resolveInitialFileId(null))
    : null;

  if (initialFileId) {
    traceRuntime("bootstrap", "initial-open-dispatch", {
      initialFileId,
      deepLinkLine: routing.deepLink.line,
      deepLinkCol: routing.deepLink.col,
      deepLinkEmbedLineRange: routing.deepLink.embedLineRange,
    });
    await editorDocumentController.openFile(initialFileId, routing.deepLink.line || undefined, routing.deepLink.col || undefined);
    editorDocumentController.applyAllKnownDiagnostics();
  } else if (state.workbenchState.activePageId === "code") {
    workbenchController.activateQuickStartTab({ ensureTab: true });
    setStatus(text("quickstart.tab.label"));
  } else {
    workbenchController.handleFileOpened(null);
  }

  scheduleProjectSymbolHydration();
  traceRuntime("bootstrap", "mount-complete", {
    currentFileId: state.documentState.currentFileId,
    activePageId: state.workbenchState.activePageId,
  });
}

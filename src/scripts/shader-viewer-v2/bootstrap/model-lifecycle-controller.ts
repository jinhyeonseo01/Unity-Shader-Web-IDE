import type { LSDocumentSnapshot } from "../ls/protocol";
import { buildFileStatusMessage } from "../viewer/loading-status";
import {
  normalizeTabCursor,
  safeSessionStorageGet,
  safeSessionStorageSet,
} from "../state/session-storage";
import {
  isVirtualFileId,
  persistVirtualWorkspaceState,
  updateVirtualFileSource,
} from "../state/virtual-workspace-state";
import { traceRuntime } from "../runtime-trace";
import {
  markPreciseAnalysisState,
  type RuntimeState,
  type ViewerV2NavigationEntry,
} from "./runtime-state";
import type { DocumentSourceController } from "./document-source-controller";
import {
  getLiveModelForFile,
  getModelDocumentVersion,
  getModelFileId,
  getTrackedModelVersion,
  toModelUri,
  trackModelForFile,
} from "./model-registry";
import type { WorkerDocumentSyncTarget } from "./editor-document-controller";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type SyncDocumentToWorkerTargetFn = (
  target: WorkerDocumentSyncTarget,
  fileId: string,
  options?: {
    snapshot?: LSDocumentSnapshot | null;
    analysisMode?: "current" | "fast";
    force?: boolean;
  },
) => Promise<void>;

export type ModelLifecycleControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  documentSource: Pick<DocumentSourceController, "loadFilePayload">;
  syncDocumentToWorkerTarget: SyncDocumentToWorkerTargetFn;
  syncIncludeGraphToWorker: (state: RuntimeState) => Promise<void>;
  rebuildVirtualIncludeEdgesForFile: (state: RuntimeState, fileId: string) => void;
  highlight: {
    refreshInactiveRangesForActiveFile: (options?: { forceRequest?: boolean }) => Promise<void>;
    handleActiveFileChanged: (
      fileId: string,
      options?: { awaitDecorations?: boolean; refreshContextIfOpen?: boolean },
    ) => Promise<void>;
    handleDocumentUpdated: (fileId: string) => void;
  };
  onLiveModelContentChanged: (fileId: string, version: number) => void;
};

export type ModelLifecycleController = {
  ensureModel: (fileId: string) => Promise<any>;
  captureLiveModelSnapshot: (fileId: string) => Promise<LSDocumentSnapshot>;
  registerEditorModelListeners: () => void;
};

function normalizeNavEntry(fileId: string, line: number, col: number): ViewerV2NavigationEntry {
  return {
    fileId,
    line: Math.max(1, Math.floor(Number(line || 1))),
    col: Math.max(1, Math.floor(Number(col || 1))),
  };
}

function setFileStatus(
  state: RuntimeState,
  deps: ModelLifecycleControllerDeps,
  fileId: string,
  lineCount: number,
): void {
  deps.setStatus(
    state,
    buildFileStatusMessage(fileId, lineCount, {
      projectSymbolsReady: state.projectSymbolsReady,
      projectSymbolsFailed: state.projectSymbolsFailed,
    }, state.locale),
  );
}

export function createModelLifecycleController(
  state: RuntimeState,
  deps: ModelLifecycleControllerDeps,
): ModelLifecycleController {
  let listenersRegistered = false;

  async function captureLiveModelSnapshot(fileId: string): Promise<LSDocumentSnapshot> {
    const model = getLiveModelForFile(state, fileId);
    if (!model) {
      throw new Error(`No live model for fileId: ${fileId}`);
    }
    trackModelForFile(state, fileId, model);
    const version = getModelDocumentVersion(model);
    state.modelState.versionByFileId.set(fileId, version);
    return {
      source: String(model?.getValue?.() || ""),
      version,
    };
  }

  async function ensureModel(fileId: string): Promise<any> {
    traceRuntime("document", "ensure-model", {
      fileId,
      hasExistingModel: !!getLiveModelForFile(state, fileId),
    });
    const existing = getLiveModelForFile(state, fileId);
    if (existing) return existing;

    const entry = state.documentState.filesById.get(fileId);
    if (!entry) {
      throw new Error(`Unknown file entry: ${fileId}`);
    }
    const payload = await deps.documentSource.loadFilePayload(fileId);
    const sessionKey = state.documentState.sessionStoragePrefix + fileId;
    const sessionValue = safeSessionStorageGet(sessionKey);
    const source = typeof sessionValue === "string" ? sessionValue : payload.source;
    const uri = toModelUri(state.monaco, fileId);
    const model = state.monaco.editor.getModel(uri) || state.monaco.editor.createModel(source, entry.language, uri);
    trackModelForFile(state, fileId, model);
    const snapshot = await captureLiveModelSnapshot(fileId);
    await deps.syncDocumentToWorkerTarget(
      {
        client: state.lsClient,
        indexedFileIds: state.indexedWorkerDocsByFileId,
      },
      fileId,
      {
        snapshot,
        analysisMode: "fast",
        force: true,
      },
    );
    markPreciseAnalysisState(state, fileId, "fast-ready", null, getTrackedModelVersion(state, fileId));
    traceRuntime("document", "ensure-model-ready", {
      fileId,
      version: getTrackedModelVersion(state, fileId),
    });
    return model;
  }

  function registerEditorModelListeners(): void {
    if (listenersRegistered) {
      return;
    }
    listenersRegistered = true;
    traceRuntime("document", "register-model-sync");

    state.editor.onDidChangeModel(() => {
      const model = state.editor.getModel();
      if (!model) {
        traceRuntime("document", "editor-model-changed", {
          fileId: null,
        });
        void deps.highlight.refreshInactiveRangesForActiveFile();
        return;
      }
      const fileId = getModelFileId(state, model);
      trackModelForFile(state, fileId, model);
      const version = getTrackedModelVersion(state, fileId);
      traceRuntime("document", "editor-model-changed", {
        fileId,
        version,
      });
      state.documentState.currentFileId = fileId;
      setFileStatus(state, deps, fileId, model.getLineCount());
      void deps.highlight.handleActiveFileChanged(fileId, {
        awaitDecorations: false,
        refreshContextIfOpen: false,
      });
    });

    state.editor.onDidChangeCursorPosition((event: any) => {
      const model = state.editor.getModel();
      if (!model) return;
      let fileId = "";
      try {
        fileId = getModelFileId(state, model);
      } catch {
        return;
      }
      const line = Number(event?.position?.lineNumber);
      const col = Number(event?.position?.column);
      if (!Number.isFinite(line) || !Number.isFinite(col)) return;
      const cursor = normalizeTabCursor(line, col);
      state.tabCursorByFileId.set(fileId, cursor);
      state.currentNav = normalizeNavEntry(fileId, cursor.line, cursor.col);
    });

    state.editor.onDidChangeModelContent(() => {
      const model = state.editor.getModel();
      if (!model) return;
      const fileId = getModelFileId(state, model);
      trackModelForFile(state, fileId, model);
      const version = getTrackedModelVersion(state, fileId);
      traceRuntime("document", "editor-model-content-changed", {
        fileId,
        version,
      });
      deps.onLiveModelContentChanged(fileId, version);
    });
  }

  return {
    ensureModel,
    captureLiveModelSnapshot,
    registerEditorModelListeners,
  };
}

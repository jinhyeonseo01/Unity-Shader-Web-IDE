import type { ViewerV2FilePayload } from "../types";
import type { LSDocumentSnapshot } from "../ls/protocol";
import { buildFileStatusMessage } from "../viewer/loading-status";
import { renderOutlinePanel } from "../ui/outline-panel";
import {
  normalizeTabCursor,
  safeSessionStorageGet,
  safeSessionStorageSet,
} from "../state/session-storage";
import {
  getVirtualFileById,
  isVirtualFileId,
  persistVirtualWorkspaceState,
  updateVirtualFileSource,
  type VirtualWorkspaceFile,
} from "../state/virtual-workspace-state";
import { fetchJsonNoStore } from "../../shared/http/fetch-json";
import { traceRuntime } from "../runtime-trace";
import {
  markPreciseAnalysisState,
  type MonacoLike,
  type RuntimeState,
  type ViewerV2NavigationEntry,
} from "./runtime-state";
import {
  getLiveModelForFile,
  getModelDocumentVersion,
  getModelFileId,
  getTrackedModelFileIds,
  toModelUri,
  trackModelForFile,
} from "./model-registry";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

export type WorkerDocumentSyncTarget = {
  client: RuntimeState["lsClient"];
  indexedFileIds: Set<string>;
  syncedVersionByFileId?: Map<string, number>;
};

export type EditorDocumentControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  syncIncludeGraphToWorker: (state: RuntimeState) => Promise<void>;
  rebuildVirtualIncludeEdgesForFile: (state: RuntimeState, fileId: string) => void;
  applyEditorModeState: (state: RuntimeState, announce?: boolean) => void;
  highlight: {
    setPopoverOpen: (open: boolean) => void;
    refreshInactiveRangesForActiveFile: (options?: { forceRequest?: boolean }) => Promise<void>;
    handleActiveFileChanged: (
      fileId: string,
      options?: { awaitDecorations?: boolean; refreshContextIfOpen?: boolean },
    ) => Promise<void>;
    handleDocumentUpdated: (fileId: string) => void;
  };
  workbench: {
    captureActiveEditorCursor: () => void;
    handleFileOpened: (fileId: string | null) => void;
    isEditWorkspacePageActive: () => boolean;
  };
};

export type EditorDocumentController = {
  loadFilePayload: (fileId: string) => Promise<ViewerV2FilePayload>;
  ensureModel: (fileId: string) => Promise<any>;
  captureDocumentSnapshot: (fileId: string) => Promise<LSDocumentSnapshot>;
  syncDocumentToWorkerTarget: (
    target: WorkerDocumentSyncTarget,
    fileId: string,
    options?: {
      snapshot?: LSDocumentSnapshot | null;
      analysisMode?: "current" | "fast";
      force?: boolean;
    },
  ) => Promise<void>;
  flushPendingDocumentUpdate: (fileId: string) => Promise<void>;
  applyDiagnosticsForFile: (fileId: string) => void;
  applyAllKnownDiagnostics: () => void;
  refreshSemanticTokensForActiveModel: () => void;
  openFile: (fileId: string, focusLine?: number, focusCol?: number) => Promise<void>;
  navigateToEntry: (
    entry: ViewerV2NavigationEntry,
    options?: { trackHistory?: boolean; clearForward?: boolean },
  ) => Promise<void>;
  navigateHistory: (direction: "back" | "forward") => Promise<void>;
  updateNavigationButtons: () => void;
  registerModelSync: () => void;
};

function createVirtualFilePayload(state: RuntimeState, file: VirtualWorkspaceFile): ViewerV2FilePayload {
  const source = String(file.source || "");
  const lineCount = Math.max(1, source.split(/\r?\n/).length);
  return {
    schemaVersion: state.manifest.schemaVersion,
    generatedAt: new Date().toISOString(),
    versionDir: state.manifest.versionDir,
    fileId: file.fileId,
    fileKey: file.fileId.replace(/[^A-Za-z0-9_-]/g, "_"),
    displayPath: file.path,
    language: file.language,
    lineCount,
    source,
    blockMap: [],
    sourceMap: [],
    localScopes: [
      {
        scopeId: `scope:file:${file.fileId}`,
        fileId: file.fileId,
        parentScopeId: null,
        startLine: 1,
        endLine: lineCount,
        kind: "file",
      },
    ],
    tokenContexts: [
      {
        startLine: 1,
        endLine: lineCount,
        languageContext: "hlsl",
        blockId: null,
      },
    ],
    symbolIds: [],
  };
}

function setFileStatus(
  state: RuntimeState,
  deps: EditorDocumentControllerDeps,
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

function captureDocumentSnapshotFromModel(
  state: RuntimeState,
  fileId: string,
  model: any,
): LSDocumentSnapshot {
  trackModelForFile(state, fileId, model);
  const version = getModelDocumentVersion(model);
  const source = String(model?.getValue?.() || "");
  state.modelVersionByFileId.set(fileId, version);
  return {
    source,
    version,
  };
}

function normalizeNavEntry(fileId: string, line: number, col: number): ViewerV2NavigationEntry {
  return {
    fileId,
    line: Math.max(1, Math.floor(Number(line || 1))),
    col: Math.max(1, Math.floor(Number(col || 1))),
  };
}

function isSameNavEntry(a: ViewerV2NavigationEntry | null, b: ViewerV2NavigationEntry | null): boolean {
  if (!a || !b) return false;
  return a.fileId === b.fileId && a.line === b.line && a.col === b.col;
}

function pushNavBack(state: RuntimeState, entry: ViewerV2NavigationEntry): void {
  const MAX_NAV_STACK = 240;
  state.navBack.push(entry);
  if (state.navBack.length > MAX_NAV_STACK) {
    state.navBack.splice(0, state.navBack.length - MAX_NAV_STACK);
  }
}

function clampEditorPositionForModel(
  model: MonacoLike["editor"]["ITextModel"],
  line: number,
  col: number,
): { lineNumber: number; column: number } {
  const safeLine = Math.max(1, Math.min(Math.floor(Number(line || 1)), model.getLineCount()));
  const maxCol = Math.max(1, model.getLineMaxColumn(safeLine));
  const safeCol = Math.max(1, Math.min(Math.floor(Number(col || 1)), maxCol));
  return { lineNumber: safeLine, column: safeCol };
}

export function createEditorDocumentController(
  state: RuntimeState,
  deps: EditorDocumentControllerDeps,
): EditorDocumentController {
  async function loadFilePayload(fileId: string): Promise<ViewerV2FilePayload> {
    if (isVirtualFileId(fileId)) {
      const virtual = getVirtualFileById(state.virtualWorkspace, fileId);
      if (!virtual) {
        throw new Error(`Unknown virtual fileId: ${fileId}`);
      }
      const payload = createVirtualFilePayload(state, virtual);
      state.documentState.filePayloadCache.set(fileId, payload);
      return payload;
    }

    const cached = state.documentState.filePayloadCache.get(fileId);
    if (cached) return cached;
    const pending = state.filePayloadPromises.get(fileId);
    if (pending) return pending;

    const entry = state.documentState.filesById.get(fileId);
    if (!entry) {
      throw new Error(`Unknown fileId: ${fileId}`);
    }

    const promise = fetchJsonNoStore<ViewerV2FilePayload>(entry.filePath).then((payload) => {
      state.documentState.filePayloadCache.set(fileId, payload);
      state.filePayloadPromises.delete(fileId);
      return payload;
    });
    state.filePayloadPromises.set(fileId, promise);
    return promise;
  }

  async function syncDocumentToWorkerTarget(
    target: WorkerDocumentSyncTarget,
    fileId: string,
    options?: {
      snapshot?: LSDocumentSnapshot | null;
      analysisMode?: "current" | "fast";
      force?: boolean;
    },
  ): Promise<void> {
    const entry = state.documentState.filesById.get(fileId);
    if (!entry) {
      return;
    }
    const hasModel = !!getLiveModelForFile(state, fileId);
    const snapshot = options?.snapshot || await captureDocumentSnapshot(fileId);
    const syncedVersion = target.syncedVersionByFileId?.get(fileId) || 0;
    const isIndexed = target.indexedFileIds.has(fileId);
    if (!options?.force) {
      if (!hasModel && isIndexed && !target.syncedVersionByFileId) {
        return;
      }
      if (isIndexed && target.syncedVersionByFileId && syncedVersion >= snapshot.version) {
        return;
      }
    }
    await target.client.request(isIndexed ? "updateDocument" : "openDocument", {
      fileId,
      language: entry.language,
      source: snapshot.source,
      version: snapshot.version,
      analysisMode: options?.analysisMode || "fast",
    });
    target.indexedFileIds.add(fileId);
    target.syncedVersionByFileId?.set(fileId, snapshot.version);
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
    const payload = await loadFilePayload(fileId);
    const sessionKey = state.documentState.sessionStoragePrefix + fileId;
    const sessionValue = safeSessionStorageGet(sessionKey);
    const source = typeof sessionValue === "string" ? sessionValue : payload.source;
    const uri = toModelUri(state.monaco, fileId);
    const model = state.monaco.editor.getModel(uri) || state.monaco.editor.createModel(source, entry.language, uri);
    trackModelForFile(state, fileId, model);
    await syncDocumentToWorkerTarget(
      {
        client: state.lsClient,
        indexedFileIds: state.indexedWorkerDocsByFileId,
      },
      fileId,
      {
        snapshot: captureDocumentSnapshotFromModel(state, fileId, model),
        analysisMode: "fast",
        force: true,
      },
    );
    markPreciseAnalysisState(state, fileId, "fast-ready", null, state.modelVersionByFileId.get(fileId) || 1);
    traceRuntime("document", "ensure-model-ready", {
      fileId,
      version: state.modelVersionByFileId.get(fileId) || 1,
    });
    return model;
  }

  function resolveSnapshotPayloadFallbackReason(fileId: string): string | null {
    if (state.documentState.currentFileId === fileId) {
      return "current-file-no-live-model";
    }
    if (state.modelByFileId.has(fileId) || state.modelVersionByFileId.has(fileId)) {
      return "tracked-file-no-live-model";
    }
    return null;
  }

  async function captureDocumentSnapshot(fileId: string): Promise<LSDocumentSnapshot> {
    const model = getLiveModelForFile(state, fileId);
    if (model) {
      return captureDocumentSnapshotFromModel(state, fileId, model);
    }
    const payload = await loadFilePayload(fileId);
    const snapshot = {
      source: String(payload.source || ""),
      version: 1,
    };
    const fallbackReason = resolveSnapshotPayloadFallbackReason(fileId);
    if (fallbackReason) {
      traceRuntime("document", "snapshot-payload-fallback", {
        fileId,
        reason: fallbackReason,
        version: snapshot.version,
        sourceLength: snapshot.source.length,
      });
    }
    return snapshot;
  }

  async function sendDocumentUpdate(fileId: string): Promise<void> {
    traceRuntime("document", "update-send-start", {
      fileId,
      hasInFlight: state.updateInFlightByFileId.has(fileId),
    });
    const inFlight = state.updateInFlightByFileId.get(fileId);
    if (inFlight) {
      await inFlight;
      return;
    }
    const run = (async () => {
      const model = getLiveModelForFile(state, fileId);
      const entry = state.documentState.filesById.get(fileId);
      if (!model || !entry) return;
      state.inactiveBranchRangesByFileId.delete(fileId);
      const snapshot = captureDocumentSnapshotFromModel(state, fileId, model);
      const source = snapshot.source;
      safeSessionStorageSet(state.documentState.sessionStoragePrefix + fileId, source);
      if (isVirtualFileId(fileId)) {
        updateVirtualFileSource(state.virtualWorkspace, fileId, source);
        persistVirtualWorkspaceState(state.virtualWorkspace);
        deps.rebuildVirtualIncludeEdgesForFile(state, fileId);
        await deps.syncIncludeGraphToWorker(state);
      }
      await Promise.all([
        syncDocumentToWorkerTarget(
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
        ),
        syncDocumentToWorkerTarget(
          {
            client: state.preciseAnalysisClient,
            indexedFileIds: state.preciseAnalysisIndexedDocsByFileId,
            syncedVersionByFileId: state.preciseAnalysisDocVersionByFileId,
          },
          fileId,
          {
            snapshot,
            analysisMode: "fast",
            force: true,
          },
        ),
      ]);
      deps.highlight.handleDocumentUpdated(fileId);
      traceRuntime("document", "update-send-complete", {
        fileId,
        version: snapshot.version,
        sourceLength: snapshot.source.length,
      });
    })().finally(() => {
      state.updateInFlightByFileId.delete(fileId);
    });
    state.updateInFlightByFileId.set(fileId, run);
    await run;
  }

  async function flushPendingDocumentUpdate(fileId: string): Promise<void> {
    const existing = state.updateTimers.get(fileId);
    if (!existing) return;
    traceRuntime("document", "update-flush", {
      fileId,
    });
    window.clearTimeout(existing);
    state.updateTimers.delete(fileId);
    await sendDocumentUpdate(fileId);
  }

  function debounceUpdateDocument(fileId: string): void {
    const existing = state.updateTimers.get(fileId);
    if (existing) {
      window.clearTimeout(existing);
    }
    const timer = window.setTimeout(() => {
      state.updateTimers.delete(fileId);
      void sendDocumentUpdate(fileId).catch((error) => {
        console.warn("[shader-viewer-v2] updateDocument failed", { fileId, error });
      });
    }, 160);
    state.updateTimers.set(fileId, timer);
  }

  function applyDiagnosticsForFile(fileId: string): void {
    const model = getLiveModelForFile(state, fileId);
    if (!model) return;
    const diagnosticsEnabled = deps.workbench.isEditWorkspacePageActive() && state.uiState.isEditable;
    if (!diagnosticsEnabled) {
      state.monaco.editor.setModelMarkers(model, "shader-viewer-v2", []);
      return;
    }
    const diagnostics = state.diagnosticsByFileId.get(fileId) || [];
    const markers = diagnostics.map((item) => ({
      severity:
        item.severity === "error"
          ? state.monaco.MarkerSeverity.Error
          : item.severity === "warning"
            ? state.monaco.MarkerSeverity.Warning
            : item.severity === "info"
              ? state.monaco.MarkerSeverity.Info
              : state.monaco.MarkerSeverity.Hint,
      code: item.code,
      message: item.message,
      startLineNumber: item.range.start.line,
      startColumn: item.range.start.col,
      endLineNumber: item.range.end.line,
      endColumn: item.range.end.col,
    }));
    state.monaco.editor.setModelMarkers(model, "shader-viewer-v2", markers);
  }

  function applyAllKnownDiagnostics(): void {
    for (const fileId of getTrackedModelFileIds(state)) {
      applyDiagnosticsForFile(fileId);
    }
  }

  function refreshSemanticTokensForActiveModel(): void {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) {
      state.editor.setModel(null);
      return;
    }
    const model = getLiveModelForFile(state, currentFileId);
    if (!model || (typeof model.isDisposed === "function" && model.isDisposed())) {
      state.editor.setModel(null);
      return;
    }
    const viewState = state.editor.saveViewState();
    state.editor.setModel(null);
    state.editor.setModel(model);
    if (viewState) {
      state.editor.restoreViewState(viewState);
    }
    state.editor.focus();
  }

  function updateNavigationButtons(): void {
    state.layout.navBackEl.disabled = state.navBack.length === 0;
    state.layout.navForwardEl.disabled = state.navForward.length === 0;
  }

  function captureCurrentNavigationEntry(): ViewerV2NavigationEntry | null {
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    if (!model || !position) {
      return state.currentNav;
    }
    try {
      const fileId = getModelFileId(state, model);
      return normalizeNavEntry(fileId, position.lineNumber, position.column);
    } catch {
      return state.currentNav;
    }
  }

  async function navigateToEntry(
    entry: ViewerV2NavigationEntry,
    options?: {
      trackHistory?: boolean;
      clearForward?: boolean;
    },
  ): Promise<void> {
    const normalized = normalizeNavEntry(entry.fileId, entry.line, entry.col);
    traceRuntime("navigation", "navigate-to-entry", {
      fileId: normalized.fileId,
      line: normalized.line,
      col: normalized.col,
      trackHistory: options?.trackHistory === true,
      clearForward: options?.clearForward !== false,
    });
    if (options?.trackHistory) {
      const current = captureCurrentNavigationEntry();
      if (current && !isSameNavEntry(current, normalized)) {
        pushNavBack(state, current);
        if (options?.clearForward !== false) {
          state.navForward = [];
        }
      }
    }
    await openFile(normalized.fileId, normalized.line, normalized.col);
    state.currentNav = normalized;
    updateNavigationButtons();
  }

  async function navigateHistory(direction: "back" | "forward"): Promise<void> {
    traceRuntime("navigation", "navigate-history", {
      direction,
      backDepth: state.navBack.length,
      forwardDepth: state.navForward.length,
    });
    const current = captureCurrentNavigationEntry();
    if (direction === "back") {
      const target = state.navBack.pop() || null;
      if (!target) {
        updateNavigationButtons();
        return;
      }
      if (current && !isSameNavEntry(current, target)) {
        state.navForward.push(current);
      }
      await navigateToEntry(target, { trackHistory: false, clearForward: false });
      return;
    }

    const target = state.navForward.pop() || null;
    if (!target) {
      updateNavigationButtons();
      return;
    }
    if (current && !isSameNavEntry(current, target)) {
      pushNavBack(state, current);
    }
    await navigateToEntry(target, { trackHistory: false, clearForward: false });
  }

  function focusEditorPosition(
    model: MonacoLike["editor"]["ITextModel"],
    line: number,
    col: number,
  ): { line: number; col: number } {
    const target = clampEditorPositionForModel(model, line, col);
    state.editor.revealPositionInCenter(target);
    state.editor.setPosition(target);
    state.editor.setSelection({
      startLineNumber: target.lineNumber,
      startColumn: target.column,
      endLineNumber: target.lineNumber,
      endColumn: target.column,
    });
    state.editor.focus();

    window.requestAnimationFrame(() => {
      const currentModel = state.editor.getModel();
      if (!currentModel || currentModel !== model) return;
      state.editor.revealPositionInCenter(target);
      state.editor.setPosition(target);
      state.editor.setSelection({
        startLineNumber: target.lineNumber,
        startColumn: target.column,
        endLineNumber: target.lineNumber,
        endColumn: target.column,
      });
    });

    return { line: target.lineNumber, col: target.column };
  }

  async function openFile(fileId: string, focusLine?: number, focusCol?: number): Promise<void> {
    traceRuntime("document", "open-file-start", {
      fileId,
      focusLine: focusLine ?? null,
      focusCol: focusCol ?? null,
      previousFileId: state.documentState.currentFileId,
    });
    deps.workbench.captureActiveEditorCursor();
    if (state.highlightSettingsPopoverOpen) {
      deps.highlight.setPopoverOpen(false);
    }
    await deps.highlight.refreshInactiveRangesForActiveFile();
    const model = await ensureModel(fileId);
    state.editor.setModel(model);
    state.documentState.currentFileId = fileId;
    deps.applyEditorModeState(state, false);
    const explicitLine = Number(focusLine);
    const explicitCol = Number(focusCol);
    const hasExplicitLine = Number.isFinite(explicitLine) && explicitLine > 0;
    const hasExplicitCol = Number.isFinite(explicitCol) && explicitCol > 0;
    const storedCursor = state.tabCursorByFileId.get(fileId);
    const line = hasExplicitLine
      ? Math.max(1, Math.floor(explicitLine))
      : Math.max(1, Math.floor(Number(storedCursor?.line || 1)));
    const col = hasExplicitCol
      ? Math.max(1, Math.floor(explicitCol))
      : (hasExplicitLine ? 1 : Math.max(1, Math.floor(Number(storedCursor?.col || 1))));
    const focused = focusEditorPosition(model, line, col);
    state.tabCursorByFileId.set(fileId, normalizeTabCursor(focused.line, focused.col));
    state.currentNav = normalizeNavEntry(fileId, focused.line, focused.col);

    const outline = await state.lsClient.request("getDocumentSymbols", { fileId });
    renderOutlinePanel({
      outline,
      listEl: state.layout.outlineListEl,
      emptyText: deps.text(state, "outline.empty"),
      onSelect: (nextLine, nextCol) => {
        state.editor.revealPositionInCenter({ lineNumber: nextLine, column: nextCol });
        state.editor.setPosition({ lineNumber: nextLine, column: nextCol });
        state.editor.focus();
      },
    });
    deps.workbench.handleFileOpened(fileId);

    setFileStatus(state, deps, fileId, model.getLineCount());
    applyDiagnosticsForFile(fileId);
    await deps.highlight.handleActiveFileChanged(fileId, {
      awaitDecorations: true,
      refreshContextIfOpen: true,
    });
    updateNavigationButtons();
    traceRuntime("document", "open-file-complete", {
      fileId,
      line: focused.line,
      col: focused.col,
      lineCount: model.getLineCount(),
    });
  }

  function registerModelSync(): void {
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
      traceRuntime("document", "editor-model-changed", {
        fileId,
        version: getModelDocumentVersion(model),
      });
      state.modelVersionByFileId.set(fileId, getModelDocumentVersion(model));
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
      const version = getModelDocumentVersion(model);
      traceRuntime("document", "editor-model-content-changed", {
        fileId,
        version,
      });
      state.modelVersionByFileId.set(fileId, version);
      markPreciseAnalysisState(state, fileId, "stale", null, version);
      state.inactiveBranchRangesByFileId.delete(fileId);
      state.semanticTokenCacheByFileId.delete(fileId);
      debounceUpdateDocument(fileId);
    });
  }

  return {
    loadFilePayload,
    ensureModel,
    captureDocumentSnapshot,
    syncDocumentToWorkerTarget,
    flushPendingDocumentUpdate,
    applyDiagnosticsForFile,
    applyAllKnownDiagnostics,
    refreshSemanticTokensForActiveModel,
    openFile,
    navigateToEntry,
    navigateHistory,
    updateNavigationButtons,
    registerModelSync,
  };
}

import type { LSDocumentSnapshot } from "../ls/protocol";
import { indexOutline, isIndexedPackageFile, isWorkspaceAnalyzableFile, workspaceDiagnostics, workspaceOutline } from "./index-v5-bridge";
import { buildFileStatusMessage } from "../viewer/loading-status";
import { renderOutlinePanel } from "../ui/outline-panel";
import {
  normalizeTabCursor,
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
  type MonacoLike,
  type RuntimeState,
  type ViewerV2NavigationEntry,
} from "./runtime-state";
import type { DocumentSourceController } from "./document-source-controller";
import type { ModelLifecycleController } from "./model-lifecycle-controller";
import {
  getLiveModelForFile,
  getModelFileId,
  getTrackedModelFileIds,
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
  documentSource: Pick<DocumentSourceController, "captureStaticDocumentSnapshot">;
  modelLifecycle: Pick<ModelLifecycleController, "ensureModel" | "captureLiveModelSnapshot">;
  syncIncludeGraphToWorker: (state: RuntimeState) => Promise<void>;
  rebuildVirtualIncludeEdgesForFile: (state: RuntimeState, fileId: string) => void;
  applyEditorModeState: (state: RuntimeState, announce?: boolean) => void;
  highlight: {
    setPopoverOpen: (open: boolean) => void;
    detachVisiblePresentationOwner: () => void;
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
  handleLiveModelContentChanged: (fileId: string, version: number) => void;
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
};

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
    const snapshot = options?.snapshot ?? (hasModel
      ? await deps.modelLifecycle.captureLiveModelSnapshot(fileId)
      : await deps.documentSource.captureStaticDocumentSnapshot(fileId));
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
      const snapshot = await deps.modelLifecycle.captureLiveModelSnapshot(fileId);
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

  function handleLiveModelContentChanged(fileId: string, version: number): void {
    markPreciseAnalysisState(state, fileId, "stale", null, version);
    state.inactiveBranchRangesByFileId.delete(fileId);
    state.semanticTokenCacheByFileId.delete(fileId);
    debounceUpdateDocument(fileId);
  }

  function applyDiagnosticsForFile(fileId: string): void {
    const model = getLiveModelForFile(state, fileId);
    if (!model) return;
    const diagnosticsEnabled = deps.workbench.isEditWorkspacePageActive() && state.uiState.isEditable;
    if (!diagnosticsEnabled) {
      state.monaco.editor.setModelMarkers(model, "shader-viewer-v2", []);
      return;
    }
    // Workspace files: diagnostics from the new analysis core (v5 worker).
    if (isWorkspaceAnalyzableFile(fileId)) {
      const version = model.getVersionId?.();
      void workspaceDiagnostics(fileId, String(model.getValue?.() ?? "")).then((items) => {
        if (!items || model.isDisposed?.() || model.getVersionId?.() !== version) return;
        const severityOf = (s: string) => (s === "error" ? state.monaco.MarkerSeverity.Error : s === "warning" ? state.monaco.MarkerSeverity.Warning : state.monaco.MarkerSeverity.Info);
        state.monaco.editor.setModelMarkers(model, "shader-viewer-v2", items.map((d) => ({
          severity: severityOf(d.severity), code: d.code, message: d.message,
          startLineNumber: d.line, startColumn: d.col, endLineNumber: d.endLine, endColumn: d.endCol,
        })));
      });
      return;
    }
    // Package files (Unity's own sources, Index v5): no semantic diagnostics.
    // Analyzed without their includer they only yield false "not defined"
    // reports (v2), and the index keeps no per-file diagnostics.
    if (isIndexedPackageFile(fileId)) {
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
    if (state.editor.getModel() !== model) {
      const viewState = state.editor.saveViewState();
      state.editor.setModel(model);
      if (viewState) {
        state.editor.restoreViewState(viewState);
      }
    }
    try {
      state.semanticTokensDidChange.fire();
      traceRuntime("document", "semantic-tokens-provider-invalidate", {
        fileId: currentFileId,
      });
      state.editor.trigger("shader-viewer-v2", "editor.action.forceRetokenize", null);
      traceRuntime("document", "semantic-tokens-force-retokenize", {
        fileId: currentFileId,
      });
    } catch (error) {
      console.warn("[shader-viewer-v2] semantic token retokenize failed", { fileId: currentFileId, error });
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

  function setEditorHiddenAreas(
    ranges: Array<{
      startLineNumber: number;
      startColumn: number;
      endLineNumber: number;
      endColumn: number;
    }>,
  ): void {
    if (typeof state.editor.setHiddenAreas !== "function") {
      return;
    }
    state.editor.setHiddenAreas(ranges, "svv2-embed-line-range");
  }

  function resolveEmbedLineRangeForModel(
    model: MonacoLike["editor"]["ITextModel"],
  ): { startLine: number; endLine: number } | null {
    if (state.embedSurface !== "code" || !state.embedLineRange) {
      return null;
    }
    const maxLine = Math.max(1, model.getLineCount());
    const startLine = Math.max(1, Math.min(state.embedLineRange.startLine, maxLine));
    const endLine = Math.max(startLine, Math.min(state.embedLineRange.endLine, maxLine));
    return { startLine, endLine };
  }

  function applyEmbedLineRangeForModel(
    model: MonacoLike["editor"]["ITextModel"],
  ): { startLine: number; endLine: number } | null {
    const range = resolveEmbedLineRangeForModel(model);
    if (!range) {
      setEditorHiddenAreas([]);
      return null;
    }
    const hiddenAreas: Array<{
      startLineNumber: number;
      startColumn: number;
      endLineNumber: number;
      endColumn: number;
    }> = [];
    if (range.startLine > 1) {
      hiddenAreas.push({
        startLineNumber: 1,
        startColumn: 1,
        endLineNumber: range.startLine - 1,
        endColumn: model.getLineMaxColumn(range.startLine - 1),
      });
    }
    const lineCount = Math.max(1, model.getLineCount());
    if (range.endLine < lineCount) {
      hiddenAreas.push({
        startLineNumber: range.endLine + 1,
        startColumn: 1,
        endLineNumber: lineCount,
        endColumn: model.getLineMaxColumn(lineCount),
      });
    }
    setEditorHiddenAreas(hiddenAreas);
    return range;
  }

  function focusEditorPosition(
    model: MonacoLike["editor"]["ITextModel"],
    line: number,
    col: number,
  ): { line: number; col: number } {
    const rawTarget = clampEditorPositionForModel(model, line, col);
    const embedLineRange = applyEmbedLineRangeForModel(model);
    const target = embedLineRange
      ? clampEditorPositionForModel(
          model,
          Math.min(Math.max(rawTarget.lineNumber, embedLineRange.startLine), embedLineRange.endLine),
          rawTarget.column,
        )
      : rawTarget;
    const embedRangeSelection = embedLineRange
      ? {
          startLineNumber: embedLineRange.startLine,
          startColumn: 1,
          endLineNumber: embedLineRange.endLine,
          endColumn: model.getLineMaxColumn(embedLineRange.endLine),
        }
      : null;
    if (embedRangeSelection && typeof state.editor.revealRangeInCenter === "function") {
      state.editor.revealRangeInCenter(embedRangeSelection);
    } else if (embedLineRange && typeof state.editor.revealLinesInCenter === "function") {
      state.editor.revealLinesInCenter(embedLineRange.startLine, embedLineRange.endLine);
    } else {
      state.editor.revealPositionInCenter(target);
    }
    state.editor.setPosition(target);
    state.editor.setSelection(embedRangeSelection || {
      startLineNumber: target.lineNumber,
      startColumn: target.column,
      endLineNumber: target.lineNumber,
      endColumn: target.column,
    });
    state.editor.focus();

    window.requestAnimationFrame(() => {
      const currentModel = state.editor.getModel();
      if (!currentModel || currentModel !== model) return;
      if (embedRangeSelection && typeof state.editor.revealRangeInCenter === "function") {
        state.editor.revealRangeInCenter(embedRangeSelection);
      } else if (embedLineRange && typeof state.editor.revealLinesInCenter === "function") {
        state.editor.revealLinesInCenter(embedLineRange.startLine, embedLineRange.endLine);
      } else {
        state.editor.revealPositionInCenter(target);
      }
      state.editor.setPosition(target);
      state.editor.setSelection(embedRangeSelection || {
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
      embedLineRange: state.embedSurface === "code" ? state.embedLineRange : null,
      previousFileId: state.documentState.currentFileId,
    });
    deps.workbench.captureActiveEditorCursor();
    if (state.highlightSettingsPopoverOpen) {
      deps.highlight.setPopoverOpen(false);
    }
    deps.highlight.detachVisiblePresentationOwner();
    const model = await deps.modelLifecycle.ensureModel(fileId);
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

    // Outline from the new core: the analysis worker for workspace files,
    // Index v5 for package files (.shader: SubShader/Pass plus declarations);
    // v2 only when neither answers. Rendered when it arrives so a slow source
    // never holds up the tab, diagnostics and inactive ranges.
    state.layout.outlineListEl.innerHTML = "";
    const coreOutline = isWorkspaceAnalyzableFile(fileId)
      ? workspaceOutline(fileId, model.getValue())
      : indexOutline(fileId);
    void coreOutline.then((outline) => outline ?? state.lsClient.request("getDocumentSymbols", { fileId })).then((outline: any) => {
      if (state.documentState.currentFileId !== fileId) return;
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
    }, (error: unknown) => {
      traceRuntime("document", "outline-request-failed", {
        fileId,
        error: error instanceof Error ? error.message : String(error),
      });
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

  return {
    syncDocumentToWorkerTarget,
    flushPendingDocumentUpdate,
    handleLiveModelContentChanged,
    applyDiagnosticsForFile,
    applyAllKnownDiagnostics,
    refreshSemanticTokensForActiveModel,
    openFile,
    navigateToEntry,
    navigateHistory,
    updateNavigationButtons,
  };
}

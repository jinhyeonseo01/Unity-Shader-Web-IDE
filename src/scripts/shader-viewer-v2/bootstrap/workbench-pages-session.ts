import {
  normalizeTabCursor,
  safeSessionStorageGet,
  safeSessionStorageSet,
  toWorkbenchSessionStorageKey,
  type WorkbenchSessionSnapshotV1,
} from "../state/session-storage";
import {
  buildWorkbenchSessionSnapshot as buildWorkbenchSessionSnapshotCore,
  parseWorkbenchSessionSnapshot as parseWorkbenchSessionSnapshotCore,
  restoreWorkbenchSessionSnapshot as restoreWorkbenchSessionSnapshotCore,
} from "../state/workbench-session";
import { ensureTabFileOpen } from "../state/tab-strip-state";
import { SHARE_PAGE_QUERY_PARAM } from "../workspace/share-link";
import {
  isEditorWorkbenchPageId,
  resolveViewerV2WorkbenchPageMode,
  type ViewerV2WorkbenchPageId,
  type ViewerV2WorkbenchSurfaceMode,
} from "../state/workbench-state";
import { tryGetModelFileId } from "./model-registry";
import { normalizeRoutePath, resolveConfiguredSiteOrigin } from "./routing";
import type { RuntimeState, ViewerV2NavigationEntry } from "./runtime-state";
import { QUICK_START_TAB_ID } from "./quick-start";

export type WorkbenchPagesSessionController = {
  isEditWorkspacePageActive: () => boolean;
  isIndexPageActive: () => boolean;
  isGraphPageActive: () => boolean;
  isDocsPageActive: () => boolean;
  buildWorkbenchNavigationUrl: (
    pageId: ViewerV2WorkbenchPageId,
    options?: { fileId?: string | null; line?: number | null; col?: number | null },
  ) => URL;
  syncActivePageRoutePath: () => void;
  syncActiveFileQueryParam: (fileId: string | null) => void;
  ensureFileTabOpen: (fileId: string) => void;
  captureActiveEditorCursor: () => void;
  persistSessionSnapshot: (pageId?: ViewerV2WorkbenchPageId) => void;
  readSessionSnapshot: (pageId: ViewerV2WorkbenchPageId) => WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> | null;
  restoreSessionSnapshot: (snapshot: WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId>) => boolean;
};

function normalizeNavEntry(fileId: string, line: number, col: number): ViewerV2NavigationEntry {
  return {
    fileId,
    line: Math.max(1, Math.floor(Number(line || 1))),
    col: Math.max(1, Math.floor(Number(col || 1))),
  };
}

function isWorkbenchTabFileRestorable(
  state: RuntimeState,
  pageId: ViewerV2WorkbenchPageId,
  fileId: string,
): boolean {
  if (fileId === QUICK_START_TAB_ID) {
    return pageId === "code";
  }
  return state.documentState.filesById.has(fileId);
}

export function createWorkbenchPagesSessionController(
  state: RuntimeState,
): WorkbenchPagesSessionController {
  function getActiveWorkbenchRoutePath(): string {
    return state.workbenchPageRoutes[state.workbenchState.activePageId];
  }

  function getWorkbenchSurfaceMode(): ViewerV2WorkbenchSurfaceMode {
    return resolveViewerV2WorkbenchPageMode(state.workbenchState.activePageId).surfaceMode;
  }

  function isEditWorkspacePageActive(): boolean {
    return state.workbenchState.activePageId === "edit";
  }

  function isIndexPageActive(): boolean {
    return getWorkbenchSurfaceMode() === "index";
  }

  function isGraphPageActive(): boolean {
    return getWorkbenchSurfaceMode() === "graph";
  }

  function isDocsPageActive(): boolean {
    return getWorkbenchSurfaceMode() === "docs";
  }

  function buildWorkbenchNavigationUrl(
    pageId: ViewerV2WorkbenchPageId,
    options?: { fileId?: string | null; line?: number | null; col?: number | null },
  ): URL {
    const url = new URL(state.workbenchPageRoutes[pageId], resolveConfiguredSiteOrigin());
    if (options?.fileId) {
      url.searchParams.set("file", String(options.fileId));
    }
    if (options?.line && Number.isFinite(options.line) && options.line > 0) {
      url.searchParams.set("line", String(Math.max(1, Math.floor(options.line))));
    }
    if (options?.col && Number.isFinite(options.col) && options.col > 0) {
      url.searchParams.set("col", String(Math.max(1, Math.floor(options.col))));
    }
    return url;
  }

  function syncActivePageRoutePath(): void {
    const before = window.location.href;
    const targetPath = normalizeRoutePath(getActiveWorkbenchRoutePath());
    const currentUrl = new URL(window.location.href);
    const currentPath = normalizeRoutePath(currentUrl.pathname);
    currentUrl.searchParams.delete(SHARE_PAGE_QUERY_PARAM);
    if (!isDocsPageActive()) {
      currentUrl.searchParams.delete("doc");
    }
    if (currentPath !== targetPath) {
      currentUrl.pathname = targetPath;
    }
    const next = currentUrl.toString();
    if (next === before) return;
    window.history.replaceState(window.history.state, "", next);
  }

  function syncActiveFileQueryParam(fileId: string | null): void {
    const before = window.location.href;
    const currentUrl = new URL(window.location.href);
    const targetPath = normalizeRoutePath(getActiveWorkbenchRoutePath());
    const currentPath = normalizeRoutePath(currentUrl.pathname);
    if (currentPath !== targetPath) {
      currentUrl.pathname = targetPath;
    }
    if (!isEditorWorkbenchPageId(state.workbenchState.activePageId)) {
      currentUrl.searchParams.delete("file");
    } else if (fileId && state.documentState.filesById.has(fileId)) {
      currentUrl.searchParams.set("file", fileId);
    } else {
      currentUrl.searchParams.delete("file");
    }
    currentUrl.searchParams.delete(SHARE_PAGE_QUERY_PARAM);
    const next = currentUrl.toString();
    if (next === before) return;
    window.history.replaceState(window.history.state, "", next);
  }

  function ensureFileTabOpen(fileId: string): void {
    ensureTabFileOpen(state.workbenchState.openTabFileIds, fileId);
    state.workbenchState.activeTabFileId = fileId;
  }

  function captureActiveEditorCursor(): void {
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    if (!model || !position) return;
    try {
      const fileId = tryGetModelFileId(state, model);
      if (!fileId) return;
      state.tabCursorByFileId.set(fileId, normalizeTabCursor(position.lineNumber, position.column));
    } catch {
      // Ignore unmapped model while editor/model transitions are in-flight.
    }
  }

  function buildWorkbenchSessionSnapshot(
    pageId: ViewerV2WorkbenchPageId,
  ): WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> {
    captureActiveEditorCursor();
    return buildWorkbenchSessionSnapshotCore(
      pageId,
      state.workbenchState.openTabFileIds,
      state.workbenchState.activeTabFileId,
      state.tabCursorByFileId,
      (fileId) => isWorkbenchTabFileRestorable(state, pageId, fileId),
    );
  }

  function persistSessionSnapshot(
    pageId: ViewerV2WorkbenchPageId = state.workbenchState.activePageId,
  ): void {
    if (!isEditorWorkbenchPageId(pageId)) return;
    const key = toWorkbenchSessionStorageKey(state.manifest.versionDir, pageId);
    const snapshot = buildWorkbenchSessionSnapshot(pageId);
    safeSessionStorageSet(key, JSON.stringify(snapshot));
  }

  function readSessionSnapshot(
    pageId: ViewerV2WorkbenchPageId,
  ): WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> | null {
    if (!isEditorWorkbenchPageId(pageId)) return null;
    const key = toWorkbenchSessionStorageKey(state.manifest.versionDir, pageId);
    const raw = safeSessionStorageGet(key);
    if (!raw) return null;
    return parseWorkbenchSessionSnapshotCore(raw, pageId);
  }

  function restoreSessionSnapshot(snapshot: WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId>): boolean {
    if (!snapshot || !isEditorWorkbenchPageId(snapshot.pageId)) return false;
    const restored = restoreWorkbenchSessionSnapshotCore(
      snapshot,
      (fileId) => isWorkbenchTabFileRestorable(state, snapshot.pageId, fileId),
    );
    const { openTabFileIds, activeTabFileId, tabCursorByFileId } = restored;
    state.tabCursorByFileId = tabCursorByFileId;
    state.workbenchState.openTabFileIds = openTabFileIds;
    state.workbenchState.activeTabFileId = activeTabFileId;
    state.documentState.currentFileId = activeTabFileId && activeTabFileId !== QUICK_START_TAB_ID
      ? activeTabFileId
      : null;
    if (state.documentState.currentFileId) {
      const cursor = state.tabCursorByFileId.get(state.documentState.currentFileId);
      state.currentNav = cursor
        ? normalizeNavEntry(state.documentState.currentFileId, cursor.line, cursor.col)
        : null;
    } else {
      state.currentNav = null;
    }
    return openTabFileIds.length > 0 || !!activeTabFileId;
  }

  return {
    isEditWorkspacePageActive,
    isIndexPageActive,
    isGraphPageActive,
    isDocsPageActive,
    buildWorkbenchNavigationUrl,
    syncActivePageRoutePath,
    syncActiveFileQueryParam,
    ensureFileTabOpen,
    captureActiveEditorCursor,
    persistSessionSnapshot,
    readSessionSnapshot,
    restoreSessionSnapshot,
  };
}

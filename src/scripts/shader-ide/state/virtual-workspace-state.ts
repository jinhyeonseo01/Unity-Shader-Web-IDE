import {
  createMemoryWorkspaceStore,
  openWorkspaceStore,
  storedWorkspaceMetaKey,
  type StoredWorkspaceMeta,
  type WorkspaceStore,
  type WorkspaceStoreBackup,
  type WorkspaceStoreChange,
  type WorkspaceStoreContents,
} from "./workspace-store";

export const VIRTUAL_WORKSPACE_ROOT_PATH = "Assets";
const VIRTUAL_FILE_ID_PREFIX = "virtual:";
const DEFAULT_VIRTUAL_WORKSPACE_NAME = "Workspace 1";
const VIRTUAL_WORKSPACE_ALLOWED_EXTENSIONS = new Set<string>([
  "hlsl",
  "hlsli",
  "cginc",
  "compute",
  "shader",
  "urtshader",
  "txt",
]);

const VIRTUAL_WORKSPACE_LEGACY_ROOTS = new Set<string>(["workspace"]);

export type VirtualWorkspaceFile = {
  fileId: string;
  path: string;
  language: "hlsl" | "shaderlab";
  source: string;
};

export type VirtualWorkspaceFileRemap = {
  previousFileId: string;
  previousPath: string;
  file: VirtualWorkspaceFile;
};

export type VirtualWorkspaceSnapshot = {
  workspaceId: string;
  name: string;
  updatedAt: string;
  lastOpenFileId: string | null;
  rootPath: string;
  selectedFolderPath: string;
  folders: string[];
  collapsedFolderPaths: string[];
  files: Array<{ path: string; source: string }>;
};

export type VirtualWorkspaceSummary = {
  workspaceId: string;
  name: string;
  updatedAt: string;
  fileCount: number;
};

export type VirtualWorkspaceState = {
  storageKey: string;
  activeWorkspaceId: string;
  activeWorkspaceName: string;
  lastOpenFileId: string | null;
  workspaceSnapshotsById: Map<string, VirtualWorkspaceSnapshot>;
  rootPath: string;
  selectedFolderPath: string;
  folders: Set<string>;
  collapsedFolderPaths: Set<string>;
  filesById: Map<string, VirtualWorkspaceFile>;
  fileIdByPath: Map<string, string>;
};

// W3 (2026-12-02): every save reports whether it reached browser storage, so
// the UI can tell the user their work is not being kept instead of failing
// silently. W5·W6: saves are asynchronous (IndexedDB), so this listener is the
// only place the result arrives.
type VirtualWorkspaceSaveListener = (saved: boolean) => void;
const saveListeners = new Set<VirtualWorkspaceSaveListener>();

export function onVirtualWorkspaceSaveResult(listener: VirtualWorkspaceSaveListener): () => void {
  saveListeners.add(listener);
  return () => saveListeners.delete(listener);
}

function reportSaveResult(saved: boolean): boolean {
  for (const listener of saveListeners) listener(saved);
  return saved;
}

function createWorkspaceId(): string {
  return `workspace-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeWorkspaceNameInput(value?: string | null): string {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function normalizeWorkspaceName(value?: string | null): string {
  const normalized = normalizeWorkspaceNameInput(value);
  return normalized || DEFAULT_VIRTUAL_WORKSPACE_NAME;
}

function buildWorkspaceUpdatedAt(value?: string | null): string {
  const normalized = String(value || "").trim();
  return normalized || new Date().toISOString();
}

function normalizeSegment(value: string): string {
  const text = String(value || "").trim().replace(/[\\/]+/g, "_");
  if (!text) return "";
  return text.replace(/[^A-Za-z0-9._-]/g, "_");
}

function normalizePathSegments(path: string): string[] {
  const raw = String(path || "").trim().replace(/\\/g, "/");
  const rawSegments = raw.split("/");
  const out: string[] = [];
  for (const rawSegment of rawSegments) {
    const segment = String(rawSegment || "").trim();
    if (!segment || segment === ".") continue;
    if (segment === "..") {
      if (out.length > 0) out.pop();
      continue;
    }
    const normalized = normalizeSegment(segment);
    if (!normalized) continue;
    out.push(normalized);
  }
  return out;
}

function normalizeWorkspaceRoot(segments: string[]): string[] {
  if (segments.length === 0) return [VIRTUAL_WORKSPACE_ROOT_PATH];
  const head = segments[0] || "";
  const headLower = head.toLowerCase();
  if (
    headLower === VIRTUAL_WORKSPACE_ROOT_PATH.toLowerCase()
    || VIRTUAL_WORKSPACE_LEGACY_ROOTS.has(headLower)
  ) {
    segments[0] = VIRTUAL_WORKSPACE_ROOT_PATH;
    return segments;
  }
  segments.unshift(VIRTUAL_WORKSPACE_ROOT_PATH);
  return segments;
}

function normalizeFolderPath(path: string): string {
  const segments = normalizeWorkspaceRoot(normalizePathSegments(path));
  return segments.join("/");
}

function normalizeFilePath(path: string): string {
  const segments = normalizeWorkspaceRoot(normalizePathSegments(path));
  if (segments.length === 1) {
    segments.push("untitled.hlsl");
  }
  const filename = segments[segments.length - 1];
  const ext = filename.includes(".") ? filename.slice(filename.lastIndexOf(".") + 1).toLowerCase() : "";
  if (!VIRTUAL_WORKSPACE_ALLOWED_EXTENSIONS.has(ext)) {
    segments[segments.length - 1] = `${filename || "untitled"}.hlsl`;
  }
  return segments.join("/");
}

function resolveVirtualLanguage(path: string): "hlsl" | "shaderlab" {
  const normalized = normalizeFilePath(path);
  const lower = normalized.toLowerCase();
  return lower.endsWith(".shader") ? "shaderlab" : "hlsl";
}

function folderParentPath(path: string): string | null {
  const normalized = normalizeFolderPath(path);
  if (normalized === VIRTUAL_WORKSPACE_ROOT_PATH) return null;
  const index = normalized.lastIndexOf("/");
  if (index <= 0) return VIRTUAL_WORKSPACE_ROOT_PATH;
  return normalized.slice(0, index);
}

function fileParentPath(path: string): string {
  const normalized = normalizeFilePath(path);
  const index = normalized.lastIndexOf("/");
  if (index <= 0) return VIRTUAL_WORKSPACE_ROOT_PATH;
  return normalized.slice(0, index);
}

function toVirtualFileId(path: string): string {
  return `${VIRTUAL_FILE_ID_PREFIX}${normalizeFilePath(path)}`;
}

function ensureFolderAncestors(state: VirtualWorkspaceState, folderPath: string): void {
  const normalized = normalizeFolderPath(folderPath);
  const segments = normalized.split("/");
  let cursor = segments[0];
  state.folders.add(cursor);
  for (let i = 1; i < segments.length; i += 1) {
    cursor = `${cursor}/${segments[i]}`;
    state.folders.add(cursor);
  }
}

function ensureFolderAncestorsInSet(folders: Set<string>, folderPath: string): void {
  const normalized = normalizeFolderPath(folderPath);
  const segments = normalized.split("/");
  let cursor = segments[0];
  folders.add(cursor);
  for (let i = 1; i < segments.length; i += 1) {
    cursor = `${cursor}/${segments[i]}`;
    folders.add(cursor);
  }
}

function buildEmptyState(storageKey: string): VirtualWorkspaceState {
  const workspaceId = createWorkspaceId();
  const name = DEFAULT_VIRTUAL_WORKSPACE_NAME;
  return {
    storageKey,
    activeWorkspaceId: workspaceId,
    activeWorkspaceName: name,
    lastOpenFileId: null,
    workspaceSnapshotsById: new Map<string, VirtualWorkspaceSnapshot>([
      [workspaceId, buildEmptyWorkspaceSnapshot(workspaceId, name)],
    ]),
    rootPath: VIRTUAL_WORKSPACE_ROOT_PATH,
    selectedFolderPath: VIRTUAL_WORKSPACE_ROOT_PATH,
    folders: new Set<string>([VIRTUAL_WORKSPACE_ROOT_PATH]),
    collapsedFolderPaths: new Set<string>(),
    filesById: new Map<string, VirtualWorkspaceFile>(),
    fileIdByPath: new Map<string, string>(),
  };
}

function buildEmptyWorkspaceSnapshot(workspaceId: string, name: string): VirtualWorkspaceSnapshot {
  return {
    workspaceId,
    name: normalizeWorkspaceName(name),
    updatedAt: new Date().toISOString(),
    lastOpenFileId: null,
    rootPath: VIRTUAL_WORKSPACE_ROOT_PATH,
    selectedFolderPath: VIRTUAL_WORKSPACE_ROOT_PATH,
    folders: [VIRTUAL_WORKSPACE_ROOT_PATH],
    collapsedFolderPaths: [],
    files: [],
  };
}

function hydrateStateFromWorkspaceSnapshot(
  state: VirtualWorkspaceState,
  snapshot: VirtualWorkspaceSnapshot,
): void {
  const rootPath = normalizeFolderPath(snapshot.rootPath || VIRTUAL_WORKSPACE_ROOT_PATH);
  state.activeWorkspaceId = snapshot.workspaceId;
  state.activeWorkspaceName = normalizeWorkspaceName(snapshot.name);
  state.lastOpenFileId = snapshot.lastOpenFileId && isVirtualFileId(snapshot.lastOpenFileId)
    ? snapshot.lastOpenFileId
    : null;
  state.rootPath = rootPath;
  state.folders = new Set<string>([rootPath]);
  state.filesById = new Map<string, VirtualWorkspaceFile>();
  state.fileIdByPath = new Map<string, string>();

  for (const folder of snapshot.folders || []) {
    ensureFolderAncestors(state, folder);
  }
  for (const file of snapshot.files || []) {
    createFileRecord(state, file.path, file.source);
  }

  state.collapsedFolderPaths = new Set<string>();
  for (const folder of snapshot.collapsedFolderPaths || []) {
    const normalized = normalizeFolderPath(folder);
    if (normalized !== rootPath && state.folders.has(normalized)) {
      state.collapsedFolderPaths.add(normalized);
    }
  }
  const selected = normalizeFolderPath(snapshot.selectedFolderPath || rootPath);
  state.selectedFolderPath = state.folders.has(selected) ? selected : rootPath;
  state.workspaceSnapshotsById.set(snapshot.workspaceId, serializeActiveWorkspaceSnapshot(state));
}

function serializeActiveWorkspaceSnapshot(state: VirtualWorkspaceState): VirtualWorkspaceSnapshot {
  return {
    workspaceId: state.activeWorkspaceId,
    name: normalizeWorkspaceName(state.activeWorkspaceName),
    updatedAt: new Date().toISOString(),
    lastOpenFileId: state.lastOpenFileId && state.filesById.has(state.lastOpenFileId)
      ? state.lastOpenFileId
      : null,
    rootPath: state.rootPath,
    selectedFolderPath: state.selectedFolderPath,
    folders: [...state.folders].sort((a, b) => a.localeCompare(b)),
    collapsedFolderPaths: [...state.collapsedFolderPaths].sort((a, b) => a.localeCompare(b)),
    files: [...state.filesById.values()]
      .map((file) => ({ path: file.path, source: file.source }))
      .sort((a, b) => a.path.localeCompare(b.path)),
  };
}

function buildWorkspaceSummary(snapshot: VirtualWorkspaceSnapshot): VirtualWorkspaceSummary {
  return {
    workspaceId: snapshot.workspaceId,
    name: normalizeWorkspaceName(snapshot.name),
    updatedAt: buildWorkspaceUpdatedAt(snapshot.updatedAt),
    fileCount: snapshot.files.length,
  };
}

function normalizeWorkspaceSnapshot(raw: VirtualWorkspaceSnapshot): VirtualWorkspaceSnapshot {
  const rootPath = normalizeFolderPath(raw.rootPath || VIRTUAL_WORKSPACE_ROOT_PATH);
  const folders = new Set<string>([rootPath]);
  for (const folder of raw.folders || []) {
    const normalized = normalizeFolderPath(folder);
    const segments = normalized.split("/");
    let cursor = segments[0];
    folders.add(cursor);
    for (let i = 1; i < segments.length; i += 1) {
      cursor = `${cursor}/${segments[i]}`;
      folders.add(cursor);
    }
  }

  const normalizedFiles: Array<{ path: string; source: string }> = [];
  for (const file of raw.files || []) {
    const path = normalizeFilePath(file.path);
    normalizedFiles.push({ path, source: String(file.source || "") });
    ensureFolderAncestorsInSet(folders, fileParentPath(path));
  }

  const collapsedFolderPaths: string[] = [];
  for (const folder of raw.collapsedFolderPaths || []) {
    const normalized = normalizeFolderPath(folder);
    if (normalized !== rootPath && folders.has(normalized)) {
      collapsedFolderPaths.push(normalized);
    }
  }

  const selectedFolderPath = (() => {
    const selected = normalizeFolderPath(raw.selectedFolderPath || rootPath);
    return folders.has(selected) ? selected : rootPath;
  })();

  const lastOpenFileId = raw.lastOpenFileId && isVirtualFileId(raw.lastOpenFileId)
    ? raw.lastOpenFileId
    : null;

  return {
    workspaceId: raw.workspaceId,
    name: normalizeWorkspaceName(raw.name),
    updatedAt: buildWorkspaceUpdatedAt(raw.updatedAt),
    lastOpenFileId,
    rootPath,
    selectedFolderPath,
    folders: [...folders].sort((a, b) => a.localeCompare(b)),
    collapsedFolderPaths: [...new Set(collapsedFolderPaths)].sort((a, b) => a.localeCompare(b)),
    files: normalizedFiles.sort((a, b) => a.path.localeCompare(b.path)),
  };
}

function isFolderPathWithin(path: string, rootPath: string): boolean {
  const normalizedPath = normalizeFolderPath(path);
  const normalizedRoot = normalizeFolderPath(rootPath);
  return normalizedPath === normalizedRoot || normalizedPath.startsWith(`${normalizedRoot}/`);
}

function isFilePathWithin(path: string, folderPath: string): boolean {
  const normalizedPath = normalizeFilePath(path);
  const normalizedFolder = normalizeFolderPath(folderPath);
  return normalizedPath.startsWith(`${normalizedFolder}/`);
}

function withPathPrefix(path: string, fromPrefix: string, toPrefix: string): string {
  const normalizedFrom = normalizeFolderPath(fromPrefix);
  const normalizedTo = normalizeFolderPath(toPrefix);
  if (path === normalizedFrom) return normalizedTo;
  if (!path.startsWith(`${normalizedFrom}/`)) return path;
  return `${normalizedTo}${path.slice(normalizedFrom.length)}`;
}

function splitFilename(name: string): { stem: string; ext: string } {
  const normalized = normalizeSegment(name);
  if (!normalized.includes(".")) return { stem: normalized, ext: "" };
  const index = normalized.lastIndexOf(".");
  const stem = normalized.slice(0, index) || "untitled";
  const ext = normalized.slice(index);
  return { stem, ext };
}

function fileExistsAtPath(state: VirtualWorkspaceState, path: string, excludeFileId?: string): boolean {
  const normalized = normalizeFilePath(path);
  const existing = state.fileIdByPath.get(normalized);
  if (!existing) return false;
  if (excludeFileId && existing === excludeFileId) return false;
  return true;
}

function folderExistsAtPath(state: VirtualWorkspaceState, path: string, excludeFolderPath?: string): boolean {
  const normalized = normalizeFolderPath(path);
  if (!state.folders.has(normalized)) return false;
  if (excludeFolderPath && normalized === normalizeFolderPath(excludeFolderPath)) return false;
  return true;
}

function resolveUniqueFilePath(
  state: VirtualWorkspaceState,
  parentPath: string,
  filename: string,
  mode: "copy" | "create" | "move" | "rename",
  excludeFileId?: string,
): string {
  const parent = normalizeFolderPath(parentPath);
  const parsed = splitFilename(filename);
  const stem = parsed.stem || "untitled";
  const ext = parsed.ext || ".hlsl";
  const candidate = normalizeFilePath(`${parent}/${stem}${ext}`);
  if (!fileExistsAtPath(state, candidate, excludeFileId)) return candidate;

  if (mode === "copy") {
    const copyBase = `${stem}_copy`;
    const first = normalizeFilePath(`${parent}/${copyBase}${ext}`);
    if (!fileExistsAtPath(state, first, excludeFileId)) return first;
    for (let i = 2; i <= 9999; i += 1) {
      const next = normalizeFilePath(`${parent}/${copyBase}_${i}${ext}`);
      if (!fileExistsAtPath(state, next, excludeFileId)) return next;
    }
  }

  for (let i = 1; i <= 9999; i += 1) {
    const next = normalizeFilePath(`${parent}/${stem}_${i}${ext}`);
    if (!fileExistsAtPath(state, next, excludeFileId)) return next;
  }
  return normalizeFilePath(`${parent}/${stem}_${Date.now()}${ext}`);
}

function resolveUniqueFolderPath(
  state: VirtualWorkspaceState,
  parentPath: string,
  folderName: string,
  mode: "copy" | "move" | "rename",
  excludeFolderPath?: string,
): string {
  const parent = normalizeFolderPath(parentPath);
  const base = normalizeSegment(folderName) || "folder";
  const candidate = normalizeFolderPath(`${parent}/${base}`);
  if (!folderExistsAtPath(state, candidate, excludeFolderPath)) return candidate;

  if (mode === "copy") {
    const copyBase = `${base}_copy`;
    const first = normalizeFolderPath(`${parent}/${copyBase}`);
    if (!folderExistsAtPath(state, first, excludeFolderPath)) return first;
    for (let i = 2; i <= 9999; i += 1) {
      const next = normalizeFolderPath(`${parent}/${copyBase}_${i}`);
      if (!folderExistsAtPath(state, next, excludeFolderPath)) return next;
    }
  }

  for (let i = 1; i <= 9999; i += 1) {
    const next = normalizeFolderPath(`${parent}/${base}_${i}`);
    if (!folderExistsAtPath(state, next, excludeFolderPath)) return next;
  }
  return normalizeFolderPath(`${parent}/${base}_${Date.now()}`);
}

function createFileRecord(state: VirtualWorkspaceState, path: string, source: string): VirtualWorkspaceFile {
  const normalizedPath = normalizeFilePath(path);
  const file: VirtualWorkspaceFile = {
    fileId: toVirtualFileId(normalizedPath),
    path: normalizedPath,
    language: resolveVirtualLanguage(normalizedPath),
    source: String(source || ""),
  };
  ensureFolderAncestors(state, fileParentPath(normalizedPath));
  state.filesById.set(file.fileId, file);
  state.fileIdByPath.set(file.path, file.fileId);
  return file;
}

function remapFolderTree(
  state: VirtualWorkspaceState,
  sourceFolderPath: string,
  targetFolderPath: string,
): VirtualWorkspaceFileRemap[] {
  const source = normalizeFolderPath(sourceFolderPath);
  const target = normalizeFolderPath(targetFolderPath);
  const updatedFiles: VirtualWorkspaceFileRemap[] = [];

  const folderList = [...state.folders].filter((folder) => isFolderPathWithin(folder, source))
    .sort((a, b) => a.length - b.length);
  const nextFolders = new Set<string>();
  for (const folder of state.folders) {
    if (!isFolderPathWithin(folder, source)) nextFolders.add(folder);
  }
  for (const folder of folderList) {
    nextFolders.add(withPathPrefix(folder, source, target));
  }
  state.folders = nextFolders;

  const nextCollapsed = new Set<string>();
  for (const folder of state.collapsedFolderPaths) {
    if (!isFolderPathWithin(folder, source)) {
      nextCollapsed.add(folder);
      continue;
    }
    const mapped = withPathPrefix(folder, source, target);
    if (mapped !== state.rootPath) nextCollapsed.add(mapped);
  }
  state.collapsedFolderPaths = nextCollapsed;

  const sourceFiles = [...state.filesById.values()].filter((file) => isFilePathWithin(file.path, source));
  for (const file of sourceFiles) {
    const previousFileId = file.fileId;
    const previousPath = file.path;
    state.filesById.delete(previousFileId);
    state.fileIdByPath.delete(previousPath);

    const nextPath = withPathPrefix(previousPath, source, target);
    file.path = normalizeFilePath(nextPath);
    file.fileId = toVirtualFileId(file.path);
    file.language = resolveVirtualLanguage(file.path);

    state.filesById.set(file.fileId, file);
    state.fileIdByPath.set(file.path, file.fileId);
    updatedFiles.push({ previousFileId, previousPath, file });
  }

  if (isFolderPathWithin(state.selectedFolderPath, source)) {
    state.selectedFolderPath = withPathPrefix(state.selectedFolderPath, source, target);
  }
  if (!state.folders.has(state.selectedFolderPath)) {
    state.selectedFolderPath = state.rootPath;
  }

  return updatedFiles;
}

export function isVirtualFileId(fileId: string): boolean {
  return String(fileId || "").startsWith(VIRTUAL_FILE_ID_PREFIX);
}

export function getVirtualFilePathFromId(fileId: string): string | null {
  if (!isVirtualFileId(fileId)) return null;
  const raw = String(fileId).slice(VIRTUAL_FILE_ID_PREFIX.length);
  return normalizeFilePath(raw);
}

/** An empty workspace collection, not connected to any storage (see `loadVirtualWorkspaceState`). */
export function createInitialVirtualWorkspaceState(versionDir: string): VirtualWorkspaceState {
  return buildEmptyState(`shader-viewer-v2.virtual-workspace:${String(versionDir || "")}`);
}

function hydrateStateFromStoreContents(state: VirtualWorkspaceState, contents: WorkspaceStoreContents): void {
  const snapshots = new Map<string, VirtualWorkspaceSnapshot>();
  for (const stored of contents.workspaces) {
    if (snapshots.has(stored.id)) continue;
    snapshots.set(stored.id, normalizeWorkspaceSnapshot({
      workspaceId: stored.id,
      name: normalizeWorkspaceName(stored.name),
      updatedAt: buildWorkspaceUpdatedAt(stored.updatedAt),
      lastOpenFileId: stored.lastOpenFileId,
      rootPath: stored.rootPath,
      selectedFolderPath: stored.selectedFolderPath,
      folders: stored.folders,
      collapsedFolderPaths: stored.collapsedFolderPaths,
      files: stored.files,
    }));
  }
  const active = snapshots.get(String(contents.activeWorkspaceId || "")) || snapshots.values().next().value;
  if (!active) return;
  state.workspaceSnapshotsById = snapshots;
  hydrateStateFromWorkspaceSnapshot(state, active);
}

// W5·W6 (2026-12-02): the store connected to a loaded workspace state, and
// what that store holds as far as this tab knows, so a save sends only what
// changed. Kept beside the state rather than in it: the state is plain data
// that tests and the analyzer handle without any storage.
type SavedWorkspace = { meta: string; files: Map<string, string> };
type WorkspacePersistence = {
  store: WorkspaceStore;
  /** Load failed: nothing was read, so nothing may be written over it. */
  readOnly: boolean;
  saved: Map<string, SavedWorkspace>;
  savedActiveWorkspaceId: string | null;
  /** The last save failed, so what the store holds is unknown: write it all again. */
  needsFullWrite: boolean;
  backedUp: number;
  queue: Promise<unknown>;
};
const persistenceByState = new WeakMap<VirtualWorkspaceState, WorkspacePersistence>();

function toStoredWorkspaceMeta(snapshot: VirtualWorkspaceSnapshot): StoredWorkspaceMeta {
  return {
    id: snapshot.workspaceId,
    name: snapshot.name,
    updatedAt: snapshot.updatedAt,
    lastOpenFileId: snapshot.lastOpenFileId,
    rootPath: snapshot.rootPath,
    selectedFolderPath: snapshot.selectedFolderPath,
    folders: snapshot.folders,
    collapsedFolderPaths: snapshot.collapsedFolderPaths,
  };
}

function savedFromStoreContents(contents: WorkspaceStoreContents): Map<string, SavedWorkspace> {
  const saved = new Map<string, SavedWorkspace>();
  for (const { files, ...meta } of contents.workspaces) {
    saved.set(meta.id, {
      meta: storedWorkspaceMetaKey(meta),
      files: new Map(files.map((file) => [file.path, file.source])),
    });
  }
  return saved;
}

/**
 * Reads the saved workspaces into a new state and connects it to its store;
 * later `persistVirtualWorkspaceState` calls save there. Runs before the first
 * analysis, so includes between workspace files resolve from the start.
 */
export async function loadVirtualWorkspaceState(
  versionDir: string,
  openStore: (storageKey: string) => Promise<WorkspaceStore> = openWorkspaceStore,
): Promise<VirtualWorkspaceState> {
  const state = createInitialVirtualWorkspaceState(versionDir);
  const persistence: WorkspacePersistence = {
    store: createMemoryWorkspaceStore(),
    readOnly: false,
    saved: new Map(),
    savedActiveWorkspaceId: null,
    needsFullWrite: false,
    backedUp: 0,
    queue: Promise.resolve(),
  };
  try {
    persistence.store = await openStore(state.storageKey);
    const loaded = await persistence.store.load();
    hydrateStateFromStoreContents(state, loaded);
    persistence.saved = savedFromStoreContents(loaded);
    persistence.savedActiveWorkspaceId = loaded.activeWorkspaceId;
    persistence.backedUp = loaded.backedUp;
  } catch {
    persistence.readOnly = true;
  }
  persistenceByState.set(state, persistence);
  return state;
}

function buildStoreChange(persistence: WorkspacePersistence, state: VirtualWorkspaceState): WorkspaceStoreChange | null {
  const full = persistence.needsFullWrite;
  const change: WorkspaceStoreChange = {
    replaceAll: full,
    activeWorkspaceId: state.activeWorkspaceId,
    putWorkspaces: [],
    deleteWorkspaceIds: [],
    putFiles: [],
    deleteFiles: [],
  };
  const next = new Map<string, SavedWorkspace>();
  for (const snapshot of state.workspaceSnapshotsById.values()) {
    const workspaceId = snapshot.workspaceId;
    const meta = toStoredWorkspaceMeta(snapshot);
    const saved = full ? undefined : persistence.saved.get(workspaceId);
    const metaKey = storedWorkspaceMetaKey(meta);
    if (saved?.meta !== metaKey) change.putWorkspaces.push(meta);
    const files = new Map<string, string>();
    for (const { path, source } of snapshot.files) {
      files.set(path, source);
      if (saved?.files.get(path) !== source) change.putFiles.push({ workspaceId, path, source });
    }
    for (const path of saved?.files.keys() ?? []) {
      if (!files.has(path)) change.deleteFiles.push({ workspaceId, path });
    }
    next.set(workspaceId, { meta: metaKey, files });
  }
  if (!full) {
    for (const workspaceId of persistence.saved.keys()) {
      if (!next.has(workspaceId)) change.deleteWorkspaceIds.push(workspaceId);
    }
  }
  const unchanged = !full
    && persistence.savedActiveWorkspaceId === state.activeWorkspaceId
    && change.putWorkspaces.length === 0
    && change.deleteWorkspaceIds.length === 0
    && change.putFiles.length === 0
    && change.deleteFiles.length === 0;
  persistence.saved = next;
  persistence.savedActiveWorkspaceId = state.activeWorkspaceId;
  persistence.needsFullWrite = false;
  return unchanged ? null : change;
}

export function resetVirtualWorkspaceState(state: VirtualWorkspaceState): void {
  const next = buildEmptyWorkspaceSnapshot(state.activeWorkspaceId, state.activeWorkspaceName);
  hydrateStateFromWorkspaceSnapshot(state, next);
}

/**
 * Saves what changed since the last save, in the background and in order.
 * The result reaches `onVirtualWorkspaceSaveResult`. A state that was not
 * loaded from a store (tests, embeds) is only updated in memory.
 */
export function persistVirtualWorkspaceState(state: VirtualWorkspaceState): void {
  const activeSnapshot = serializeActiveWorkspaceSnapshot(state);
  state.workspaceSnapshotsById.set(activeSnapshot.workspaceId, activeSnapshot);
  const persistence = persistenceByState.get(state);
  if (!persistence) return;
  if (persistence.readOnly) {
    reportSaveResult(false);
    return;
  }
  const change = buildStoreChange(persistence, state);
  if (!change) return;
  persistence.queue = persistence.queue
    .then(() => persistence.store.commit(change))
    .then(
      () => reportSaveResult(true),
      () => {
        persistence.needsFullWrite = true;
        return reportSaveResult(false);
      },
    );
}

/** Resolves when every save started so far has finished. */
export async function flushVirtualWorkspaceSaves(state: VirtualWorkspaceState): Promise<void> {
  await persistenceByState.get(state)?.queue;
}

/** Entries the last load could not read and copied to a backup instead. */
export function countVirtualWorkspaceBackupsFromLoad(state: VirtualWorkspaceState): number {
  return persistenceByState.get(state)?.backedUp ?? 0;
}

export async function listVirtualWorkspaceBackups(state: VirtualWorkspaceState): Promise<WorkspaceStoreBackup[]> {
  return (await persistenceByState.get(state)?.store.listBackups()) ?? [];
}

export function listVirtualWorkspaceSummaries(state: VirtualWorkspaceState): VirtualWorkspaceSummary[] {
  const activeWorkspaceId = state.activeWorkspaceId;
  return [...state.workspaceSnapshotsById.values()]
    .map((snapshot) => buildWorkspaceSummary(snapshot))
    .sort((a, b) => {
      if (a.workspaceId === activeWorkspaceId && b.workspaceId !== activeWorkspaceId) return -1;
      if (b.workspaceId === activeWorkspaceId && a.workspaceId !== activeWorkspaceId) return 1;
      return a.name.localeCompare(b.name);
    });
}

export function setVirtualWorkspaceLastOpenFileId(state: VirtualWorkspaceState, fileId: string | null): void {
  state.lastOpenFileId = fileId && state.filesById.has(fileId) ? fileId : null;
}

export function createNamedVirtualWorkspace(state: VirtualWorkspaceState, name: string): VirtualWorkspaceSummary {
  state.workspaceSnapshotsById.set(state.activeWorkspaceId, serializeActiveWorkspaceSnapshot(state));
  const workspaceId = createWorkspaceId();
  const snapshot = buildEmptyWorkspaceSnapshot(workspaceId, normalizeWorkspaceName(name));
  state.workspaceSnapshotsById.set(workspaceId, snapshot);
  hydrateStateFromWorkspaceSnapshot(state, snapshot);
  return buildWorkspaceSummary(snapshot);
}

// Where shared contents open (W1, 2026-12-02): never over the user's work. An
// empty active workspace takes them; a workspace with exactly these files is
// switched to (the same link opened again); otherwise a new workspace is made.
export function openVirtualWorkspaceForSharedFiles(
  state: VirtualWorkspaceState,
  files: Array<{ path: string; source: string }>,
  baseName: string,
): { workspaceId: string; name: string; outcome: "empty-active" | "same-content" | "created" } {
  state.workspaceSnapshotsById.set(state.activeWorkspaceId, serializeActiveWorkspaceSnapshot(state));
  if (state.filesById.size === 0) {
    return { workspaceId: state.activeWorkspaceId, name: state.activeWorkspaceName, outcome: "empty-active" };
  }
  const key = (list: Array<{ path: string; source: string }>) => JSON.stringify(
    list.map((file) => [normalizeFilePath(file.path), String(file.source ?? "")]).sort((a, b) => a[0].localeCompare(b[0])),
  );
  const wanted = key(files);
  for (const snapshot of state.workspaceSnapshotsById.values()) {
    if (key(snapshot.files) !== wanted) continue;
    hydrateStateFromWorkspaceSnapshot(state, snapshot);
    return { workspaceId: snapshot.workspaceId, name: snapshot.name, outcome: "same-content" };
  }
  const taken = new Set([...state.workspaceSnapshotsById.values()].map((snapshot) => snapshot.name.trim().toLowerCase()));
  const base = normalizeWorkspaceName(baseName);
  let name = base;
  for (let n = 2; taken.has(name.toLowerCase()); n += 1) name = `${base} (${n})`;
  const created = createNamedVirtualWorkspace(state, name);
  return { workspaceId: created.workspaceId, name: created.name, outcome: "created" };
}

export function renameVirtualWorkspace(
  state: VirtualWorkspaceState,
  workspaceId: string,
  rawName: string,
): { ok: true; workspace: VirtualWorkspaceSummary } | { ok: false; reason: string } {
  const normalizedId = String(workspaceId || "").trim();
  const snapshot = state.workspaceSnapshotsById.get(normalizedId);
  if (!snapshot) return { ok: false, reason: "Workspace does not exist." };

  const name = normalizeWorkspaceNameInput(rawName);
  if (!name) return { ok: false, reason: "Workspace name is empty." };

  const lower = name.toLowerCase();
  for (const summary of listVirtualWorkspaceSummaries(state)) {
    if (summary.workspaceId === normalizedId) continue;
    if (summary.name.trim().toLowerCase() === lower) {
      return { ok: false, reason: "Workspace name already exists." };
    }
  }

  if (normalizedId === state.activeWorkspaceId) {
    state.activeWorkspaceName = name;
    const activeSnapshot = serializeActiveWorkspaceSnapshot(state);
    state.workspaceSnapshotsById.set(normalizedId, activeSnapshot);
    return { ok: true, workspace: buildWorkspaceSummary(activeSnapshot) };
  }

  const updatedSnapshot = { ...snapshot, name, updatedAt: new Date().toISOString() };
  state.workspaceSnapshotsById.set(normalizedId, updatedSnapshot);
  return { ok: true, workspace: buildWorkspaceSummary(updatedSnapshot) };
}

export function deleteVirtualWorkspace(
  state: VirtualWorkspaceState,
  workspaceId: string,
): { ok: true; removedWorkspace: VirtualWorkspaceSummary; nextWorkspaceId: string | null } | { ok: false; reason: string } {
  const normalizedId = String(workspaceId || "").trim();
  const snapshot = state.workspaceSnapshotsById.get(normalizedId);
  if (!snapshot) return { ok: false, reason: "Workspace does not exist." };
  if (state.workspaceSnapshotsById.size <= 1) {
    return { ok: false, reason: "At least one workspace must remain." };
  }

  const removedWorkspace = buildWorkspaceSummary(snapshot);
  state.workspaceSnapshotsById.delete(normalizedId);

  if (normalizedId !== state.activeWorkspaceId) {
    return { ok: true, removedWorkspace, nextWorkspaceId: null };
  }

  const nextSnapshot = [...state.workspaceSnapshotsById.values()]
    .slice()
    .sort((a, b) => {
      const nameCompare = a.name.localeCompare(b.name);
      if (nameCompare !== 0) return nameCompare;
      return a.workspaceId.localeCompare(b.workspaceId);
    })[0];
  if (!nextSnapshot) {
    state.workspaceSnapshotsById.set(normalizedId, snapshot);
    return { ok: false, reason: "Workspace selection failed." };
  }

  hydrateStateFromWorkspaceSnapshot(state, nextSnapshot);
  return { ok: true, removedWorkspace, nextWorkspaceId: nextSnapshot.workspaceId };
}

export function switchVirtualWorkspace(
  state: VirtualWorkspaceState,
  workspaceId: string,
): VirtualWorkspaceSummary | null {
  state.workspaceSnapshotsById.set(state.activeWorkspaceId, serializeActiveWorkspaceSnapshot(state));
  const snapshot = state.workspaceSnapshotsById.get(String(workspaceId || "").trim());
  if (!snapshot) return null;
  hydrateStateFromWorkspaceSnapshot(state, snapshot);
  return buildWorkspaceSummary(snapshot);
}

export function listVirtualWorkspaceFolders(state: VirtualWorkspaceState): string[] {
  return [...state.folders].sort((a, b) => a.localeCompare(b));
}

export function listVirtualWorkspaceFiles(state: VirtualWorkspaceState): VirtualWorkspaceFile[] {
  return [...state.filesById.values()].sort((a, b) => a.path.localeCompare(b.path));
}

export function getVirtualFileById(state: VirtualWorkspaceState, fileId: string): VirtualWorkspaceFile | null {
  return state.filesById.get(fileId) || null;
}

export function getVirtualFileByPath(state: VirtualWorkspaceState, path: string): VirtualWorkspaceFile | null {
  const normalized = normalizeFilePath(path);
  const fileId = state.fileIdByPath.get(normalized);
  if (!fileId) return null;
  return state.filesById.get(fileId) || null;
}

export function selectVirtualWorkspaceFolder(state: VirtualWorkspaceState, path: string): string {
  const normalized = normalizeFolderPath(path);
  state.selectedFolderPath = state.folders.has(normalized) ? normalized : state.rootPath;
  return state.selectedFolderPath;
}

export function toggleVirtualWorkspaceFolderCollapsed(state: VirtualWorkspaceState, path: string): boolean {
  const normalized = normalizeFolderPath(path);
  if (normalized === state.rootPath) return false;
  if (!state.folders.has(normalized)) return false;
  if (state.collapsedFolderPaths.has(normalized)) {
    state.collapsedFolderPaths.delete(normalized);
    return false;
  }
  state.collapsedFolderPaths.add(normalized);
  return true;
}

export function isVirtualWorkspaceFolderCollapsed(state: VirtualWorkspaceState, path: string): boolean {
  const normalized = normalizeFolderPath(path);
  if (normalized === state.rootPath) return false;
  return state.collapsedFolderPaths.has(normalized);
}

export function createVirtualFolder(
  state: VirtualWorkspaceState,
  parentPath: string,
  rawFolderName: string,
): { ok: true; folderPath: string } | { ok: false; reason: string } {
  const name = normalizeSegment(rawFolderName);
  if (!name) return { ok: false, reason: "Folder name is empty." };
  const parent = normalizeFolderPath(parentPath || state.selectedFolderPath || state.rootPath);
  if (!state.folders.has(parent)) return { ok: false, reason: "Parent folder does not exist." };
  const folderPath = normalizeFolderPath(`${parent}/${name}`);
  if (state.folders.has(folderPath)) return { ok: false, reason: "Folder already exists." };
  ensureFolderAncestors(state, folderPath);
  state.selectedFolderPath = folderPath;
  return { ok: true, folderPath };
}

export function renameVirtualFolder(
  state: VirtualWorkspaceState,
  folderPath: string,
  rawFolderName: string,
): { ok: true; folderPath: string; previousFolderPath: string; fileRemaps: VirtualWorkspaceFileRemap[] } | { ok: false; reason: string } {
  const source = normalizeFolderPath(folderPath);
  if (source === state.rootPath) return { ok: false, reason: "Workspace root cannot be renamed." };
  if (!state.folders.has(source)) return { ok: false, reason: "Folder does not exist." };
  const parent = folderParentPath(source);
  if (!parent) return { ok: false, reason: "Folder parent is invalid." };
  const name = normalizeSegment(rawFolderName);
  if (!name) return { ok: false, reason: "Folder name is empty." };
  const target = resolveUniqueFolderPath(state, parent, name, "rename", source);
  const fileRemaps = remapFolderTree(state, source, target);
  state.selectedFolderPath = target;
  return { ok: true, folderPath: target, previousFolderPath: source, fileRemaps };
}

export function moveVirtualFolder(
  state: VirtualWorkspaceState,
  folderPath: string,
  targetParentPath: string,
): { ok: true; folderPath: string; previousFolderPath: string; fileRemaps: VirtualWorkspaceFileRemap[] } | { ok: false; reason: string } {
  const source = normalizeFolderPath(folderPath);
  if (source === state.rootPath) return { ok: false, reason: "Workspace root cannot be moved." };
  if (!state.folders.has(source)) return { ok: false, reason: "Folder does not exist." };
  const targetParent = normalizeFolderPath(targetParentPath || state.rootPath);
  if (!state.folders.has(targetParent)) return { ok: false, reason: "Target folder does not exist." };
  if (isFolderPathWithin(targetParent, source)) return { ok: false, reason: "Cannot move folder into itself." };
  const name = getVirtualFolderDisplayName(source);
  const target = resolveUniqueFolderPath(state, targetParent, name, "move", source);
  const fileRemaps = remapFolderTree(state, source, target);
  state.selectedFolderPath = target;
  return { ok: true, folderPath: target, previousFolderPath: source, fileRemaps };
}

export function copyVirtualFolder(
  state: VirtualWorkspaceState,
  folderPath: string,
  targetParentPath: string,
): { ok: true; folderPath: string; files: VirtualWorkspaceFile[] } | { ok: false; reason: string } {
  const source = normalizeFolderPath(folderPath);
  if (!state.folders.has(source)) return { ok: false, reason: "Folder does not exist." };
  const targetParent = normalizeFolderPath(targetParentPath || state.rootPath);
  if (!state.folders.has(targetParent)) return { ok: false, reason: "Target folder does not exist." };

  const folderName = getVirtualFolderDisplayName(source);
  const rootTarget = resolveUniqueFolderPath(state, targetParent, folderName, "copy");
  const sourceFolders = [...state.folders].filter((folder) => isFolderPathWithin(folder, source)).sort((a, b) => a.length - b.length);
  const sourceFiles = [...state.filesById.values()].filter((file) => isFilePathWithin(file.path, source));

  for (const folder of sourceFolders) {
    const mapped = withPathPrefix(folder, source, rootTarget);
    ensureFolderAncestors(state, mapped);
  }

  const createdFiles: VirtualWorkspaceFile[] = [];
  for (const file of sourceFiles) {
    const mappedPath = withPathPrefix(file.path, source, rootTarget);
    const created = createFileRecord(state, mappedPath, file.source);
    createdFiles.push(created);
  }
  state.selectedFolderPath = rootTarget;
  return { ok: true, folderPath: rootTarget, files: createdFiles };
}

export function deleteVirtualFolder(
  state: VirtualWorkspaceState,
  folderPath: string,
): { ok: true; removedFileIds: string[] } | { ok: false; reason: string } {
  const source = normalizeFolderPath(folderPath);
  if (source === state.rootPath) return { ok: false, reason: "Workspace root cannot be deleted." };
  if (!state.folders.has(source)) return { ok: false, reason: "Folder does not exist." };

  const removedFileIds: string[] = [];
  for (const file of [...state.filesById.values()]) {
    if (!isFilePathWithin(file.path, source)) continue;
    state.filesById.delete(file.fileId);
    state.fileIdByPath.delete(file.path);
    removedFileIds.push(file.fileId);
  }

  for (const folder of [...state.folders]) {
    if (isFolderPathWithin(folder, source)) {
      state.folders.delete(folder);
    }
  }
  for (const folder of [...state.collapsedFolderPaths]) {
    if (isFolderPathWithin(folder, source)) {
      state.collapsedFolderPaths.delete(folder);
    }
  }

  const fallback = folderParentPath(source) || state.rootPath;
  if (isFolderPathWithin(state.selectedFolderPath, source) || !state.folders.has(state.selectedFolderPath)) {
    state.selectedFolderPath = state.folders.has(fallback) ? fallback : state.rootPath;
  }

  return { ok: true, removedFileIds };
}

export function createVirtualFile(
  state: VirtualWorkspaceState,
  parentPath: string,
  rawFileName: string,
  initialSource = "",
): { ok: true; file: VirtualWorkspaceFile } | { ok: false; reason: string } {
  const rawName = String(rawFileName || "").trim();
  const baseName = normalizeSegment(rawName);
  if (!baseName) return { ok: false, reason: "File name is empty." };
  const parent = normalizeFolderPath(parentPath || state.selectedFolderPath || state.rootPath);
  if (!state.folders.has(parent)) return { ok: false, reason: "Parent folder does not exist." };
  const fullPath = resolveUniqueFilePath(state, parent, baseName, "create");
  const file = createFileRecord(state, fullPath, initialSource);
  return { ok: true, file };
}

export function renameVirtualFile(
  state: VirtualWorkspaceState,
  fileId: string,
  rawFileName: string,
): { ok: true; file: VirtualWorkspaceFile; previousFileId: string; previousPath: string } | { ok: false; reason: string } {
  const file = state.filesById.get(fileId);
  if (!file) return { ok: false, reason: "File does not exist." };
  const parent = fileParentPath(file.path);
  const targetPath = resolveUniqueFilePath(state, parent, rawFileName, "rename", file.fileId);
  const previousFileId = file.fileId;
  const previousPath = file.path;

  state.filesById.delete(previousFileId);
  state.fileIdByPath.delete(previousPath);

  file.path = targetPath;
  file.fileId = toVirtualFileId(targetPath);
  file.language = resolveVirtualLanguage(targetPath);
  state.filesById.set(file.fileId, file);
  state.fileIdByPath.set(file.path, file.fileId);
  return { ok: true, file, previousFileId, previousPath };
}

export function moveVirtualFile(
  state: VirtualWorkspaceState,
  fileId: string,
  targetParentPath: string,
): { ok: true; file: VirtualWorkspaceFile; previousFileId: string; previousPath: string } | { ok: false; reason: string } {
  const file = state.filesById.get(fileId);
  if (!file) return { ok: false, reason: "File does not exist." };
  const targetParent = normalizeFolderPath(targetParentPath || state.rootPath);
  if (!state.folders.has(targetParent)) return { ok: false, reason: "Target folder does not exist." };
  const filename = getVirtualFileDisplayName(file.path);
  const targetPath = resolveUniqueFilePath(state, targetParent, filename, "move", file.fileId);
  const previousFileId = file.fileId;
  const previousPath = file.path;

  state.filesById.delete(previousFileId);
  state.fileIdByPath.delete(previousPath);

  file.path = targetPath;
  file.fileId = toVirtualFileId(targetPath);
  file.language = resolveVirtualLanguage(targetPath);
  state.filesById.set(file.fileId, file);
  state.fileIdByPath.set(file.path, file.fileId);
  return { ok: true, file, previousFileId, previousPath };
}

export function copyVirtualFile(
  state: VirtualWorkspaceState,
  fileId: string,
  targetParentPath: string,
): { ok: true; file: VirtualWorkspaceFile } | { ok: false; reason: string } {
  const source = state.filesById.get(fileId);
  if (!source) return { ok: false, reason: "File does not exist." };
  const targetParent = normalizeFolderPath(targetParentPath || state.rootPath);
  if (!state.folders.has(targetParent)) return { ok: false, reason: "Target folder does not exist." };
  const filename = getVirtualFileDisplayName(source.path);
  const targetPath = resolveUniqueFilePath(state, targetParent, filename, "copy");
  const file = createFileRecord(state, targetPath, source.source);
  return { ok: true, file };
}

export function deleteVirtualFile(
  state: VirtualWorkspaceState,
  fileId: string,
): { ok: true; fileId: string } | { ok: false; reason: string } {
  const file = state.filesById.get(fileId);
  if (!file) return { ok: false, reason: "File does not exist." };
  state.filesById.delete(fileId);
  state.fileIdByPath.delete(file.path);
  return { ok: true, fileId };
}

export function updateVirtualFileSource(state: VirtualWorkspaceState, fileId: string, source: string): void {
  const file = state.filesById.get(fileId);
  if (!file) return;
  file.source = String(source || "");
}

export function getVirtualFileDisplayName(path: string): string {
  const normalized = normalizeFilePath(path);
  const index = normalized.lastIndexOf("/");
  return index >= 0 ? normalized.slice(index + 1) : normalized;
}

export function getVirtualFileParentPath(path: string): string {
  return fileParentPath(path);
}

export function getVirtualFolderDisplayName(path: string): string {
  const normalized = normalizeFolderPath(path);
  if (normalized === VIRTUAL_WORKSPACE_ROOT_PATH) return VIRTUAL_WORKSPACE_ROOT_PATH;
  const index = normalized.lastIndexOf("/");
  return index >= 0 ? normalized.slice(index + 1) : normalized;
}

export function getVirtualFolderParentPath(path: string): string | null {
  return folderParentPath(path);
}

export function listVirtualWorkspaceSupportedExtensions(): string[] {
  return [...VIRTUAL_WORKSPACE_ALLOWED_EXTENSIONS].sort((a, b) => a.localeCompare(b));
}

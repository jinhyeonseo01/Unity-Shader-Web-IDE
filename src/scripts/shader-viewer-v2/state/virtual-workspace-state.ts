export const VIRTUAL_WORKSPACE_ROOT_PATH = "Assets";
const VIRTUAL_FILE_ID_PREFIX = "virtual:";
const VIRTUAL_WORKSPACE_STORAGE_VERSION = 2;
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

export type VirtualWorkspaceState = {
  storageKey: string;
  rootPath: string;
  selectedFolderPath: string;
  folders: Set<string>;
  collapsedFolderPaths: Set<string>;
  filesById: Map<string, VirtualWorkspaceFile>;
  fileIdByPath: Map<string, string>;
};

type PersistedVirtualWorkspace = {
  version: number;
  rootPath: string;
  selectedFolderPath?: string;
  folders: string[];
  collapsedFolderPaths?: string[];
  files: Array<{ path: string; source: string }>;
};

function safeLocalStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore restricted browser storage failures.
  }
}

function safeLocalStorageRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore restricted browser storage failures.
  }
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
  return lower.endsWith(".shader") || lower.endsWith(".urtshader") ? "shaderlab" : "hlsl";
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

function buildEmptyState(storageKey: string): VirtualWorkspaceState {
  return {
    storageKey,
    rootPath: VIRTUAL_WORKSPACE_ROOT_PATH,
    selectedFolderPath: VIRTUAL_WORKSPACE_ROOT_PATH,
    folders: new Set<string>([VIRTUAL_WORKSPACE_ROOT_PATH]),
    collapsedFolderPaths: new Set<string>(),
    filesById: new Map<string, VirtualWorkspaceFile>(),
    fileIdByPath: new Map<string, string>(),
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
  mode: "copy" | "move" | "rename",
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

export function createInitialVirtualWorkspaceState(versionDir: string): VirtualWorkspaceState {
  const storageKey = `shader-viewer-v2.virtual-workspace:${String(versionDir || "")}`;
  const state = buildEmptyState(storageKey);
  const raw = safeLocalStorageGet(storageKey);
  if (!raw) return state;
  try {
    const parsed = JSON.parse(raw) as PersistedVirtualWorkspace;
    if (!parsed || parsed.version < 1 || parsed.version > VIRTUAL_WORKSPACE_STORAGE_VERSION) return state;
    const rootPath = normalizeFolderPath(parsed.rootPath || VIRTUAL_WORKSPACE_ROOT_PATH);
    state.rootPath = rootPath;
    state.folders = new Set<string>([rootPath]);
    for (const folder of parsed.folders || []) {
      ensureFolderAncestors(state, folder);
    }
    for (const file of parsed.files || []) {
      createFileRecord(state, file.path, file.source);
    }
    state.collapsedFolderPaths = new Set<string>();
    for (const folder of parsed.collapsedFolderPaths || []) {
      const normalized = normalizeFolderPath(folder);
      if (normalized !== state.rootPath && state.folders.has(normalized)) {
        state.collapsedFolderPaths.add(normalized);
      }
    }
    const selected = normalizeFolderPath(parsed.selectedFolderPath || rootPath);
    state.selectedFolderPath = state.folders.has(selected) ? selected : rootPath;
    return state;
  } catch {
    return state;
  }
}

export function resetVirtualWorkspaceState(state: VirtualWorkspaceState): void {
  const next = buildEmptyState(state.storageKey);
  state.rootPath = next.rootPath;
  state.selectedFolderPath = next.selectedFolderPath;
  state.folders = next.folders;
  state.collapsedFolderPaths = next.collapsedFolderPaths;
  state.filesById = next.filesById;
  state.fileIdByPath = next.fileIdByPath;
}

export function clearPersistedVirtualWorkspaceState(storageKey: string): void {
  safeLocalStorageRemove(String(storageKey || ""));
}

export function persistVirtualWorkspaceState(state: VirtualWorkspaceState): void {
  const payload: PersistedVirtualWorkspace = {
    version: VIRTUAL_WORKSPACE_STORAGE_VERSION,
    rootPath: state.rootPath,
    selectedFolderPath: state.selectedFolderPath,
    folders: [...state.folders].sort((a, b) => a.localeCompare(b)),
    collapsedFolderPaths: [...state.collapsedFolderPaths].sort((a, b) => a.localeCompare(b)),
    files: [...state.filesById.values()]
      .map((file) => ({ path: file.path, source: file.source }))
      .sort((a, b) => a.path.localeCompare(b.path)),
  };
  safeLocalStorageSet(state.storageKey, JSON.stringify(payload));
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
  const fullPath = normalizeFilePath(`${parent}/${baseName}`);
  if (state.fileIdByPath.has(fullPath)) return { ok: false, reason: "File already exists." };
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

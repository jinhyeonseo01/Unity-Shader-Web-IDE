import type {
  IncludeEdge,
  Range,
  ViewerFileEntry,
  ViewerFilePayload,
  ViewerManifest,
  ViewerOutlineItem,
  ViewerReference,
  ViewerSymbol,
  ViewerSymbolChunkEntry,
  ViewerSymbolsIndex,
  ViewerSymbolsChunk,
} from "./types";
import { MoreHorizontal } from "lucide";
import { registerShaderLanguages, SHADER_VIEWER_THEME } from "./languages";
import { loadMonacoFromCdn } from "./monaco-cdn";

type MonacoLike = any;
type IconNode = Array<[tag: string, attrs: Record<string, string | number | undefined>]>;

const SVG_NS = "http://www.w3.org/2000/svg";

type ViewerNavigationEntry = {
  fileId: string;
  range: Range;
  symbolId?: string;
  refId?: string;
};

type SemanticHighlightEntry = {
  kind: "function" | "macro" | "struct";
  range: Range;
  isDefinition: boolean;
};

type EditorPosition = {
  lineNumber: number;
  column: number;
};

type SerializedViewerNavigationEntry = {
  fileId: string;
  line: number;
  col: number;
  symbolId?: string;
  refId?: string;
};

type SerializedViewerNavigationSnapshot = {
  current?: SerializedViewerNavigationEntry | null;
  back?: SerializedViewerNavigationEntry[];
  forward?: SerializedViewerNavigationEntry[];
};

type CompactSerializedViewerNavigationEntry = [number, number, number, string?, string?];

type CompactSerializedViewerNavigationSnapshot = {
  v: 2;
  f: string[];
  b?: CompactSerializedViewerNavigationEntry[];
  n?: CompactSerializedViewerNavigationEntry[];
  c?: CompactSerializedViewerNavigationEntry | null;
};

type ViewerNavigationSnapshot = {
  current: ViewerNavigationEntry | null;
  back: ViewerNavigationEntry[];
  forward: ViewerNavigationEntry[];
};

type ViewerRuntimeState = {
  root: HTMLElement;
  shellEl: HTMLElement;
  mainEl: HTMLElement;
  toolbarEl: HTMLElement;
  filesPanelEl: HTMLElement;
  outlinePanelEl: HTMLElement;
  refsPanelEl: HTMLElement;
  filesSplitterEl: HTMLElement;
  outlineSplitterEl: HTMLElement;
  refsSplitterEl: HTMLElement;
  monaco: MonacoLike;
  editor: any;
  manifest: ViewerManifest;
  fileEntriesById: Map<string, ViewerFileEntry>;
  fileCache: Map<string, ViewerFilePayload>;
  fileLoadPromises: Map<string, Promise<ViewerFilePayload>>;
  modelByFileId: Map<string, any>;
  modelLoadPromises: Map<string, Promise<any>>;
  sortedFileEntries: ViewerFileEntry[];
  fileListInitialized: boolean;
  fileListButtonsById: Map<string, HTMLButtonElement>;
  symbolsById: Map<string, ViewerSymbol>;
  symbolsByName: Map<string, ViewerSymbol[]>;
  navigableSymbolsByName: Map<string, ViewerSymbol[]>;
  symbolsByFileId: Map<string, ViewerSymbol[]>;
  includeSymbolsByFileLine: Map<string, Map<number, ViewerSymbol[]>>;
  referencesBySymbolId: Map<string, ViewerReference[]>;
  referencesBySymbolByFileId: Map<string, Map<string, ViewerReference[]>>;
  referenceById: Map<string, ViewerReference>;
  sortedReferencesBySymbolId: Map<string, ViewerReference[]>;
  includeEdgesByFileLine: Map<string, Map<number, IncludeEdge[]>>;
  sortedOutlineByFileId: Map<string, ViewerOutlineItem[]>;
  legacyAnchorToSymbolId: Map<string, string>;
  filesListEl: HTMLElement;
  filesSearchInputEl: HTMLInputElement;
  filesSearchEmptyEl: HTMLElement;
  outlineListEl: HTMLElement;
  refsListEl: HTMLElement;
  statusEl: HTMLElement;
  shortcutsEl: HTMLElement;
  navBackButtonEl: HTMLButtonElement;
  navForwardButtonEl: HTMLButtonElement;
  goDefButtonEl: HTMLButtonElement;
  findRefsButtonEl: HTMLButtonElement;
  shareButtonEl: HTMLButtonElement;
  shareLabelEl: HTMLElement;
  moreButtonEl: HTMLButtonElement;
  moreOverlayEl: HTMLElement;
  morePopoverEl: HTMLElement;
  fullShareButtonEl: HTMLButtonElement;
  fullShareLabelEl: HTMLElement;
  zoomOutButtonEl: HTMLButtonElement;
  zoomInButtonEl: HTMLButtonElement;
  zoomPercentEl: HTMLElement;
  filesToggleButtonEl: HTMLButtonElement;
  outlineToggleButtonEl: HTMLButtonElement;
  goDefContextKey: { set: (value: boolean) => void } | null;
  findRefsContextKey: { set: (value: boolean) => void } | null;
  currentFileId: string;
  activeSymbolId: string | null;
  isFilesCollapsed: boolean;
  isOutlineCollapsed: boolean;
  filesWidth: number;
  outlineWidth: number;
  refsHeight: number;
  codeZoomPercent: number;
  filesCollapsedWidth: number;
  outlineCollapsedWidth: number;
  navBack: ViewerNavigationEntry[];
  navForward: ViewerNavigationEntry[];
  currentNav: ViewerNavigationEntry | null;
  flashDecorationIds: string[];
  refDecorationIds: string[];
  semanticDecorationIds: string[];
  semanticHighlightsByFileId: Map<string, SemanticHighlightEntry[]>;
  hasRenderedReferencesPanel: boolean;
};

type MountedViewerLayout = {
  shellEl: HTMLElement;
  mainEl: HTMLElement;
  toolbarEl: HTMLElement;
  filesPanelEl: HTMLElement;
  outlinePanelEl: HTMLElement;
  refsPanelEl: HTMLElement;
  filesSplitterEl: HTMLElement;
  outlineSplitterEl: HTMLElement;
  refsSplitterEl: HTMLElement;
  filesListEl: HTMLElement;
  filesSearchInputEl: HTMLInputElement;
  filesSearchEmptyEl: HTMLElement;
  outlineListEl: HTMLElement;
  refsListEl: HTMLElement;
  statusEl: HTMLElement;
  shortcutsEl: HTMLElement;
  navBackButtonEl: HTMLButtonElement;
  navForwardButtonEl: HTMLButtonElement;
  goDefButtonEl: HTMLButtonElement;
  findRefsButtonEl: HTMLButtonElement;
  shareButtonEl: HTMLButtonElement;
  shareLabelEl: HTMLElement;
  moreButtonEl: HTMLButtonElement;
  moreOverlayEl: HTMLElement;
  morePopoverEl: HTMLElement;
  fullShareButtonEl: HTMLButtonElement;
  fullShareLabelEl: HTMLElement;
  zoomOutButtonEl: HTMLButtonElement;
  zoomInButtonEl: HTMLButtonElement;
  zoomPercentEl: HTMLElement;
  filesToggleButtonEl: HTMLButtonElement;
  outlineToggleButtonEl: HTMLButtonElement;
  editorEl: HTMLElement;
};

type CachedSymbolIndexEntry = {
  index: ViewerSymbolsIndex;
  cachedAt: number;
};

type ResolvedSymbolChunkContext = {
  symbolCache: Cache | null;
  cachedSymbolIndexEntry: CachedSymbolIndexEntry | null;
  networkSymbolIndex: ViewerSymbolsIndex | null;
  uniqueChunkEntries: ViewerSymbolChunkEntry[];
  activeBuildVersion: string;
};

const SYMBOL_TABLE_CACHE_NAME = "shader-viewer.symbol-table.v1";
const SYMBOL_TABLE_CACHE_TTL_MS = 60 * 60 * 1000;
const SYMBOL_INDEX_CACHE_KEY_PREFIX = "https://shader-viewer.local/symbol-index/";
const SYMBOL_CHUNK_CACHE_KEY_PREFIX = "https://shader-viewer.local/symbol-chunk/";

function canUseCacheApi(): boolean {
  return typeof window !== "undefined" && typeof window.caches !== "undefined";
}

function encodeCacheSegment(value: string): string {
  return encodeURIComponent(String(value || ""));
}

function buildSymbolIndexCacheKey(symbolIndexPath: string): string {
  return `${SYMBOL_INDEX_CACHE_KEY_PREFIX}${encodeCacheSegment(symbolIndexPath)}`;
}

function buildSymbolChunkCacheKey(buildVersion: string, chunkPath: string): string {
  return `${SYMBOL_CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/${encodeCacheSegment(chunkPath)}`;
}

function buildSymbolChunkCachePrefix(buildVersion: string): string {
  return `${SYMBOL_CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/`;
}

function isCacheExpired(cachedAt: number): boolean {
  if (!Number.isFinite(cachedAt) || cachedAt <= 0) {
    return true;
  }
  return Date.now() - cachedAt > SYMBOL_TABLE_CACHE_TTL_MS;
}

function resolveSymbolBuildVersion(
  symbolIndex: ViewerSymbolsIndex | null | undefined,
  fallbackVersionDir: string,
): string {
  const explicit = typeof symbolIndex?.buildVersion === "string" ? symbolIndex.buildVersion.trim() : "";
  if (explicit) return explicit;
  const fromIndex = typeof symbolIndex?.versionDir === "string" ? symbolIndex.versionDir.trim() : "";
  if (fromIndex) return fromIndex;
  return String(fallbackVersionDir || "").trim();
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { credentials: "same-origin", ...(init || {}) });
  if (!response.ok) {
    throw new Error(`failed to fetch: ${path} (${response.status})`);
  }
  return (await response.json()) as T;
}

async function readCachedSymbolIndex(
  cache: Cache,
  symbolIndexPath: string,
): Promise<CachedSymbolIndexEntry | null> {
  const cacheKey = buildSymbolIndexCacheKey(symbolIndexPath);
  const response = await cache.match(cacheKey);
  if (!response) return null;

  const cachedAtRaw = response.headers.get("x-sv-cached-at");
  const cachedAt = cachedAtRaw ? Number(cachedAtRaw) : Number.NaN;
  if (!Number.isFinite(cachedAt)) return null;

  try {
    const index = (await response.json()) as ViewerSymbolsIndex;
    if (!index || !Array.isArray(index.chunks)) return null;
    return { index, cachedAt };
  } catch {
    return null;
  }
}

async function writeCachedSymbolIndex(
  cache: Cache,
  symbolIndexPath: string,
  symbolIndex: ViewerSymbolsIndex,
): Promise<void> {
  const cacheKey = buildSymbolIndexCacheKey(symbolIndexPath);
  const payload = JSON.stringify(symbolIndex);
  const response = new Response(payload, {
    headers: {
      "content-type": "application/json",
      "x-sv-cached-at": String(Date.now()),
    },
  });
  await cache.put(cacheKey, response);
}

async function readCachedSymbolChunk(
  cache: Cache,
  buildVersion: string,
  chunkPath: string,
): Promise<ViewerSymbolsChunk | null> {
  const cacheKey = buildSymbolChunkCacheKey(buildVersion, chunkPath);
  const response = await cache.match(cacheKey);
  if (!response) return null;
  try {
    return (await response.json()) as ViewerSymbolsChunk;
  } catch {
    return null;
  }
}

async function writeCachedSymbolChunk(
  cache: Cache,
  buildVersion: string,
  chunkPath: string,
  chunk: ViewerSymbolsChunk,
): Promise<void> {
  const cacheKey = buildSymbolChunkCacheKey(buildVersion, chunkPath);
  const payload = JSON.stringify(chunk);
  const response = new Response(payload, {
    headers: { "content-type": "application/json" },
  });
  await cache.put(cacheKey, response);
}

async function purgeStaleSymbolCacheEntries(
  cache: Cache,
  activeBuildVersion: string,
  activeSymbolIndexPath: string,
): Promise<void> {
  const keys = await cache.keys();
  const activeIndexKey = buildSymbolIndexCacheKey(activeSymbolIndexPath);
  const activeChunkPrefix = buildSymbolChunkCachePrefix(activeBuildVersion);
  for (const request of keys) {
    const key = request.url;
    if (key === activeIndexKey) continue;
    if (key.startsWith(activeChunkPrefix)) continue;
    if (!key.startsWith(SYMBOL_INDEX_CACHE_KEY_PREFIX) && !key.startsWith(SYMBOL_CHUNK_CACHE_KEY_PREFIX)) {
      continue;
    }
    await cache.delete(request);
  }
}

function dedupeSymbolChunkEntries(entries: ViewerSymbolChunkEntry[]): ViewerSymbolChunkEntry[] {
  const seenChunkPath = new Set<string>();
  return entries.filter((entry) => {
    const key = String(entry.path || "");
    if (!key || seenChunkPath.has(key)) return false;
    seenChunkPath.add(key);
    return true;
  });
}

function resolveSymbolChunkEntries(
  manifest: ViewerManifest,
  networkSymbolIndex: ViewerSymbolsIndex | null,
  cachedSymbolIndexEntry: CachedSymbolIndexEntry | null,
): ViewerSymbolChunkEntry[] {
  const networkChunks = networkSymbolIndex?.chunks;
  if (Array.isArray(networkChunks) && networkChunks.length > 0) {
    return networkChunks;
  }
  const cachedChunks = cachedSymbolIndexEntry?.index?.chunks;
  if (Array.isArray(cachedChunks) && cachedChunks.length > 0) {
    return cachedChunks;
  }
  return manifest.symbolChunks;
}

async function openSymbolTableCache(): Promise<Cache | null> {
  if (!canUseCacheApi()) return null;
  try {
    return await caches.open(SYMBOL_TABLE_CACHE_NAME);
  } catch (error) {
    console.warn(`[shader-viewer] cache api unavailable, fallback to network: ${String(error)}`);
    return null;
  }
}

// Resolve symbol-index from network/cache/manifest fallback and normalize chunk entries.
async function resolveSymbolChunkContext(
  manifest: ViewerManifest,
  symbolIndexPath: string,
): Promise<ResolvedSymbolChunkContext> {
  const symbolCache = await openSymbolTableCache();
  const cachedSymbolIndexEntry = symbolCache ? await readCachedSymbolIndex(symbolCache, symbolIndexPath) : null;

  let networkSymbolIndex: ViewerSymbolsIndex | null = null;
  try {
    networkSymbolIndex = await fetchJson<ViewerSymbolsIndex>(symbolIndexPath, { cache: "no-store" });
  } catch (error) {
    const hasCachedChunks = Boolean(cachedSymbolIndexEntry?.index?.chunks?.length);
    const hasManifestChunks = Boolean(manifest.symbolChunks?.length);
    if (!hasCachedChunks && !hasManifestChunks) {
      throw error;
    }
    if (hasCachedChunks) {
      console.warn(`[shader-viewer] symbol-index fallback to cache: ${String(error)}`);
    } else {
      console.warn(`[shader-viewer] symbol-index fallback to manifest chunks: ${String(error)}`);
    }
  }

  const chunkEntries = resolveSymbolChunkEntries(manifest, networkSymbolIndex, cachedSymbolIndexEntry);
  if (!Array.isArray(chunkEntries) || chunkEntries.length === 0) {
    throw new Error("missing symbols chunk entries");
  }

  const uniqueChunkEntries = dedupeSymbolChunkEntries(chunkEntries);
  if (uniqueChunkEntries.length === 0) {
    throw new Error("missing symbols chunk paths");
  }

  const networkBuildVersion = resolveSymbolBuildVersion(networkSymbolIndex, manifest.versionDir);
  const cachedBuildVersion = resolveSymbolBuildVersion(cachedSymbolIndexEntry?.index, manifest.versionDir);
  const activeBuildVersion =
    networkBuildVersion || cachedBuildVersion || String(manifest.versionDir || "").trim() || "unknown";

  return {
    symbolCache,
    cachedSymbolIndexEntry,
    networkSymbolIndex,
    uniqueChunkEntries,
    activeBuildVersion,
  };
}

// Load symbol chunks with Cache API policy (missing/expired/version-changed => refresh all).
async function loadSymbolChunksWithCache(
  manifest: ViewerManifest,
  symbolIndexPath: string,
  context: ResolvedSymbolChunkContext,
): Promise<ViewerSymbolsChunk[]> {
  const {
    symbolCache,
    cachedSymbolIndexEntry,
    networkSymbolIndex,
    uniqueChunkEntries,
    activeBuildVersion,
  } = context;
  const fetchChunkFromNetwork = (path: string) =>
    fetchJson<ViewerSymbolsChunk>(path, { cache: "no-store" });

  if (!symbolCache) {
    return Promise.all(uniqueChunkEntries.map((entry) => fetchChunkFromNetwork(entry.path)));
  }

  const cache = symbolCache;
  const hasCachedIndex = Boolean(cachedSymbolIndexEntry);
  const cachedExpired = cachedSymbolIndexEntry ? isCacheExpired(cachedSymbolIndexEntry.cachedAt) : true;
  const networkBuildVersion = resolveSymbolBuildVersion(networkSymbolIndex, manifest.versionDir);
  const cachedBuildVersion = resolveSymbolBuildVersion(cachedSymbolIndexEntry?.index, manifest.versionDir);
  const buildVersionChanged =
    hasCachedIndex && Boolean(networkSymbolIndex) ? cachedBuildVersion !== networkBuildVersion : false;
  const shouldRefreshAllChunks = !hasCachedIndex || cachedExpired || buildVersionChanged;

  if (shouldRefreshAllChunks) {
    const refreshedChunks = await Promise.all(
      uniqueChunkEntries.map(async (entry) => {
        const chunk = await fetchChunkFromNetwork(entry.path);
        await writeCachedSymbolChunk(cache, activeBuildVersion, entry.path, chunk);
        return chunk;
      }),
    );
    const indexForCache: ViewerSymbolsIndex =
      networkSymbolIndex ??
      ({
        schemaVersion: manifest.schemaVersion || "1.0.0",
        generatedAt: new Date().toISOString(),
        versionDir: manifest.versionDir,
        buildVersion: activeBuildVersion,
        kind: "shader-viewer-symbol-index",
        chunks: uniqueChunkEntries,
      } satisfies ViewerSymbolsIndex);
    await writeCachedSymbolIndex(cache, symbolIndexPath, {
      ...indexForCache,
      buildVersion: activeBuildVersion,
    });
    await purgeStaleSymbolCacheEntries(cache, activeBuildVersion, symbolIndexPath);
    return refreshedChunks;
  }

  return Promise.all(
    uniqueChunkEntries.map(async (entry) => {
      const cachedChunk = await readCachedSymbolChunk(cache, activeBuildVersion, entry.path);
      if (cachedChunk) {
        return cachedChunk;
      }
      const chunk = await fetchChunkFromNetwork(entry.path);
      await writeCachedSymbolChunk(cache, activeBuildVersion, entry.path, chunk);
      return chunk;
    }),
  );
}

function toMonacoRange(monaco: MonacoLike, range: Range): any {
  return new monaco.Range(range.start.line, range.start.col, range.end.line, range.end.col);
}

function getFileIdFromModel(model: any): string {
  return decodeURIComponent(String(model?.uri?.path || "").replace(/^\//, ""));
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function kindOrder(kind: string): number {
  const order = ["properties", "subshader", "pass", "include", "cbuffer", "struct", "function", "macro"];
  const idx = order.indexOf(kind);
  return idx >= 0 ? idx : 99;
}

function sortByRange(a: { range: Range; kind: string }, b: { range: Range; kind: string }): number {
  if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
  if (a.range.start.col !== b.range.start.col) return a.range.start.col - b.range.start.col;
  return kindOrder(a.kind) - kindOrder(b.kind);
}

function closestSymbolByName(candidates: ViewerSymbol[], fileId: string, line: number): ViewerSymbol | null {
  if (!candidates || candidates.length === 0) return null;
  const sameFile = candidates.filter((symbol) => symbol.fileId === fileId);
  const pool = sameFile.length > 0 ? sameFile : candidates;
  let best = pool[0];
  let bestDistance = Math.abs(best.range.start.line - line);
  for (let idx = 1; idx < pool.length; idx += 1) {
    const candidate = pool[idx];
    const distance = Math.abs(candidate.range.start.line - line);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
      continue;
    }
    if (distance === bestDistance && candidate.symbolId.localeCompare(best.symbolId) < 0) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

function addToListMap<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) {
    list.push(value);
    return;
  }
  map.set(key, [value]);
}

function addToNestedListMap<K1, K2, V>(
  map: Map<K1, Map<K2, V[]>>,
  key1: K1,
  key2: K2,
  value: V,
): void {
  let nested = map.get(key1);
  if (!nested) {
    nested = new Map<K2, V[]>();
    map.set(key1, nested);
  }
  addToListMap(nested, key2, value);
}

function mergeListMap<K, V>(target: Map<K, V[]>, source: Map<K, V[]>): void {
  for (const [key, entries] of source.entries()) {
    const list = target.get(key);
    if (list) {
      list.push(...entries);
      continue;
    }
    target.set(key, [...entries]);
  }
}

function isBuiltinFileId(fileId: string): boolean {
  return fileId === "__builtin__";
}

function isNavigableSymbol(symbol: ViewerSymbol | null | undefined): symbol is ViewerSymbol {
  return !!symbol && !isBuiltinFileId(symbol.fileId);
}

function createSvgElement<K extends keyof SVGElementTagNameMap>(tagName: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tagName);
}

function createLucideIcon(iconNode: IconNode, className: string): SVGSVGElement {
  const iconEl = createSvgElement("svg");
  iconEl.setAttribute("viewBox", "0 0 24 24");
  iconEl.setAttribute("fill", "none");
  iconEl.setAttribute("stroke", "currentColor");
  iconEl.setAttribute("stroke-width", "2");
  iconEl.setAttribute("stroke-linecap", "round");
  iconEl.setAttribute("stroke-linejoin", "round");
  iconEl.setAttribute("aria-hidden", "true");
  iconEl.setAttribute("class", className);
  iconEl.setAttribute("focusable", "false");

  for (const [tagName, attrs] of iconNode) {
    const child = document.createElementNS(SVG_NS, tagName);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined) continue;
      child.setAttribute(name, String(value));
    }
    iconEl.appendChild(child);
  }
  return iconEl;
}

function mountToolbarIcons(root: HTMLElement): void {
  // Keep toolbar icon rendering consistent with the project's lucide icon usage.
  const moreIconHost = root.querySelector<HTMLElement>("[data-sv-more-icon]");
  if (moreIconHost) {
    moreIconHost.replaceChildren(
      createLucideIcon(MoreHorizontal as IconNode, "shader-viewer-more-icon-svg"),
    );
  }
}

const MIN_MAIN_WIDTH_PX = 420;
const MIN_FILES_WIDTH_PX = 208;
const MIN_OUTLINE_WIDTH_PX = 208;
const MIN_REFS_HEIGHT_PX = 120;
const MIN_EDITOR_HEIGHT_PX = 180;
const DEFAULT_FILES_WIDTH_PX = 336;
const DEFAULT_OUTLINE_WIDTH_PX = 272;
const DEFAULT_REFS_HEIGHT_PX = 176;
const FALLBACK_FILES_COLLAPSED_WIDTH_PX = 176;
const FALLBACK_OUTLINE_COLLAPSED_WIDTH_PX = 236;
const DEFAULT_EDITOR_ZOOM_PERCENT = 100;
const MIN_EDITOR_ZOOM_PERCENT = 40;
const MAX_EDITOR_ZOOM_PERCENT = 180;
const EDITOR_ZOOM_STEP_PERCENT = 8;
const DEFAULT_EDITOR_FONT_SIZE_PX = 14;
const MIN_EDITOR_FONT_SIZE_PX = 7;
const EDITOR_ZOOM_STORAGE_KEY = "shader-viewer.editor.zoomPercent";
const NAV_SNAPSHOT_QUERY_PARAM = "svnav";
const MAX_SHARED_NAV_STACK_ENTRIES = 48;
const CALL_ARGUMENT_SCAN_MAX_CHARS = 4096;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalizeEditorZoomPercent(raw: unknown): number {
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(parsed)) {
    return DEFAULT_EDITOR_ZOOM_PERCENT;
  }
  return clamp(Math.round(parsed), MIN_EDITOR_ZOOM_PERCENT, MAX_EDITOR_ZOOM_PERCENT);
}

function loadStoredEditorZoomPercent(): number {
  if (typeof window === "undefined") return DEFAULT_EDITOR_ZOOM_PERCENT;
  try {
    const raw = window.localStorage.getItem(EDITOR_ZOOM_STORAGE_KEY);
    if (!raw) return DEFAULT_EDITOR_ZOOM_PERCENT;
    return normalizeEditorZoomPercent(raw);
  } catch {
    return DEFAULT_EDITOR_ZOOM_PERCENT;
  }
}

function storeEditorZoomPercent(percent: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(EDITOR_ZOOM_STORAGE_KEY, String(percent));
  } catch {
    // Ignore storage errors (private mode or blocked storage).
  }
}

function editorFontSizeFromZoomPercent(percent: number): number {
  return Math.max(
    MIN_EDITOR_FONT_SIZE_PX,
    Math.round((DEFAULT_EDITOR_FONT_SIZE_PX * percent) / DEFAULT_EDITOR_ZOOM_PERCENT),
  );
}

function syncEditorZoomUi(state: ViewerRuntimeState): void {
  if (!state.zoomPercentEl.querySelector(".shader-viewer-zoom-input")) {
    state.zoomPercentEl.textContent = `${state.codeZoomPercent}%`;
  }
  state.zoomOutButtonEl.disabled = state.codeZoomPercent <= MIN_EDITOR_ZOOM_PERCENT;
  state.zoomInButtonEl.disabled = state.codeZoomPercent >= MAX_EDITOR_ZOOM_PERCENT;
}

function parseZoomPercentInput(raw: string): number | null {
  const normalized = raw.trim().replaceAll("%", "");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function startZoomPercentEditing(state: ViewerRuntimeState): void {
  const existingInput = state.zoomPercentEl.querySelector<HTMLInputElement>(".shader-viewer-zoom-input");
  if (existingInput) {
    existingInput.focus();
    existingInput.select();
    return;
  }

  const input = document.createElement("input");
  input.type = "text";
  input.inputMode = "numeric";
  input.pattern = "[0-9]*";
  input.className = "shader-viewer-zoom-input";
  input.value = String(state.codeZoomPercent);
  input.setAttribute("aria-label", "Code zoom percent");

  let done = false;
  const finish = (mode: "commit" | "cancel") => {
    if (done) return;
    done = true;

    const parsed = parseZoomPercentInput(input.value);
    input.remove();
    state.zoomPercentEl.classList.remove("is-editing");
    state.zoomPercentEl.setAttribute("aria-live", "polite");

    if (mode === "commit" && parsed !== null) {
      setEditorZoomPercent(state, parsed, { persist: true });
      return;
    }
    syncEditorZoomUi(state);
  };

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finish("commit");
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      finish("cancel");
    }
  });
  input.addEventListener("blur", () => {
    finish("commit");
  });

  state.zoomPercentEl.classList.add("is-editing");
  state.zoomPercentEl.removeAttribute("aria-live");
  state.zoomPercentEl.textContent = "";
  state.zoomPercentEl.appendChild(input);
  input.focus();
  input.select();
}

function setEditorZoomPercent(
  state: ViewerRuntimeState,
  nextPercent: number,
  opts: { persist: boolean },
): void {
  const normalized = normalizeEditorZoomPercent(nextPercent);
  if (normalized === state.codeZoomPercent) {
    syncEditorZoomUi(state);
    return;
  }
  state.codeZoomPercent = normalized;
  state.editor.updateOptions({
    fontSize: editorFontSizeFromZoomPercent(normalized),
  });
  if (opts.persist) {
    storeEditorZoomPercent(normalized);
  }
  syncEditorZoomUi(state);
}

function getSplitterWidthPx(state: ViewerRuntimeState): number {
  const filesSplitterWidth = state.filesSplitterEl.getBoundingClientRect().width;
  const outlineSplitterWidth = state.outlineSplitterEl.getBoundingClientRect().width;
  const width = Math.max(filesSplitterWidth, outlineSplitterWidth);
  return Number.isFinite(width) && width > 0 ? width : 6;
}

function getFilesTrackWidth(state: ViewerRuntimeState): number {
  return state.isFilesCollapsed ? state.filesCollapsedWidth : state.filesWidth;
}

function getOutlineTrackWidth(state: ViewerRuntimeState): number {
  return state.isOutlineCollapsed ? state.outlineCollapsedWidth : state.outlineWidth;
}

function getEffectiveMainMinWidthPx(shellWidth: number, splitterTotal: number): number {
  const minBound = Math.max(180, shellWidth - splitterTotal - MIN_FILES_WIDTH_PX - MIN_OUTLINE_WIDTH_PX);
  return Math.min(MIN_MAIN_WIDTH_PX, minBound);
}

function applyPanelTrackWidths(state: ViewerRuntimeState): void {
  state.shellEl.style.setProperty("--sv-files-track", `${Math.round(getFilesTrackWidth(state))}px`);
  state.shellEl.style.setProperty("--sv-outline-track", `${Math.round(getOutlineTrackWidth(state))}px`);
}

function applyMainTrackHeights(state: ViewerRuntimeState): void {
  state.mainEl.style.setProperty("--sv-refs-track", `${Math.round(state.refsHeight)}px`);
}

function measureTextWidthPx(referenceEl: HTMLElement, text: string): number {
  if (!text) return 0;
  const probe = document.createElement("span");
  const style = window.getComputedStyle(referenceEl);
  probe.textContent = text;
  probe.style.position = "fixed";
  probe.style.top = "-10000px";
  probe.style.left = "-10000px";
  probe.style.visibility = "hidden";
  probe.style.whiteSpace = "nowrap";
  probe.style.font = style.font;
  probe.style.letterSpacing = style.letterSpacing;
  probe.style.textTransform = style.textTransform;
  document.body.appendChild(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}

function measureCollapsedPanelWidthPx(
  panelEl: HTMLElement,
  fallbackWidthPx: number,
): number {
  const head = panelEl.querySelector<HTMLElement>(".shader-viewer-panel-head");
  const title = panelEl.querySelector<HTMLElement>(".shader-viewer-panel-title");
  if (!head || !title) return fallbackWidthPx;
  const style = window.getComputedStyle(head);
  const padding =
    (Number.parseFloat(style.paddingLeft) || 0) +
    (Number.parseFloat(style.paddingRight) || 0);
  const titleWidth = measureTextWidthPx(title, title.textContent?.trim() || "");
  if (!Number.isFinite(titleWidth) || titleWidth <= 0) {
    return fallbackWidthPx;
  }
  // Collapsed width follows visible label width (text + panel paddings).
  return Math.ceil(titleWidth + padding + 2);
}

function clampExpandedPanelWidths(state: ViewerRuntimeState): void {
  const shellWidth = state.shellEl.getBoundingClientRect().width;
  if (!Number.isFinite(shellWidth) || shellWidth <= 0) return;
  const splitterTotal = getSplitterWidthPx(state) * 2;
  const effectiveMainMinWidth = getEffectiveMainMinWidthPx(shellWidth, splitterTotal);

  const outlineTrack = getOutlineTrackWidth(state);
  const maxFiles = Math.max(
    MIN_FILES_WIDTH_PX,
    shellWidth - splitterTotal - outlineTrack - effectiveMainMinWidth,
  );
  state.filesWidth = clamp(state.filesWidth, MIN_FILES_WIDTH_PX, maxFiles);

  const filesTrack = getFilesTrackWidth(state);
  const maxOutline = Math.max(
    MIN_OUTLINE_WIDTH_PX,
    shellWidth - splitterTotal - filesTrack - effectiveMainMinWidth,
  );
  state.outlineWidth = clamp(state.outlineWidth, MIN_OUTLINE_WIDTH_PX, maxOutline);
}

function clampReferencesHeight(state: ViewerRuntimeState): void {
  const mainRect = state.mainEl.getBoundingClientRect();
  if (!Number.isFinite(mainRect.height) || mainRect.height <= 0) return;

  const toolbarHeight = state.toolbarEl.getBoundingClientRect().height || 0;
  const shortcutsHeight = state.shortcutsEl.getBoundingClientRect().height || 0;
  const splitterHeight = state.refsSplitterEl.getBoundingClientRect().height || 6;
  const availableHeight = Math.max(
    MIN_REFS_HEIGHT_PX + MIN_EDITOR_HEIGHT_PX,
    mainRect.height - toolbarHeight - shortcutsHeight - splitterHeight,
  );
  const maxRefsHeight = Math.max(MIN_REFS_HEIGHT_PX, availableHeight - MIN_EDITOR_HEIGHT_PX);
  state.refsHeight = clamp(state.refsHeight, MIN_REFS_HEIGHT_PX, maxRefsHeight);
}

function syncSplittersAvailability(state: ViewerRuntimeState): void {
  const filesDisabled = state.isFilesCollapsed;
  const outlineDisabled = state.isOutlineCollapsed;
  state.filesSplitterEl.classList.toggle("is-disabled", filesDisabled);
  state.outlineSplitterEl.classList.toggle("is-disabled", outlineDisabled);
  state.filesSplitterEl.setAttribute("aria-disabled", filesDisabled ? "true" : "false");
  state.outlineSplitterEl.setAttribute("aria-disabled", outlineDisabled ? "true" : "false");
}

function structDefinitionRange(symbol: ViewerSymbol, range: Range): Range {
  return {
    start: { line: range.start.line, col: range.start.col },
    end: {
      line: range.start.line,
      col: range.start.col + symbol.name.length,
    },
  };
}

// Precompute semantic highlight ranges by file to avoid repeated scans on file open.
function buildSemanticHighlightsByFileId(
  symbols: ViewerSymbol[],
  referencesBySymbolId: Map<string, ViewerReference[]>,
): Map<string, SemanticHighlightEntry[]> {
  const highlightsByFileId = new Map<string, SemanticHighlightEntry[]>();
  for (const symbol of symbols) {
    if (symbol.kind !== "function" && symbol.kind !== "macro" && symbol.kind !== "struct") {
      continue;
    }
    const refs = referencesBySymbolId.get(symbol.symbolId) || [];
    for (const ref of refs) {
      if (isBuiltinFileId(ref.fileId)) continue;
      const highlightRange =
        ref.isDefinition && symbol.kind === "struct"
          ? structDefinitionRange(symbol, ref.range)
          : ref.range;
      addToListMap(highlightsByFileId, ref.fileId, {
        kind: symbol.kind,
        range: highlightRange,
        isDefinition: ref.isDefinition,
      });
    }
  }
  return highlightsByFileId;
}

// Merge one symbols chunk into all runtime lookup indices.
function indexChunkIntoState(state: ViewerRuntimeState, chunk: ViewerSymbolsChunk): void {
  for (const symbol of chunk.symbols) {
    state.symbolsById.set(symbol.symbolId, symbol);
    addToListMap(state.symbolsByName, symbol.name, symbol);
    if (isNavigableSymbol(symbol)) {
      addToListMap(state.navigableSymbolsByName, symbol.name, symbol);
    }
    addToListMap(state.symbolsByFileId, symbol.fileId, symbol);
    if (symbol.kind === "include" && isNavigableSymbol(symbol)) {
      addToNestedListMap(
        state.includeSymbolsByFileLine,
        symbol.fileId,
        symbol.range.start.line,
        symbol,
      );
    }
    if (symbol.legacyAnchor) {
      state.legacyAnchorToSymbolId.set(symbol.legacyAnchor, symbol.symbolId);
    }
  }

  for (const ref of chunk.references) {
    addToListMap(state.referencesBySymbolId, ref.symbolId, ref);
    addToNestedListMap(state.referencesBySymbolByFileId, ref.symbolId, ref.fileId, ref);
    state.referenceById.set(ref.refId, ref);
  }
  state.sortedReferencesBySymbolId.clear();

  const chunkHighlights = buildSemanticHighlightsByFileId(
    chunk.symbols,
    state.referencesBySymbolId,
  );
  mergeListMap(state.semanticHighlightsByFileId, chunkHighlights);
}

function renderError(root: HTMLElement, message: string): void {
  root.innerHTML = `<div class="shader-viewer-error">${escapeHtml(message)}</div>`;
}

async function loadFilePayload(state: ViewerRuntimeState, fileId: string): Promise<ViewerFilePayload> {
  const cached = state.fileCache.get(fileId);
  if (cached) return cached;
  const pending = state.fileLoadPromises.get(fileId);
  if (pending) return pending;

  const promise = (async () => {
    const entry = state.fileEntriesById.get(fileId);
    if (!entry) throw new Error(`file not found in manifest: ${fileId}`);

    const payload = await fetchJson<ViewerFilePayload>(
      `/generated/${state.manifest.versionDir}/viewer/files/${entry.fileKey}.json`,
    );
    state.fileCache.set(fileId, payload);
    return payload;
  })();
  state.fileLoadPromises.set(fileId, promise);
  try {
    return await promise;
  } finally {
    state.fileLoadPromises.delete(fileId);
  }
}

async function ensureModel(state: ViewerRuntimeState, fileId: string): Promise<any> {
  const existingModel = state.modelByFileId.get(fileId);
  if (existingModel) return existingModel;
  const pendingModel = state.modelLoadPromises.get(fileId);
  if (pendingModel) return pendingModel;

  const promise = (async () => {
    const cachedModel = state.modelByFileId.get(fileId);
    if (cachedModel) return cachedModel;

    const payload = await loadFilePayload(state, fileId);
    const uri = state.monaco.Uri.parse(`shader:///${encodeURIComponent(fileId)}`);
    const language = payload.language === "shaderlab" ? "shaderlab" : "hlsl";
    const model = state.monaco.editor.getModel(uri) || state.monaco.editor.createModel(payload.source, language, uri);
    state.modelByFileId.set(fileId, model);
    return model;
  })();
  state.modelLoadPromises.set(fileId, promise);
  try {
    return await promise;
  } finally {
    state.modelLoadPromises.delete(fileId);
  }
}

function setStatus(state: ViewerRuntimeState, text: string): void {
  const value = String(text || "");
  state.statusEl.textContent = value;
  // Preserve full status text in native tooltip when toolbar space truncates the label.
  if (value) {
    state.statusEl.setAttribute("title", value);
  } else {
    state.statusEl.removeAttribute("title");
  }
}

function updateFileList(state: ViewerRuntimeState): void {
  if (!state.fileListInitialized) {
    state.filesListEl.innerHTML = state.sortedFileEntries
      .map((entry) => {
        const active = entry.fileId === state.currentFileId ? " is-active" : "";
        return `<button class="shader-viewer-item${active}" data-file-id="${escapeHtml(entry.fileId)}">${escapeHtml(entry.fileId)}</button>`;
      })
      .join("");

    state.fileListButtonsById.clear();
    for (const button of state.filesListEl.querySelectorAll<HTMLButtonElement>("[data-file-id]")) {
      const fileId = button.dataset.fileId || "";
      state.fileListButtonsById.set(fileId, button);
      button.addEventListener("click", () => {
        void navigateToRange(state, fileId, lineRange(1, 1), { updateUrl: true });
      });
    }
    state.fileListInitialized = true;
  }

  const query = state.filesSearchInputEl.value.trim().toLowerCase();
  let visibleCount = 0;
  for (const [fileId, button] of state.fileListButtonsById.entries()) {
    const isVisible = !query || fileId.toLowerCase().includes(query);
    button.hidden = !isVisible;
    if (isVisible) {
      visibleCount += 1;
    }
    button.classList.toggle("is-active", fileId === state.currentFileId);
  }

  const hasNoMatch = visibleCount === 0;
  state.filesSearchEmptyEl.hidden = !hasNoMatch;
  if (hasNoMatch) {
    state.filesSearchEmptyEl.textContent = query ? "No matching files." : "No files.";
  }
}

function updateOutline(state: ViewerRuntimeState, payload: ViewerFilePayload): void {
  let outline = state.sortedOutlineByFileId.get(payload.fileId);
  if (!outline) {
    outline = [...payload.outline].sort(sortByRange);
    state.sortedOutlineByFileId.set(payload.fileId, outline);
  }
  state.outlineListEl.innerHTML = outline
    .map(
      (entry) =>
        `<button class="shader-viewer-item" data-symbol-id="${escapeHtml(entry.symbolId)}">` +
        `[${escapeHtml(entry.kind)}] ${escapeHtml(entry.name)} · L${entry.range.start.line}` +
        `</button>`,
    )
    .join("");

  for (const button of state.outlineListEl.querySelectorAll<HTMLButtonElement>("[data-symbol-id]")) {
    button.addEventListener("click", () => {
      const symbolId = button.dataset.symbolId || "";
      const symbol = state.symbolsById.get(symbolId);
      if (!isNavigableSymbol(symbol)) return;
      void navigateToRange(state, symbol.fileId, symbol.range, { symbolId, updateUrl: true });
    });
  }
}

function getSortedReferences(state: ViewerRuntimeState, symbolId: string): ViewerReference[] {
  const cached = state.sortedReferencesBySymbolId.get(symbolId);
  if (cached) return cached;
  const refs = [...(state.referencesBySymbolId.get(symbolId) || [])].sort((a, b) => {
    if (a.isDefinition !== b.isDefinition) return a.isDefinition ? -1 : 1;
    if (a.fileId !== b.fileId) return a.fileId.localeCompare(b.fileId);
    if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
    return a.range.start.col - b.range.start.col;
  });
  state.sortedReferencesBySymbolId.set(symbolId, refs);
  return refs;
}

function updateReferencesPanel(state: ViewerRuntimeState): void {
  const activeSymbolId = state.activeSymbolId;
  if (!activeSymbolId) {
    state.refsListEl.innerHTML = `<p class="shader-viewer-empty">Select symbol to view references.</p>`;
    return;
  }

  const refs = getSortedReferences(state, activeSymbolId);

  if (refs.length === 0) {
    state.refsListEl.innerHTML = `<p class="shader-viewer-empty">No references.</p>`;
    return;
  }

  state.refsListEl.innerHTML = refs
    .map((ref) => {
      const cls = ref.isDefinition ? " shader-viewer-ref-def" : "";
      return `<button class="shader-viewer-item${cls}" data-ref-id="${escapeHtml(ref.refId)}">` +
        `${ref.isDefinition ? "def" : "ref"} · ${escapeHtml(ref.fileId)}:${ref.range.start.line}:${ref.range.start.col}` +
        `</button>`;
    })
    .join("");

  for (const button of state.refsListEl.querySelectorAll<HTMLButtonElement>("[data-ref-id]")) {
    button.addEventListener("click", () => {
      const refId = button.dataset.refId || "";
      const ref = state.referenceById.get(refId);
      if (!ref || ref.symbolId !== activeSymbolId) return;
      void navigateToRange(state, ref.fileId, ref.range, {
        symbolId: ref.symbolId,
        refId: ref.refId,
        updateUrl: true,
      });
    });
  }
}

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): string | null {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(padLength);
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function deserializeNavigationEntry(
  state: ViewerRuntimeState,
  value: unknown,
): ViewerNavigationEntry | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<SerializedViewerNavigationEntry>;
  const fileId = typeof raw.fileId === "string" ? raw.fileId : "";
  if (!fileId || !state.fileEntriesById.has(fileId)) return null;
  const line = Math.max(1, Number(raw.line) || 0);
  const col = Math.max(1, Number(raw.col) || 0);
  const symbolId = typeof raw.symbolId === "string" && raw.symbolId ? raw.symbolId : undefined;
  const refId = typeof raw.refId === "string" && raw.refId ? raw.refId : undefined;
  return makeNavigationEntry(fileId, lineRange(line, col), symbolId, refId);
}

function deserializeCompactNavigationEntry(
  state: ViewerRuntimeState,
  fileTable: string[],
  value: unknown,
): ViewerNavigationEntry | null {
  if (!Array.isArray(value) || value.length < 3) return null;
  const fileIndex = Number(value[0]);
  if (!Number.isInteger(fileIndex) || fileIndex < 0 || fileIndex >= fileTable.length) return null;
  const fileId = fileTable[fileIndex];
  if (!fileId || !state.fileEntriesById.has(fileId)) return null;

  const line = Math.max(1, Number(value[1]) || 0);
  const col = Math.max(1, Number(value[2]) || 0);
  const symbolId = typeof value[3] === "string" && value[3] ? value[3] : undefined;
  const refId = typeof value[4] === "string" && value[4] ? value[4] : undefined;
  return makeNavigationEntry(fileId, lineRange(line, col), symbolId, refId);
}

function trimNavigationStack(entries: ViewerNavigationEntry[]): ViewerNavigationEntry[] {
  const start = Math.max(0, entries.length - MAX_SHARED_NAV_STACK_ENTRIES);
  return entries
    .slice(start)
    .map((entry) => makeNavigationEntry(entry.fileId, entry.range, entry.symbolId, entry.refId));
}

type BuildNavigationSnapshotOptions = {
  fallbackCurrent?: ViewerNavigationEntry | null;
  preferFallbackCurrent?: boolean;
  includeForward?: boolean;
};

// Capture bounded back/forward/current navigation for URL persistence/sharing.
function buildNavigationSnapshot(
  state: ViewerRuntimeState,
  options: BuildNavigationSnapshotOptions = {},
): ViewerNavigationSnapshot | null {
  const back = trimNavigationStack(state.navBack);
  const includeForward = options.includeForward !== false;
  const forward = includeForward ? trimNavigationStack(state.navForward) : [];
  if (back.length === 0 && forward.length === 0) {
    return null;
  }
  const fallbackCurrent = options.fallbackCurrent || null;
  const sourceCurrent = options.preferFallbackCurrent
    ? fallbackCurrent || state.currentNav
    : state.currentNav || fallbackCurrent;
  const current = sourceCurrent
    ? makeNavigationEntry(
      sourceCurrent.fileId,
      sourceCurrent.range,
      sourceCurrent.symbolId,
      sourceCurrent.refId,
    )
    : null;
  return { current, back, forward };
}

function encodeNavigationSnapshot(snapshot: ViewerNavigationSnapshot): string {
  const fileTable: string[] = [];
  const fileIndexById = new Map<string, number>();
  const getFileIndex = (fileId: string): number => {
    const existing = fileIndexById.get(fileId);
    if (existing !== undefined) return existing;
    const next = fileTable.length;
    fileTable.push(fileId);
    fileIndexById.set(fileId, next);
    return next;
  };
  const serializeCompactEntry = (entry: ViewerNavigationEntry): CompactSerializedViewerNavigationEntry => {
    const serialized: CompactSerializedViewerNavigationEntry = [
      getFileIndex(entry.fileId),
      Math.max(1, entry.range.start.line),
      Math.max(1, entry.range.start.col),
    ];
    if (entry.symbolId || entry.refId) {
      serialized.push(entry.symbolId || "");
    }
    if (entry.refId) {
      serialized.push(entry.refId);
    }
    return serialized;
  };

  const payload: CompactSerializedViewerNavigationSnapshot = {
    v: 2,
    f: fileTable,
  };
  if (snapshot.back.length > 0) {
    payload.b = snapshot.back.map(serializeCompactEntry);
  }
  if (snapshot.forward.length > 0) {
    payload.n = snapshot.forward.map(serializeCompactEntry);
  }
  if (snapshot.current) {
    payload.c = serializeCompactEntry(snapshot.current);
  }
  return toBase64Url(JSON.stringify(payload));
}

function decodeLegacyNavigationSnapshot(
  state: ViewerRuntimeState,
  raw: SerializedViewerNavigationSnapshot,
): ViewerNavigationSnapshot | null {
  const back = (Array.isArray(raw.back) ? raw.back : [])
    .map((entry) => deserializeNavigationEntry(state, entry))
    .filter((entry): entry is ViewerNavigationEntry => !!entry);
  const forward = (Array.isArray(raw.forward) ? raw.forward : [])
    .map((entry) => deserializeNavigationEntry(state, entry))
    .filter((entry): entry is ViewerNavigationEntry => !!entry);
  if (back.length === 0 && forward.length === 0) {
    return null;
  }
  return {
    current: deserializeNavigationEntry(state, raw.current ?? null),
    back,
    forward,
  };
}

function decodeCompactNavigationSnapshot(
  state: ViewerRuntimeState,
  raw: CompactSerializedViewerNavigationSnapshot,
): ViewerNavigationSnapshot | null {
  if (raw.v !== 2 || !Array.isArray(raw.f) || raw.f.length === 0) {
    return null;
  }
  const fileTable = raw.f;
  if (fileTable.some((value) => typeof value !== "string" || !value)) {
    return null;
  }
  const back = (Array.isArray(raw.b) ? raw.b : [])
    .map((entry) => deserializeCompactNavigationEntry(state, fileTable, entry))
    .filter((entry): entry is ViewerNavigationEntry => !!entry);
  const forward = (Array.isArray(raw.n) ? raw.n : [])
    .map((entry) => deserializeCompactNavigationEntry(state, fileTable, entry))
    .filter((entry): entry is ViewerNavigationEntry => !!entry);
  if (back.length === 0 && forward.length === 0) {
    return null;
  }
  return {
    current: deserializeCompactNavigationEntry(state, fileTable, raw.c ?? null),
    back,
    forward,
  };
}

// Decode and validate a URL-safe navigation snapshot payload.
function decodeNavigationSnapshot(
  state: ViewerRuntimeState,
  encoded: string,
): ViewerNavigationSnapshot | null {
  const decoded = fromBase64Url(encoded);
  if (!decoded) return null;
  try {
    const raw = JSON.parse(decoded) as SerializedViewerNavigationSnapshot | CompactSerializedViewerNavigationSnapshot;
    if (raw && typeof raw === "object" && "v" in raw && raw.v === 2) {
      return decodeCompactNavigationSnapshot(state, raw as CompactSerializedViewerNavigationSnapshot);
    }
    return decodeLegacyNavigationSnapshot(state, raw as SerializedViewerNavigationSnapshot);
  } catch {
    return null;
  }
}

function restoreNavigationSnapshot(state: ViewerRuntimeState, snapshot: ViewerNavigationSnapshot): void {
  state.currentNav = snapshot.current
    ? makeNavigationEntry(
      snapshot.current.fileId,
      snapshot.current.range,
      snapshot.current.symbolId,
      snapshot.current.refId,
    )
    : null;
  state.navBack = snapshot.back.map((entry) =>
    makeNavigationEntry(entry.fileId, entry.range, entry.symbolId, entry.refId)
  );
  state.navForward = snapshot.forward.map((entry) =>
    makeNavigationEntry(entry.fileId, entry.range, entry.symbolId, entry.refId)
  );
  updateNavigationButtons(state);
}

// Persist current cursor target and optional nav snapshot into query params.
function updateUrl(
  _state: ViewerRuntimeState,
  _fileId: string,
  _range: Range,
  _symbolId?: string,
  _refId?: string,
): void {
  const url = new URL(window.location.href);
  let changed = false;
  for (const key of ["file", "line", "col", "symbol", "ref", NAV_SNAPSHOT_QUERY_PARAM]) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  if (!changed) {
    return;
  }
  const nextSearch = url.searchParams.toString();
  const nextUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ""}${url.hash || ""}`;
  history.replaceState(null, "", nextUrl);
}

function resolveConfiguredSiteOrigin(): string {
  const canonicalHref = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href || "";
  if (canonicalHref) {
    try {
      return new URL(canonicalHref).origin;
    } catch {
      // fall through
    }
  }
  const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content || "";
  if (ogUrl) {
    try {
      return new URL(ogUrl).origin;
    } catch {
      // fall through
    }
  }
  return window.location.origin;
}

function resolveShareSymbolId(
  state: ViewerRuntimeState,
  shareFileId: string,
  cursorSymbol: ViewerSymbol | null,
): string | null {
  if (isNavigableSymbol(cursorSymbol) && cursorSymbol.fileId === shareFileId) {
    return cursorSymbol.symbolId;
  }
  const active = state.activeSymbolId ? state.symbolsById.get(state.activeSymbolId) : null;
  if (isNavigableSymbol(active) && active.fileId === shareFileId) {
    return active.symbolId;
  }
  return null;
}

type BuildCopyLinkOptions = {
  includeNavSnapshot: boolean;
};

// Build a copy URL from the current cursor state; optionally include back-stack snapshot (`svnav`).
function buildCopyLinkUrl(state: ViewerRuntimeState, options: BuildCopyLinkOptions): string {
  const url = new URL(window.location.href);
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  let shareFileId = state.currentFileId;
  let shareCurrentEntry: ViewerNavigationEntry | null = state.currentNav
    ? makeNavigationEntry(
      state.currentNav.fileId,
      state.currentNav.range,
      state.currentNav.symbolId,
      state.currentNav.refId,
    )
    : null;
  if (model && position) {
    const fileId = getFileIdFromModel(model);
    shareFileId = fileId;
    const shareLine = Math.max(1, position.lineNumber);
    const shareCol = Math.max(1, position.column);
    url.searchParams.set("file", fileId);
    url.searchParams.set("line", String(shareLine));
    url.searchParams.set("col", String(shareCol));
    const symbol = getSymbolAtPosition(state, model, position);
    const shareSymbolId = resolveShareSymbolId(state, shareFileId, symbol);
    if (shareSymbolId) {
      url.searchParams.set("symbol", shareSymbolId);
      shareCurrentEntry = makeNavigationEntry(fileId, lineRange(shareLine, shareCol), shareSymbolId);
    } else {
      url.searchParams.delete("symbol");
      shareCurrentEntry = makeNavigationEntry(fileId, lineRange(shareLine, shareCol));
    }
    url.searchParams.delete("ref");
  } else if (!shareCurrentEntry) {
    shareCurrentEntry = captureCurrentEditorEntry(state);
  }

  if (options.includeNavSnapshot) {
    // Full link mode: preserve only back-stack state for reproducible navigation context.
    const navSnapshot = buildNavigationSnapshot(state, {
      fallbackCurrent: shareCurrentEntry,
      preferFallbackCurrent: true,
      includeForward: false,
    });
    if (navSnapshot) {
      url.searchParams.set(NAV_SNAPSHOT_QUERY_PARAM, encodeNavigationSnapshot(navSnapshot));
    } else {
      url.searchParams.delete(NAV_SNAPSHOT_QUERY_PARAM);
    }
  } else {
    url.searchParams.delete(NAV_SNAPSHOT_QUERY_PARAM);
  }

  const domainOrigin = resolveConfiguredSiteOrigin();
  const share = new URL(window.location.pathname, domainOrigin);
  const search = url.searchParams.toString();
  if (search) {
    share.search = search;
  }
  return share.toString();
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  textarea.remove();
  return copied;
}

function showShareButtonFeedback(state: ViewerRuntimeState, copied: boolean): void {
  state.shareButtonEl.classList.toggle("is-copied", copied);
  state.shareLabelEl.textContent = copied ? "Copied" : "Copy Link";
  window.setTimeout(() => {
    state.shareButtonEl.classList.remove("is-copied");
    state.shareLabelEl.textContent = "Copy Link";
  }, 1400);
}

function showFullShareButtonFeedback(state: ViewerRuntimeState, copied: boolean): void {
  state.fullShareButtonEl.classList.toggle("is-copied", copied);
  state.fullShareLabelEl.textContent = copied ? "Copied" : "Copy Full Link";
  window.setTimeout(() => {
    state.fullShareButtonEl.classList.remove("is-copied");
    state.fullShareLabelEl.textContent = "Copy Full Link";
  }, 1400);
}

function isMoreOverlayOpen(state: ViewerRuntimeState): boolean {
  return !state.moreOverlayEl.hasAttribute("hidden");
}

function positionMorePopover(state: ViewerRuntimeState): void {
  // Anchor popover coordinates to the viewer root so it stays inside the code viewer frame.
  const rootRect = state.root.getBoundingClientRect();
  const buttonRect = state.moreButtonEl.getBoundingClientRect();
  const popoverEl = state.morePopoverEl;
  const margin = 8;
  const verticalGap = 8;

  const popoverWidth = popoverEl.offsetWidth || 280;
  const popoverHeight = popoverEl.offsetHeight || 132;
  const containerWidth = Math.max(0, rootRect.width);
  const containerHeight = Math.max(0, rootRect.height);
  let left = buttonRect.right - rootRect.left - popoverWidth;
  let top = buttonRect.bottom - rootRect.top + verticalGap;

  if (left < margin) {
    left = margin;
  }
  if (left + popoverWidth > containerWidth - margin) {
    left = Math.max(margin, containerWidth - popoverWidth - margin);
  }
  if (top + popoverHeight > containerHeight - margin) {
    top = Math.max(margin, buttonRect.top - rootRect.top - popoverHeight - verticalGap);
  }
  if (top + popoverHeight > containerHeight - margin) {
    top = Math.max(margin, containerHeight - popoverHeight - margin);
  }

  popoverEl.style.left = `${Math.round(left)}px`;
  popoverEl.style.top = `${Math.round(top)}px`;
}

function openMoreOverlay(state: ViewerRuntimeState): void {
  if (isMoreOverlayOpen(state)) {
    positionMorePopover(state);
    return;
  }
  state.moreOverlayEl.removeAttribute("hidden");
  state.moreButtonEl.classList.add("is-open");
  state.moreButtonEl.setAttribute("aria-expanded", "true");
  // Wait one frame so the popover has measurable dimensions before clamping.
  window.requestAnimationFrame(() => {
    positionMorePopover(state);
  });
}

function closeMoreOverlay(state: ViewerRuntimeState): void {
  if (!isMoreOverlayOpen(state)) {
    return;
  }
  state.moreOverlayEl.setAttribute("hidden", "true");
  state.moreButtonEl.classList.remove("is-open");
  state.moreButtonEl.setAttribute("aria-expanded", "false");
}

function cloneRange(range: Range): Range {
  return {
    start: { line: range.start.line, col: range.start.col },
    end: { line: range.end.line, col: range.end.col },
  };
}

function makeNavigationEntry(
  fileId: string,
  range: Range,
  symbolId?: string,
  refId?: string,
): ViewerNavigationEntry {
  return {
    fileId,
    range: cloneRange(range),
    symbolId,
    refId,
  };
}

function isSameNavigationEntry(a: ViewerNavigationEntry | null, b: ViewerNavigationEntry | null): boolean {
  if (!a || !b) return false;
  return (
    a.fileId === b.fileId &&
    a.range.start.line === b.range.start.line &&
    a.range.start.col === b.range.start.col &&
    a.range.end.line === b.range.end.line &&
    a.range.end.col === b.range.end.col &&
    (a.symbolId || "") === (b.symbolId || "") &&
    (a.refId || "") === (b.refId || "")
  );
}

function updateNavigationButtons(state: ViewerRuntimeState): void {
  state.navBackButtonEl.disabled = state.navBack.length === 0;
  state.navForwardButtonEl.disabled = state.navForward.length === 0;
}

function captureCurrentEditorEntry(state: ViewerRuntimeState): ViewerNavigationEntry | null {
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  if (!model || !position) return null;
  const fileId = getFileIdFromModel(model);
  const col = Math.max(1, position.column);
  return makeNavigationEntry(
    fileId,
    {
      start: { line: position.lineNumber, col },
      end: { line: position.lineNumber, col: col + 1 },
    },
    state.activeSymbolId || undefined,
  );
}

function resolveHistorySourceEntry(state: ViewerRuntimeState): ViewerNavigationEntry | null {
  const editorEntry = captureCurrentEditorEntry(state);
  if (editorEntry) {
    return editorEntry;
  }
  if (!state.currentNav) return null;
  return makeNavigationEntry(
    state.currentNav.fileId,
    state.currentNav.range,
    state.currentNav.symbolId,
    state.currentNav.refId,
  );
}

function lineRange(line: number, col: number): Range {
  const safeLine = Math.max(1, line);
  const safeCol = Math.max(1, col);
  return {
    start: { line: safeLine, col: safeCol },
    end: { line: safeLine, col: safeCol + 1 },
  };
}

function isPositionInsideRange(position: { lineNumber: number; column: number }, range: Range): boolean {
  if (position.lineNumber < range.start.line || position.lineNumber > range.end.line) {
    return false;
  }
  if (position.lineNumber === range.start.line && position.column < range.start.col) {
    return false;
  }
  if (position.lineNumber === range.end.line && position.column >= range.end.col) {
    return false;
  }
  return true;
}

function rangeSpan(range: Range): number {
  const lineSpan = Math.max(0, range.end.line - range.start.line);
  const colSpan = Math.max(0, range.end.col - range.start.col);
  return lineSpan * 10_000 + colSpan;
}

function findIncludeSymbolAtOrNearPosition(
  state: ViewerRuntimeState,
  fileId: string,
  position: { lineNumber: number; column: number },
): ViewerSymbol | null {
  const lineMap = state.includeSymbolsByFileLine.get(fileId);
  const sameLine = lineMap?.get(position.lineNumber) || [];
  if (sameLine.length === 0) return null;

  let best: ViewerSymbol | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestSpan = Number.POSITIVE_INFINITY;
  for (const symbol of sameLine) {
    const exact = isPositionInsideRange(position, symbol.range);
    const distance = exact ? 0 : Math.abs(symbol.range.start.col - position.column);
    const span = rangeSpan(symbol.range);
    if (distance < bestDistance) {
      best = symbol;
      bestDistance = distance;
      bestSpan = span;
      continue;
    }
    if (distance === bestDistance && span < bestSpan) {
      best = symbol;
      bestDistance = distance;
      bestSpan = span;
    }
  }
  return best;
}

function getIncludeEdgesLineIndex(
  state: ViewerRuntimeState,
  payload: ViewerFilePayload,
): Map<number, IncludeEdge[]> {
  const cached = state.includeEdgesByFileLine.get(payload.fileId);
  if (cached) return cached;

  const byLine = new Map<number, IncludeEdge[]>();
  for (const include of payload.includes) {
    addToListMap(byLine, include.range.start.line, include);
  }
  state.includeEdgesByFileLine.set(payload.fileId, byLine);
  return byLine;
}

function findIncludeAtOrNearPosition(
  includeLineIndex: Map<number, IncludeEdge[]>,
  position: { lineNumber: number; column: number },
): IncludeEdge | null {
  const sameLine = includeLineIndex.get(position.lineNumber) || [];
  if (sameLine.length === 0) return null;

  let best: IncludeEdge | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const include of sameLine) {
    const exact = isPositionInsideRange(position, include.range);
    const distance = exact ? 0 : Math.abs(include.range.start.col - position.column);
    if (distance < bestDistance) {
      best = include;
      bestDistance = distance;
    }
  }
  return best;
}

function applyTargetDecorations(state: ViewerRuntimeState, range: Range): void {
  const monacoRange = toMonacoRange(state.monaco, range);
  state.flashDecorationIds = state.editor.deltaDecorations(state.flashDecorationIds, [
    {
      range: monacoRange,
      options: { inlineClassName: "shader-viewer-target-range" },
    },
  ]);
  window.setTimeout(() => {
    state.flashDecorationIds = state.editor.deltaDecorations(state.flashDecorationIds, []);
  }, 550);
}

// Single navigation entry point used by definitions/references/history/deep links.
async function navigateToRange(
  state: ViewerRuntimeState,
  fileId: string,
  range: Range,
  options: { symbolId?: string; refId?: string; updateUrl: boolean; trackHistory?: boolean },
): Promise<void> {
  const nextNav = makeNavigationEntry(fileId, range, options.symbolId, options.refId);
  if (options.trackHistory !== false) {
    const historySource = resolveHistorySourceEntry(state);
    if (historySource && !isSameNavigationEntry(historySource, nextNav)) {
      state.navBack.push(historySource);
      state.navForward = [];
    }
    state.currentNav = nextNav;
    updateNavigationButtons(state);
  }

  await openFile(state, fileId, { updateUrl: false });

  state.editor.revealLineInCenter(range.start.line);
  state.editor.setSelection(toMonacoRange(state.monaco, range));
  state.editor.setPosition({ lineNumber: range.start.line, column: range.start.col });
  state.editor.focus();
  applyTargetDecorations(state, range);

  setActiveSymbol(state, options.symbolId || state.activeSymbolId);

  if (options.updateUrl) {
    updateUrl(state, fileId, range, options.symbolId, options.refId);
  }
}

function updateReferenceDecorations(state: ViewerRuntimeState): void {
  const symbolId = state.activeSymbolId;
  const model = state.editor.getModel();
  if (!model) return;
  const currentFileId = getFileIdFromModel(model);
  if (!symbolId) {
    state.refDecorationIds = state.editor.deltaDecorations(state.refDecorationIds, []);
    return;
  }

  const refs = state.referencesBySymbolByFileId.get(symbolId)?.get(currentFileId) || [];
  const decorations = refs.map((ref) => ({
    range: toMonacoRange(state.monaco, ref.range),
    options: {
      inlineClassName: ref.isDefinition ? "shader-viewer-ref-definition" : "shader-viewer-ref-highlight",
    },
  }));
  state.refDecorationIds = state.editor.deltaDecorations(state.refDecorationIds, decorations);
}

function setActiveSymbol(state: ViewerRuntimeState, symbolId: string | null): void {
  if (state.activeSymbolId === symbolId && state.hasRenderedReferencesPanel) {
    return;
  }
  state.activeSymbolId = symbolId;
  updateReferencesPanel(state);
  updateReferenceDecorations(state);
  state.hasRenderedReferencesPanel = true;
}

function updateSemanticDecorations(state: ViewerRuntimeState): void {
  const model = state.editor.getModel();
  if (!model) return;
  const currentFileId = getFileIdFromModel(model);
  const entries = state.semanticHighlightsByFileId.get(currentFileId) || [];
  if (entries.length === 0) {
    state.semanticDecorationIds = state.editor.deltaDecorations(state.semanticDecorationIds, []);
    return;
  }

  const seen = new Set<string>();
  const decorations = [];
  for (const entry of entries) {
    let className = "shader-viewer-semantic-macro";
    if (entry.kind === "function") {
      className = entry.isDefinition
        ? "shader-viewer-semantic-function-definition"
        : "shader-viewer-semantic-function";
    } else if (entry.kind === "struct") {
      className = entry.isDefinition
        ? "shader-viewer-semantic-struct-definition"
        : "shader-viewer-semantic-struct";
    } else {
      className = entry.isDefinition
        ? "shader-viewer-semantic-macro-definition"
        : "shader-viewer-semantic-macro";
    }
    const key = `${className}:${entry.range.start.line}:${entry.range.start.col}:${entry.range.end.line}:${entry.range.end.col}`;
    if (seen.has(key)) continue;
    seen.add(key);
    decorations.push({
      range: toMonacoRange(state.monaco, entry.range),
      options: {
        inlineClassName: className,
      },
    });
  }

  state.semanticDecorationIds = state.editor.deltaDecorations(state.semanticDecorationIds, decorations);
}

function symbolKindToMonaco(kind: string, monaco: MonacoLike): number {
  const map: Record<string, number> = {
    include: monaco.languages.SymbolKind.File,
    function: monaco.languages.SymbolKind.Function,
    struct: monaco.languages.SymbolKind.Struct,
    cbuffer: monaco.languages.SymbolKind.Constant,
    macro: monaco.languages.SymbolKind.Constant,
    pass: monaco.languages.SymbolKind.Namespace,
    subshader: monaco.languages.SymbolKind.Namespace,
    properties: monaco.languages.SymbolKind.Namespace,
  };
  return map[kind] || monaco.languages.SymbolKind.Variable;
}

function getWord(model: any, position: { lineNumber: number; column: number }): string {
  const word = model.getWordAtPosition(position);
  return word?.word || "";
}

// Count comma-separated items while ignoring nested delimiters.
function countTopLevelCommaSeparatedItems(text: string): number | null {
  const trimmed = (text || "").trim();
  if (!trimmed) return 0;
  let count = 1;
  let parenDepth = 0;
  let bracketDepth = 0;
  let braceDepth = 0;
  let angleDepth = 0;
  let quote: "\"" | "'" | null = null;
  let escaped = false;
  for (let idx = 0; idx < trimmed.length; idx += 1) {
    const ch = trimmed[idx];
    if (quote) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "\"" || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "(") {
      parenDepth += 1;
      continue;
    }
    if (ch === ")" && parenDepth > 0) {
      parenDepth -= 1;
      continue;
    }
    if (ch === "[") {
      bracketDepth += 1;
      continue;
    }
    if (ch === "]" && bracketDepth > 0) {
      bracketDepth -= 1;
      continue;
    }
    if (ch === "{") {
      braceDepth += 1;
      continue;
    }
    if (ch === "}" && braceDepth > 0) {
      braceDepth -= 1;
      continue;
    }
    if (ch === "<") {
      angleDepth += 1;
      continue;
    }
    if (ch === ">" && angleDepth > 0) {
      angleDepth -= 1;
      continue;
    }
    if (ch === "," && parenDepth === 0 && bracketDepth === 0 && braceDepth === 0 && angleDepth === 0) {
      count += 1;
    }
  }
  if (quote || parenDepth !== 0 || bracketDepth !== 0 || braceDepth !== 0 || angleDepth !== 0) {
    return null;
  }
  return count;
}

function getFunctionParameterCount(symbol: ViewerSymbol): number | null {
  if (symbol.kind !== "function") return null;
  const params = (symbol.params || "").trim();
  if (!params || params === "void") return 0;
  return countTopLevelCommaSeparatedItems(params);
}

// Heuristic parser: infer call arg count near cursor without full semantic analysis.
function inferCallArgumentCountAtPosition(
  model: any,
  position: { lineNumber: number; column: number },
  word: string,
): number | null {
  if (!word) return null;
  const wordInfo = model.getWordAtPosition(position);
  if (!wordInfo || wordInfo.word !== word) return null;
  const source = String(model.getValue() || "");
  if (!source) return null;
  const offset = Number(
    model.getOffsetAt({
      lineNumber: position.lineNumber,
      column: wordInfo.endColumn,
    }),
  );
  if (!Number.isFinite(offset) || offset < 0 || offset >= source.length) return null;
  const scanEnd = Math.min(source.length, offset + CALL_ARGUMENT_SCAN_MAX_CHARS);
  let idx = offset;
  while (idx < scanEnd && /\s/.test(source[idx])) {
    idx += 1;
  }
  if (idx >= scanEnd || source[idx] !== "(") {
    return null;
  }
  idx += 1;
  const argsStart = idx;
  let parenDepth = 1;
  let quote: "\"" | "'" | null = null;
  let escaped = false;
  while (idx < scanEnd) {
    const ch = source[idx];
    if (quote) {
      if (escaped) {
        escaped = false;
        idx += 1;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        idx += 1;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      idx += 1;
      continue;
    }
    if (ch === "\"" || ch === "'") {
      quote = ch;
      idx += 1;
      continue;
    }
    if (ch === "(") {
      parenDepth += 1;
      idx += 1;
      continue;
    }
    if (ch === ")") {
      parenDepth -= 1;
      if (parenDepth === 0) {
        const argsText = source.slice(argsStart, idx);
        return countTopLevelCommaSeparatedItems(argsText);
      }
      idx += 1;
      continue;
    }
    idx += 1;
  }
  return null;
}

function overloadMismatchScore(symbol: ViewerSymbol, callArgCount: number | null): number {
  if (callArgCount === null || callArgCount === undefined) {
    return 0;
  }
  if (symbol.kind !== "function") {
    return 100;
  }
  const paramCount = getFunctionParameterCount(symbol);
  if (paramCount === null) {
    return 50;
  }
  if (paramCount === callArgCount) {
    return 0;
  }
  return 10 + Math.abs(paramCount - callArgCount);
}

function sortDefinitionCandidates(
  candidates: ViewerSymbol[],
  fileId: string,
  line: number,
  callArgCount: number | null,
): ViewerSymbol[] {
  return [...candidates].sort((a, b) => {
    const overloadA = overloadMismatchScore(a, callArgCount);
    const overloadB = overloadMismatchScore(b, callArgCount);
    if (overloadA !== overloadB) return overloadA - overloadB;
    const sameFileA = a.fileId === fileId ? 0 : 1;
    const sameFileB = b.fileId === fileId ? 0 : 1;
    if (sameFileA !== sameFileB) return sameFileA - sameFileB;
    const distanceA = Math.abs(a.range.start.line - line);
    const distanceB = Math.abs(b.range.start.line - line);
    if (distanceA !== distanceB) return distanceA - distanceB;
    return a.symbolId.localeCompare(b.symbolId);
  });
}

function normalizeEditorPosition(position: { lineNumber: number; column: number } | null | undefined): EditorPosition | null {
  if (!position) return null;
  const lineNumber = Math.max(1, Number(position.lineNumber) || 1);
  const column = Math.max(1, Number(position.column) || 1);
  return { lineNumber, column };
}

function hasReferencesForSymbol(state: ViewerRuntimeState, symbolId: string): boolean {
  return (state.referencesBySymbolId.get(symbolId) || []).length > 0;
}

function getActionAnchorPosition(state: ViewerRuntimeState): EditorPosition | null {
  return normalizeEditorPosition(state.editor.getPosition());
}

function getActionAvailabilityAtPosition(
  state: ViewerRuntimeState,
  model: any,
  position: EditorPosition,
): { canGoToDefinition: boolean; canFindReferences: boolean } {
  const fileId = getFileIdFromModel(model);
  let canGoToDefinition = false;

  const payload = state.fileCache.get(fileId);
  if (payload) {
    const includeLineIndex = getIncludeEdgesLineIndex(state, payload);
    const include = findIncludeAtOrNearPosition(includeLineIndex, position);
    if (include && state.fileEntriesById.has(include.target)) {
      canGoToDefinition = true;
    }
  }

  const symbol = getSymbolAtPosition(state, model, position);
  if (isNavigableSymbol(symbol) && symbol.kind !== "include") {
    canGoToDefinition = true;
  }

  const canFindReferences = !!symbol && hasReferencesForSymbol(state, symbol.symbolId);
  return { canGoToDefinition, canFindReferences };
}

// Keep toolbar button states and Monaco context keys aligned with cursor context.
function updateInteractionActionAvailability(state: ViewerRuntimeState): void {
  const model = state.editor.getModel();
  let canGoToDefinition = false;
  let canFindReferences = false;

  if (model) {
    const position = getActionAnchorPosition(state);
    if (position) {
      const availability = getActionAvailabilityAtPosition(state, model, position);
      canGoToDefinition = availability.canGoToDefinition;
      canFindReferences = availability.canFindReferences;
    }
  }

  state.goDefButtonEl.disabled = !canGoToDefinition;
  state.findRefsButtonEl.disabled = !canFindReferences;
  state.goDefContextKey?.set(canGoToDefinition);
  state.findRefsContextKey?.set(canFindReferences);
}

function getSymbolAtPosition(
  state: ViewerRuntimeState,
  model: any,
  position: { lineNumber: number; column: number },
): ViewerSymbol | null {
  const fileId = getFileIdFromModel(model);
  const includeSymbol = findIncludeSymbolAtOrNearPosition(state, fileId, position);
  if (includeSymbol) {
    return includeSymbol;
  }

  const word = getWord(model, position);
  if (!word) return null;
  return closestSymbolByName(state.navigableSymbolsByName.get(word) || [], fileId, position.lineNumber);
}

function getDefinitionSymbolsForWord(
  state: ViewerRuntimeState,
  word: string,
  fileId: string,
  line: number,
  callArgCount: number | null = null,
): ViewerSymbol[] {
  if (!word) return [];
  const candidates = state.navigableSymbolsByName.get(word) || [];
  if (candidates.length <= 1) {
    return candidates;
  }
  if (callArgCount !== null) {
    return sortDefinitionCandidates(candidates, fileId, line, callArgCount);
  }

  const closest = closestSymbolByName(candidates, fileId, line);
  if (!closest) return candidates;
  const sameNameClosestFirst = [closest, ...candidates.filter((s) => s.symbolId !== closest.symbolId)];
  return sameNameClosestFirst;
}

function escapeMarkdownCodeFence(text: string): string {
  return text.replace(/\r\n/g, "\n").trim();
}

function toFencedCodeBlock(text: string, language: "hlsl" | "shaderlab"): string {
  const normalized = escapeMarkdownCodeFence(text);
  if (!normalized) return "";
  const fence = normalized.includes("```") ? "````" : "```";
  return `${fence}${language}\n${normalized}\n${fence}`;
}

function isLikelyCodeSnippet(text: string): boolean {
  return /[#;{}()]/.test(text) || /\b(struct|cbuffer|Texture|Sampler|RW\w*|float|half|real)\b/.test(text);
}

function shouldShowDetailLine(kind: ViewerSymbol["kind"], detail?: string): boolean {
  const value = (detail || "").trim();
  if (!value) return false;
  const genericDetail = new Set([
    "Function",
    "Struct",
    "Constant buffer",
    "#define macro",
    "include",
    "include_with_pragmas",
  ]);
  if (genericDetail.has(value)) return false;
  if (kind === "pass" || kind === "subshader" || kind === "properties") {
    return false;
  }
  return true;
}

function symbolKindLabel(kind: ViewerSymbol["kind"]): string {
  const labels: Record<ViewerSymbol["kind"], string> = {
    include: "include",
    function: "function",
    struct: "struct",
    macro: "macro",
    cbuffer: "cbuffer",
    pass: "pass",
    subshader: "subshader",
    properties: "properties",
    semantic: "semantic",
    intrinsic: "intrinsic",
  };
  return labels[kind] || kind;
}

function getSymbolHoverLanguage(symbol: ViewerSymbol): "hlsl" | "shaderlab" {
  return symbol.languageContext === "shaderlab" ? "shaderlab" : "hlsl";
}

function buildSymbolHoverMarkdown(symbol: ViewerSymbol): string {
  const sections: string[] = [`**${symbolKindLabel(symbol.kind)}** \`${symbol.name}\``];
  const signature = (symbol.signature || "").trim();
  const hoverText = (symbol.hover || "").trim();
  const snippet = signature || (isLikelyCodeSnippet(hoverText) ? hoverText : "");
  if (snippet) {
    sections.push(toFencedCodeBlock(snippet, getSymbolHoverLanguage(symbol)));
  }
  if (shouldShowDetailLine(symbol.kind, symbol.detail)) {
    sections.push(symbol.detail!.trim());
  }
  if (hoverText && hoverText !== signature && !isLikelyCodeSnippet(hoverText)) {
    sections.push(hoverText);
  }
  return sections.filter(Boolean).join("\n\n");
}

function buildBuiltinHoverMarkdown(kind: "semantic" | "intrinsic", word: string, text: string): string {
  const sections: string[] = [`**${kind}** \`${word}\``];
  sections.push(toFencedCodeBlock(word, "hlsl"));
  sections.push(text.trim());
  return sections.filter(Boolean).join("\n\n");
}

async function resolveIncludeContextAtPosition(
  state: ViewerRuntimeState,
  fileId: string,
  position: { lineNumber: number; column: number },
  payload?: ViewerFilePayload,
): Promise<{ include: IncludeEdge; includeSymbol: ViewerSymbol | null } | null> {
  const resolvedPayload = payload || (await loadFilePayload(state, fileId));
  const includeLineIndex = getIncludeEdgesLineIndex(state, resolvedPayload);
  const include = findIncludeAtOrNearPosition(includeLineIndex, position);
  if (!include) {
    return null;
  }
  return {
    include,
    includeSymbol: findIncludeSymbolAtOrNearPosition(state, fileId, position),
  };
}

async function goToDefinitionFromPosition(
  state: ViewerRuntimeState,
  position: { lineNumber: number; column: number },
): Promise<boolean> {
  const model = state.editor.getModel();
  if (!model) return false;
  const fileId = getFileIdFromModel(model);

  const payload = await loadFilePayload(state, fileId);
  const includeContext = await resolveIncludeContextAtPosition(state, fileId, position, payload);
  if (includeContext && state.fileEntriesById.has(includeContext.include.target)) {
    await navigateToRange(state, includeContext.include.target, lineRange(1, 1), {
      symbolId: includeContext.includeSymbol?.symbolId,
      updateUrl: true,
    });
    return true;
  }

  const word = getWord(model, position);
  if (word) {
    const callArgCount = inferCallArgumentCountAtPosition(model, position, word);
    const definitions = getDefinitionSymbolsForWord(state, word, fileId, position.lineNumber, callArgCount);
    const topDefinition = definitions[0];
    if (isNavigableSymbol(topDefinition) && topDefinition.kind !== "include") {
      await navigateToRange(state, topDefinition.fileId, topDefinition.range, {
        symbolId: topDefinition.symbolId,
        updateUrl: true,
      });
      return true;
    }
  }

  const symbol = getSymbolAtPosition(state, model, position);
  if (!isNavigableSymbol(symbol)) return false;
  if (symbol.kind === "include") return false;

  await navigateToRange(state, symbol.fileId, symbol.range, {
    symbolId: symbol.symbolId,
    updateUrl: true,
  });
  return true;
}

function focusReferencesAtPosition(
  state: ViewerRuntimeState,
  position: { lineNumber: number; column: number },
): boolean {
  const model = state.editor.getModel();
  if (!model) return false;
  const symbol = getSymbolAtPosition(state, model, position);
  if (!symbol || !hasReferencesForSymbol(state, symbol.symbolId)) return false;
  setActiveSymbol(state, symbol.symbolId);
  state.refsListEl.scrollTop = 0;
  return true;
}

function setFilesCollapsed(state: ViewerRuntimeState, collapsed: boolean): void {
  state.isFilesCollapsed = collapsed;
  state.shellEl.classList.toggle("is-files-collapsed", collapsed);
  state.filesToggleButtonEl.textContent = collapsed ? ">" : "<";
  const label = collapsed ? "Expand files panel" : "Collapse files panel";
  state.filesToggleButtonEl.setAttribute("aria-label", label);
  state.filesToggleButtonEl.setAttribute("aria-expanded", collapsed ? "false" : "true");
  state.filesToggleButtonEl.title = label;
  clampExpandedPanelWidths(state);
  applyPanelTrackWidths(state);
  syncSplittersAvailability(state);
}

function setOutlineCollapsed(state: ViewerRuntimeState, collapsed: boolean): void {
  state.isOutlineCollapsed = collapsed;
  state.shellEl.classList.toggle("is-outline-collapsed", collapsed);
  state.outlineToggleButtonEl.textContent = collapsed ? ">" : "<";
  const label = collapsed ? "Expand outline panel" : "Collapse outline panel";
  state.outlineToggleButtonEl.setAttribute("aria-label", label);
  state.outlineToggleButtonEl.setAttribute("aria-expanded", collapsed ? "false" : "true");
  state.outlineToggleButtonEl.title = label;
  clampExpandedPanelWidths(state);
  applyPanelTrackWidths(state);
  syncSplittersAvailability(state);
}

function parseDatasetBoolean(value: string | undefined, fallback: boolean): boolean {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) {
    return fallback;
  }
  if (normalized === "true" || normalized === "1" || normalized === "yes" || normalized === "on") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no" || normalized === "off") {
    return false;
  }
  return fallback;
}

function resolveInitialPanelCollapsedState(root: HTMLElement, panel: "files" | "outline"): boolean {
  if (panel === "files") {
    return parseDatasetBoolean(root.dataset.initialFilesCollapsed, true);
  }
  return parseDatasetBoolean(root.dataset.initialOutlineCollapsed, true);
}

function registerFilesSearchControls(state: ViewerRuntimeState): void {
  const searchInput = state.filesSearchInputEl;
  searchInput.addEventListener("input", () => {
    updateFileList(state);
  });
  searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !searchInput.value) return;
    event.preventDefault();
    searchInput.value = "";
    updateFileList(state);
  });
}

// Attach pointer-driven splitters for files/outline side panels.
function registerPanelResizers(state: ViewerRuntimeState): void {
  const attachResizeHandler = (panel: "files" | "outline", splitterEl: HTMLElement) => {
    splitterEl.addEventListener("pointerdown", (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (panel === "files" && state.isFilesCollapsed) return;
      if (panel === "outline" && state.isOutlineCollapsed) return;

      event.preventDefault();
      splitterEl.setPointerCapture(event.pointerId);
      splitterEl.classList.add("is-dragging");
      state.shellEl.classList.add("is-resizing");

      const onPointerMove = (moveEvent: PointerEvent) => {
        const shellRect = state.shellEl.getBoundingClientRect();
        if (shellRect.width <= 0) return;
        const splitterWidth = getSplitterWidthPx(state);
        const splitterTotal = splitterWidth * 2;
        const effectiveMainMinWidth = getEffectiveMainMinWidthPx(shellRect.width, splitterTotal);
        const pointerX = moveEvent.clientX - shellRect.left;

        if (panel === "files") {
          const outlineTrack = getOutlineTrackWidth(state);
          const maxFilesWidth = Math.max(
            MIN_FILES_WIDTH_PX,
            shellRect.width - splitterTotal - outlineTrack - effectiveMainMinWidth,
          );
          state.filesWidth = clamp(pointerX, MIN_FILES_WIDTH_PX, maxFilesWidth);
        } else {
          const filesTrack = getFilesTrackWidth(state);
          const rawOutlineWidth = pointerX - filesTrack - splitterWidth;
          const maxOutlineWidth = Math.max(
            MIN_OUTLINE_WIDTH_PX,
            shellRect.width - splitterTotal - filesTrack - effectiveMainMinWidth,
          );
          state.outlineWidth = clamp(rawOutlineWidth, MIN_OUTLINE_WIDTH_PX, maxOutlineWidth);
        }

        applyPanelTrackWidths(state);
      };

      const stopResize = () => {
        splitterEl.classList.remove("is-dragging");
        state.shellEl.classList.remove("is-resizing");
        splitterEl.removeEventListener("pointermove", onPointerMove);
      };

      splitterEl.addEventListener("pointermove", onPointerMove);
      splitterEl.addEventListener("pointerup", stopResize, { once: true });
      splitterEl.addEventListener("pointercancel", stopResize, { once: true });
    });
  };

  attachResizeHandler("files", state.filesSplitterEl);
  attachResizeHandler("outline", state.outlineSplitterEl);
}

function registerReferencesResizer(state: ViewerRuntimeState): void {
  const splitterEl = state.refsSplitterEl;
  splitterEl.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    splitterEl.setPointerCapture(event.pointerId);
    splitterEl.classList.add("is-dragging");
    state.mainEl.classList.add("is-row-resizing");

    const onPointerMove = (moveEvent: PointerEvent) => {
      const mainRect = state.mainEl.getBoundingClientRect();
      if (!Number.isFinite(mainRect.height) || mainRect.height <= 0) return;
      const toolbarHeight = state.toolbarEl.getBoundingClientRect().height || 0;
      const shortcutsHeight = state.shortcutsEl.getBoundingClientRect().height || 0;
      const splitterHeight = splitterEl.getBoundingClientRect().height || 6;
      const availableHeight = Math.max(
        MIN_REFS_HEIGHT_PX + MIN_EDITOR_HEIGHT_PX,
        mainRect.height - toolbarHeight - shortcutsHeight - splitterHeight,
      );
      const maxRefsHeight = Math.max(MIN_REFS_HEIGHT_PX, availableHeight - MIN_EDITOR_HEIGHT_PX);
      const pointerY = moveEvent.clientY - mainRect.top;
      const rawRefsHeight = availableHeight + toolbarHeight - pointerY;
      state.refsHeight = clamp(rawRefsHeight, MIN_REFS_HEIGHT_PX, maxRefsHeight);
      applyMainTrackHeights(state);
    };

    const stopResize = () => {
      splitterEl.classList.remove("is-dragging");
      state.mainEl.classList.remove("is-row-resizing");
      splitterEl.removeEventListener("pointermove", onPointerMove);
    };

    splitterEl.addEventListener("pointermove", onPointerMove);
    splitterEl.addEventListener("pointerup", stopResize, { once: true });
    splitterEl.addEventListener("pointercancel", stopResize, { once: true });
  });
}

// Wire collapse toggles and keep panel/editor layout constraints valid on resize.
function registerLayoutControls(state: ViewerRuntimeState): void {
  const filesHeadEl = state.filesPanelEl.querySelector<HTMLElement>(".shader-viewer-panel-head");
  const outlineHeadEl = state.outlinePanelEl.querySelector<HTMLElement>(".shader-viewer-panel-head");

  filesHeadEl?.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest(".shader-viewer-panel-toggle")) return;
    setFilesCollapsed(state, !state.isFilesCollapsed);
  });

  outlineHeadEl?.addEventListener("click", (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest(".shader-viewer-panel-toggle")) return;
    setOutlineCollapsed(state, !state.isOutlineCollapsed);
  });

  state.filesToggleButtonEl.addEventListener("click", () => {
    setFilesCollapsed(state, !state.isFilesCollapsed);
  });
  state.outlineToggleButtonEl.addEventListener("click", () => {
    setOutlineCollapsed(state, !state.isOutlineCollapsed);
  });
  registerPanelResizers(state);
  registerReferencesResizer(state);

  const recalcLayout = () => {
    clampExpandedPanelWidths(state);
    clampReferencesHeight(state);
    applyPanelTrackWidths(state);
    applyMainTrackHeights(state);
  };
  const onWindowResize = () => {
    recalcLayout();
  };
  window.addEventListener("resize", onWindowResize, { passive: true });
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(() => {
      recalcLayout();
    });
    observer.observe(state.shellEl);
  }

  const initialFilesCollapsed = resolveInitialPanelCollapsedState(state.root, "files");
  const initialOutlineCollapsed = resolveInitialPanelCollapsedState(state.root, "outline");
  setFilesCollapsed(state, initialFilesCollapsed);
  setOutlineCollapsed(state, initialOutlineCollapsed);
  recalcLayout();
}

async function navigateHistory(state: ViewerRuntimeState, direction: "back" | "forward"): Promise<void> {
  const currentEntry = resolveHistorySourceEntry(state);
  if (direction === "back") {
    const target = state.navBack.pop();
    if (!target) {
      updateNavigationButtons(state);
      return;
    }
    if (currentEntry && !isSameNavigationEntry(currentEntry, target)) {
      state.navForward.push(currentEntry);
    }
    state.currentNav = target;
    updateNavigationButtons(state);
    await navigateToRange(state, target.fileId, target.range, {
      symbolId: target.symbolId,
      refId: target.refId,
      updateUrl: true,
      trackHistory: false,
    });
    return;
  }

  const target = state.navForward.pop();
  if (!target) {
    updateNavigationButtons(state);
    return;
  }
  if (currentEntry && !isSameNavigationEntry(currentEntry, target)) {
    state.navBack.push(currentEntry);
  }
  state.currentNav = target;
  updateNavigationButtons(state);
  await navigateToRange(state, target.fileId, target.range, {
    symbolId: target.symbolId,
    refId: target.refId,
    updateUrl: true,
    trackHistory: false,
  });
}

function registerNavigationControls(state: ViewerRuntimeState): void {
  state.shareButtonEl.addEventListener("click", () => {
    // Default copy: current file/cursor only, no navigation stack payload.
    const shareUrl = buildCopyLinkUrl(state, { includeNavSnapshot: false });
    void copyText(shareUrl).then((copied) => {
      showShareButtonFeedback(state, copied);
      if (!copied) {
        setStatus(state, `Copy failed. URL: ${shareUrl}`);
      }
    });
  });
  state.moreButtonEl.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isMoreOverlayOpen(state)) {
      closeMoreOverlay(state);
      return;
    }
    openMoreOverlay(state);
  });
  state.moreOverlayEl.addEventListener("click", (event) => {
    if (event.target !== state.moreOverlayEl) {
      return;
    }
    closeMoreOverlay(state);
  });
  state.morePopoverEl.addEventListener("click", (event) => {
    event.stopPropagation();
  });
  state.fullShareButtonEl.addEventListener("click", () => {
    // Full copy: include back-stack snapshot for shareable navigation context.
    const shareUrl = buildCopyLinkUrl(state, { includeNavSnapshot: true });
    void copyText(shareUrl).then((copied) => {
      showFullShareButtonFeedback(state, copied);
      if (!copied) {
        setStatus(state, `Copy failed. URL: ${shareUrl}`);
        return;
      }
      setStatus(state, "Copied full link with back-stack.");
    });
  });
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeMoreOverlay(state);
  });
  document.addEventListener("pointerdown", (event) => {
    // Dismiss the popover when clicking outside the popover/button hit areas.
    if (!isMoreOverlayOpen(state)) return;
    const target = event.target as Node | null;
    if (!target) return;
    if (state.morePopoverEl.contains(target)) return;
    if (state.moreButtonEl.contains(target)) return;
    closeMoreOverlay(state);
  }, true);
  window.addEventListener("resize", () => {
    if (!isMoreOverlayOpen(state)) return;
    positionMorePopover(state);
  }, { passive: true });

  state.zoomOutButtonEl.addEventListener("click", () => {
    setEditorZoomPercent(state, state.codeZoomPercent - EDITOR_ZOOM_STEP_PERCENT, {
      persist: true,
    });
  });
  state.zoomInButtonEl.addEventListener("click", () => {
    setEditorZoomPercent(state, state.codeZoomPercent + EDITOR_ZOOM_STEP_PERCENT, {
      persist: true,
    });
  });
  state.zoomPercentEl.addEventListener("click", (event) => {
    event.preventDefault();
    startZoomPercentEditing(state);
  });
  state.zoomPercentEl.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    startZoomPercentEditing(state);
  });

  state.navBackButtonEl.addEventListener("click", () => {
    void navigateHistory(state, "back");
  });
  state.navForwardButtonEl.addEventListener("click", () => {
    void navigateHistory(state, "forward");
  });
  syncEditorZoomUi(state);
  updateNavigationButtons(state);
}

async function navigateFromLegacyAnchor(state: ViewerRuntimeState, rawHash: string): Promise<boolean> {
  const hash = rawHash.replace(/^#/, "");
  if (!hash) return false;

  const symbolId = state.legacyAnchorToSymbolId.get(hash);
  if (symbolId) {
    const symbol = state.symbolsById.get(symbolId);
    if (!isNavigableSymbol(symbol)) return false;
    await navigateToRange(state, symbol.fileId, symbol.range, {
      symbolId: symbol.symbolId,
      updateUrl: true,
    });
    return true;
  }

  const lineMatch = /-l(\d+)$/.exec(hash);
  if (!lineMatch) return false;
  const line = Number(lineMatch[1]);
  if (!Number.isFinite(line) || line <= 0) return false;

  const url = new URL(window.location.href);
  const fileIdFromQuery = url.searchParams.get("file");
  const fallbackFileId = state.root.dataset.fileId || fileIdFromQuery || state.currentFileId || "";
  if (!fallbackFileId) return false;
  await navigateToRange(state, fallbackFileId, lineRange(line, 1), { updateUrl: true });
  return true;
}

function registerLegacyAnchorBridge(state: ViewerRuntimeState): void {
  const resolveHashAnchor = (target: EventTarget | null): HTMLAnchorElement | null => {
    if (target instanceof HTMLAnchorElement && target.matches('a[href^="#"]')) {
      return target;
    }
    if (target instanceof Element) {
      const anchor = target.closest('a[href^="#"]');
      return anchor instanceof HTMLAnchorElement ? anchor : null;
    }
    if (target instanceof Node) {
      const anchor = target.parentElement?.closest?.('a[href^="#"]');
      return anchor instanceof HTMLAnchorElement ? anchor : null;
    }
    return null;
  };

  const onAnchorClick = (event: MouseEvent) => {
    if (event.defaultPrevented) return;
    if (event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = resolveHashAnchor(event.target);
    if (!anchor) return;
    if (anchor.target && anchor.target !== "_self") return;

    const raw = anchor.getAttribute("href") || "";
    const hash = raw.replace(/^#/, "");
    if (!hash) return;
    const isLegacy = state.legacyAnchorToSymbolId.has(hash) || /-l\d+$/.test(hash);
    if (!isLegacy) return;

    const viewerRect = state.root.getBoundingClientRect();
    const viewerWasVisible = viewerRect.bottom > 0 && viewerRect.top < window.innerHeight;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    void navigateFromLegacyAnchor(state, hash).then((handled) => {
      if (!handled) return;
      window.requestAnimationFrame(() => {
        if (viewerWasVisible) {
          window.scrollTo(scrollX, scrollY);
          return;
        }
        state.root.scrollIntoView({ block: "start", inline: "nearest", behavior: "auto" });
      });
    });
  };

  const onHashChange = () => {
    void navigateFromLegacyAnchor(state, window.location.hash);
  };

  document.addEventListener("click", onAnchorClick, true);
  window.addEventListener("hashchange", onHashChange);
}

// Register editor actions + keyboard/mouse fallbacks for go-to-def and find-refs.
function registerInteractionBindings(state: ViewerRuntimeState): void {
  const { monaco, editor } = state;
  state.goDefContextKey = editor.createContextKey("shaderViewer.canGoToDefinition", false);
  state.findRefsContextKey = editor.createContextKey("shaderViewer.canFindReferences", false);

  const runGoToDefinition = async () => {
    const model = editor.getModel();
    const position = getActionAnchorPosition(state);
    if (!model || !position) return;
    const availability = getActionAvailabilityAtPosition(state, model, position);
    if (!availability.canGoToDefinition) return;
    editor.setPosition(position);
    editor.focus();
    updateInteractionActionAvailability(state);
    await goToDefinitionFromPosition(state, position);
  };
  const runFindReferences = () => {
    const model = editor.getModel();
    const position = getActionAnchorPosition(state);
    if (!model || !position) return;
    const availability = getActionAvailabilityAtPosition(state, model, position);
    if (!availability.canFindReferences) return;
    editor.setPosition(position);
    editor.focus();
    updateInteractionActionAvailability(state);
    focusReferencesAtPosition(state, position);
  };

  editor.onDidChangeModel(() => {
    updateInteractionActionAvailability(state);
  });

  editor.addAction({
    id: "shader-viewer.go-to-definition-fallback",
    label: "Go to Definition",
    keybindings: [monaco.KeyCode.F12, monaco.KeyCode.F2, monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
    precondition: "editorTextFocus && shaderViewer.canGoToDefinition",
    run: runGoToDefinition,
  });

  editor.addAction({
    id: "shader-viewer.find-references-fallback",
    label: "Find References",
    keybindings: [
      monaco.KeyMod.Shift | monaco.KeyCode.F12,
      monaco.KeyMod.Shift | monaco.KeyCode.F2,
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
    ],
    precondition: "editorTextFocus && shaderViewer.canFindReferences",
    run: runFindReferences,
  });

  state.goDefButtonEl.addEventListener("click", () => {
    void runGoToDefinition();
  });
  state.findRefsButtonEl.addEventListener("click", () => {
    runFindReferences();
  });

  editor.onMouseDown((event: any) => {
    if (event.target?.type !== monaco.editor.MouseTargetType.CONTENT_TEXT) return;
    const browserEvent = event.event?.browserEvent as MouseEvent | undefined;
    const hasTriggerModifier = !!browserEvent && (browserEvent.ctrlKey || browserEvent.metaKey);
    if (!hasTriggerModifier) return;
    if (!event.target.position) return;

    browserEvent.preventDefault();
    browserEvent.stopPropagation();
    void goToDefinitionFromPosition(state, event.target.position);
  });

  window.addEventListener(
    "keydown",
    (event) => {
      const inViewerContext = editor.hasTextFocus() || state.root.contains(document.activeElement);
      if (!inViewerContext) return;

      const isGoToDefinition =
        !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && (event.key === "F12" || event.key === "F2");
      const isFindReferences =
        !event.ctrlKey && !event.metaKey && !event.altKey && event.shiftKey && (event.key === "F12" || event.key === "F2");
      if (!isGoToDefinition && !isFindReferences) return;

      // Some browsers reserve F12. Use the same in-view fallback flow whenever keydown reaches the page.
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (isGoToDefinition) {
        void runGoToDefinition();
      } else {
        runFindReferences();
      }
    },
    true,
  );

  updateInteractionActionAvailability(state);
}

// File switch pipeline: load payload/model, then refresh all dependent UI state.
async function openFile(
  state: ViewerRuntimeState,
  fileId: string,
  opts: { updateUrl: boolean },
): Promise<void> {
  const entry = state.fileEntriesById.get(fileId);
  if (!entry) return;
  const payload = await loadFilePayload(state, fileId);
  const model = await ensureModel(state, fileId);
  state.editor.setModel(model);
  state.currentFileId = fileId;
  setStatus(state, `${fileId} · ${payload.lineCount} lines · ${entry.symbolCount} symbols`);
  updateFileList(state);
  updateOutline(state, payload);
  updateSemanticDecorations(state);
  updateReferenceDecorations(state);
  updateInteractionActionAvailability(state);

  if (opts.updateUrl) {
    updateUrl(state, fileId, { start: { line: 1, col: 1 }, end: { line: 1, col: 1 } });
  }
}

function mountLayout(root: HTMLElement): MountedViewerLayout {
  root.innerHTML = `
    <div class="shader-viewer-shell is-files-collapsed is-outline-collapsed" data-sv-shell>
      <aside class="shader-viewer-panel shader-viewer-files" data-sv-files-panel>
        <div class="shader-viewer-panel-head">
          <span class="shader-viewer-panel-title">Files</span>
          <button
            type="button"
            class="shader-viewer-panel-toggle"
            data-sv-files-toggle
            aria-label="Expand files panel"
            aria-expanded="false"
            title="Expand files panel"
          >&gt;</button>
        </div>
        <div class="shader-viewer-files-search" data-sv-files-search-wrap>
          <input
            type="search"
            class="shader-viewer-files-search-input"
            data-sv-files-search
            placeholder="Search files"
            aria-label="Search files"
            spellcheck="false"
            autocomplete="off"
          />
        </div>
        <div data-sv-files></div>
        <p class="shader-viewer-empty shader-viewer-files-empty" data-sv-files-empty hidden>No matching files.</p>
      </aside>
      <div
        class="shader-viewer-splitter"
        data-sv-files-splitter
        role="separator"
        aria-label="Resize files panel"
        aria-orientation="vertical"
        aria-disabled="true"
      ></div>
      <aside class="shader-viewer-panel shader-viewer-outline">
        <div class="shader-viewer-panel-head shader-viewer-outline-head">
          <span class="shader-viewer-panel-title shader-viewer-outline-title">Outline</span>
          <button
            type="button"
            class="shader-viewer-panel-toggle shader-viewer-outline-toggle"
            data-sv-outline-toggle
            aria-label="Expand outline panel"
            aria-expanded="false"
            title="Expand outline panel"
          >&gt;</button>
        </div>
        <div data-sv-outline></div>
      </aside>
      <div
        class="shader-viewer-splitter"
        data-sv-outline-splitter
        role="separator"
        aria-label="Resize outline panel"
        aria-orientation="vertical"
        aria-disabled="true"
      ></div>
      <section class="shader-viewer-main">
        <div class="shader-viewer-toolbar" data-sv-toolbar>
          <div class="shader-viewer-toolbar-left">
            <div class="shader-viewer-zoom-controls" role="group" aria-label="Code zoom controls">
              <button
                type="button"
                class="shader-viewer-toolbar-btn shader-viewer-zoom-btn"
                data-sv-zoom-out
                title="Zoom out"
                aria-label="Zoom out"
              >
                <span class="shader-viewer-zoom-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" focusable="false" aria-hidden="true">
                    <path d="M6.5 1.5a5 5 0 1 1 0 10a5 5 0 0 1 0-10Zm0 1.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 0 0 0-7.2Z" fill="currentColor"></path>
                    <path d="m10.6 10.6 3.1 3.1-.99.99-3.1-3.1z" fill="currentColor"></path>
                    <path d="M4.5 6.2h4v1.2h-4z" fill="currentColor"></path>
                  </svg>
                </span>
              </button>
              <span
                class="shader-viewer-zoom-value"
                data-sv-zoom-value
                aria-live="polite"
                role="button"
                tabindex="0"
                title="Click to edit zoom"
              >100%</span>
              <button
                type="button"
                class="shader-viewer-toolbar-btn shader-viewer-zoom-btn"
                data-sv-zoom-in
                title="Zoom in"
                aria-label="Zoom in"
              >
                <span class="shader-viewer-zoom-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" focusable="false" aria-hidden="true">
                    <path d="M6.5 1.5a5 5 0 1 1 0 10a5 5 0 0 1 0-10Zm0 1.4a3.6 3.6 0 1 0 0 7.2a3.6 3.6 0 0 0 0-7.2Z" fill="currentColor"></path>
                    <path d="m10.6 10.6 3.1 3.1-.99.99-3.1-3.1z" fill="currentColor"></path>
                    <path d="M6 4.7h1v1.6h1.6v1H7v1.6H6V7.3H4.4v-1H6z" fill="currentColor"></path>
                  </svg>
                </span>
              </button>
            </div>
            <div class="shader-viewer-share-group">
              <button type="button" class="shader-viewer-toolbar-btn shader-viewer-share-btn" data-sv-share title="Copy current location URL">
                <span class="shader-viewer-share-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" focusable="false" aria-hidden="true">
                    <path d="M6.8 3.2a3 3 0 0 1 4.2 0l1.8 1.8a3 3 0 0 1 0 4.2l-2 2a3 3 0 0 1-4.2 0l-.6-.6 1.1-1.1.6.6a1.5 1.5 0 0 0 2.1 0l2-2a1.5 1.5 0 0 0 0-2.1L10 4.3a1.5 1.5 0 0 0-2.1 0l-.9.9-1.1-1.1.9-.9Zm2.4 9.6a3 3 0 0 1-4.2 0l-1.8-1.8a3 3 0 0 1 0-4.2l2-2a3 3 0 0 1 4.2 0l.6.6-1.1 1.1-.6-.6a1.5 1.5 0 0 0-2.1 0l-2 2a1.5 1.5 0 0 0 0 2.1L6 11.7a1.5 1.5 0 0 0 2.1 0l.9-.9 1.1 1.1-.9.9Z" fill="currentColor"></path>
                  </svg>
                </span>
                <span data-sv-share-label>Copy Link</span>
              </button>
              <button
                type="button"
                class="shader-viewer-toolbar-btn shader-viewer-more-btn"
                data-sv-more
                aria-haspopup="dialog"
                aria-expanded="false"
                title="More link options"
              >
                <span class="shader-viewer-more-icon" aria-hidden="true" data-sv-more-icon></span>
                <span>More</span>
              </button>
            </div>
            <span data-sv-status>Loading...</span>
          </div>
          <div class="shader-viewer-toolbar-actions">
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-nav-back title="Back">Back</button>
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-nav-forward title="Forward">Forward</button>
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-go-def>Go To Definition</button>
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-find-refs>Find References</button>
          </div>
        </div>
        <div class="shader-viewer-editor" data-sv-editor></div>
        <div
          class="shader-viewer-refs-splitter"
          data-sv-refs-splitter
          role="separator"
          aria-label="Resize references panel"
          aria-orientation="horizontal"
        ></div>
        <div class="shader-viewer-panel shader-viewer-refs" data-sv-refs-panel><h3>References</h3><div data-sv-refs></div></div>
        <div class="shader-viewer-shortcuts" data-sv-shortcuts>
          <span class="shader-viewer-shortcut">Definition: F12 or F2 / Ctrl(Cmd)+Click / Ctrl(Cmd)+Enter</span>
          <span class="shader-viewer-shortcut">References: Shift+F12 or Shift+F2 / Ctrl(Cmd)+Shift+Enter</span>
        </div>
      </section>
    </div>
    <div class="shader-viewer-more-overlay" data-sv-more-overlay hidden>
      <div
        class="shader-viewer-more-popover"
        data-sv-more-popover
        role="dialog"
        aria-modal="false"
        aria-label="More link options"
      >
        <button type="button" class="shader-viewer-toolbar-btn shader-viewer-more-copy-btn" data-sv-share-full>
          <span class="shader-viewer-share-icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" focusable="false" aria-hidden="true">
              <path d="M6.8 3.2a3 3 0 0 1 4.2 0l1.8 1.8a3 3 0 0 1 0 4.2l-2 2a3 3 0 0 1-4.2 0l-.6-.6 1.1-1.1.6.6a1.5 1.5 0 0 0 2.1 0l2-2a1.5 1.5 0 0 0 0-2.1L10 4.3a1.5 1.5 0 0 0-2.1 0l-.9.9-1.1-1.1.9-.9Zm2.4 9.6a3 3 0 0 1-4.2 0l-1.8-1.8a3 3 0 0 1 0-4.2l2-2a3 3 0 0 1 4.2 0l.6.6-1.1 1.1-.6-.6a1.5 1.5 0 0 0-2.1 0l-2 2a1.5 1.5 0 0 0 0 2.1L6 11.7a1.5 1.5 0 0 0 2.1 0l.9-.9 1.1 1.1-.9.9Z" fill="currentColor"></path>
            </svg>
          </span>
          <span data-sv-share-full-label>Copy Full Link</span>
        </button>
      </div>
    </div>
  `;
  mountToolbarIcons(root);
  return {
    shellEl: root.querySelector<HTMLElement>("[data-sv-shell]")!,
    mainEl: root.querySelector<HTMLElement>(".shader-viewer-main")!,
    toolbarEl: root.querySelector<HTMLElement>("[data-sv-toolbar]")!,
    filesPanelEl: root.querySelector<HTMLElement>("[data-sv-files-panel]")!,
    outlinePanelEl: root.querySelector<HTMLElement>(".shader-viewer-outline")!,
    refsPanelEl: root.querySelector<HTMLElement>("[data-sv-refs-panel]")!,
    filesSplitterEl: root.querySelector<HTMLElement>("[data-sv-files-splitter]")!,
    outlineSplitterEl: root.querySelector<HTMLElement>("[data-sv-outline-splitter]")!,
    refsSplitterEl: root.querySelector<HTMLElement>("[data-sv-refs-splitter]")!,
    filesListEl: root.querySelector<HTMLElement>("[data-sv-files]")!,
    filesSearchInputEl: root.querySelector<HTMLInputElement>("[data-sv-files-search]")!,
    filesSearchEmptyEl: root.querySelector<HTMLElement>("[data-sv-files-empty]")!,
    outlineListEl: root.querySelector<HTMLElement>("[data-sv-outline]")!,
    refsListEl: root.querySelector<HTMLElement>("[data-sv-refs]")!,
    statusEl: root.querySelector<HTMLElement>("[data-sv-status]")!,
    shortcutsEl: root.querySelector<HTMLElement>("[data-sv-shortcuts]")!,
    navBackButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-nav-back]")!,
    navForwardButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-nav-forward]")!,
    goDefButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-go-def]")!,
    findRefsButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-find-refs]")!,
    shareButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-share]")!,
    shareLabelEl: root.querySelector<HTMLElement>("[data-sv-share-label]")!,
    moreButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-more]")!,
    moreOverlayEl: root.querySelector<HTMLElement>("[data-sv-more-overlay]")!,
    morePopoverEl: root.querySelector<HTMLElement>("[data-sv-more-popover]")!,
    fullShareButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-share-full]")!,
    fullShareLabelEl: root.querySelector<HTMLElement>("[data-sv-share-full-label]")!,
    zoomOutButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-zoom-out]")!,
    zoomInButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-zoom-in]")!,
    zoomPercentEl: root.querySelector<HTMLElement>("[data-sv-zoom-value]")!,
    filesToggleButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-files-toggle]")!,
    outlineToggleButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-outline-toggle]")!,
    editorEl: root.querySelector<HTMLElement>("[data-sv-editor]")!,
  };
}

// Register Monaco providers used by this viewer (definition/reference/hover/outline).
async function registerProviders(state: ViewerRuntimeState): Promise<void> {
  const { monaco } = state;
  const languageIds = ["hlsl", "shaderlab"];

  const ensureDefinitionModels = async (symbols: ViewerSymbol[]) => {
    const fileIds = new Set(symbols.filter(isNavigableSymbol).map((symbol) => symbol.fileId));
    await Promise.all([...fileIds].map((fileId) => ensureModel(state, fileId)));
  };

  const ensureReferenceModels = async (references: ViewerReference[]) => {
    const fileIds = new Set(references.filter((ref) => !isBuiltinFileId(ref.fileId)).map((ref) => ref.fileId));
    await Promise.all([...fileIds].map((fileId) => ensureModel(state, fileId)));
  };

  const toLocation = (fileId: string, range: Range): any | null => {
    const model = state.modelByFileId.get(fileId);
    if (!model) return null;
    return { uri: model.uri, range: toMonacoRange(monaco, range) };
  };

  for (const languageId of languageIds) {
    monaco.languages.registerDefinitionProvider(languageId, {
      provideDefinition: async (model: any, position: any) => {
        const currentFileId = getFileIdFromModel(model);
        const payload = await loadFilePayload(state, currentFileId);
        const includeContext = await resolveIncludeContextAtPosition(state, currentFileId, position, payload);
        if (includeContext && state.fileEntriesById.has(includeContext.include.target)) {
          await ensureModel(state, includeContext.include.target);
          const includeLocation = toLocation(includeContext.include.target, lineRange(1, 1));
          return includeLocation ? [includeLocation] : [];
        }

        const word = getWord(model, position);
        if (!word) return [];
        const callArgCount = inferCallArgumentCountAtPosition(model, position, word);
        const symbols = getDefinitionSymbolsForWord(state, word, currentFileId, position.lineNumber, callArgCount);
        await ensureDefinitionModels(symbols);
        return symbols
          .map((symbol) => toLocation(symbol.fileId, symbol.range))
          .filter((location): location is { uri: any; range: any } => !!location);
      },
    });

    monaco.languages.registerReferenceProvider(languageId, {
      provideReferences: async (model: any, position: any) => {
        const symbol = getSymbolAtPosition(state, model, position);
        if (!symbol) return [];
        const refs = state.referencesBySymbolId.get(symbol.symbolId) || [];
        await ensureReferenceModels(refs);
        return refs
          .filter((ref) => !isBuiltinFileId(ref.fileId))
          .map((ref) => toLocation(ref.fileId, ref.range))
          .filter((location): location is { uri: any; range: any } => !!location);
      },
    });

    monaco.languages.registerHoverProvider(languageId, {
      provideHover: async (model: any, position: any) => {
        const fileId = getFileIdFromModel(model);
        const includeContext = await resolveIncludeContextAtPosition(state, fileId, position);
        if (includeContext?.includeSymbol) {
          const status = state.fileEntriesById.has(includeContext.include.target) ? "Indexed target" : "Unresolved target";
          const includeDirective = includeContext.include.kind === "include_with_pragmas"
            ? `#include_with_pragmas \"${includeContext.include.literal}\"`
            : `#include \"${includeContext.include.literal}\"`;
          return {
            range: toMonacoRange(monaco, includeContext.include.range),
            contents: [
              { value: `**include**` },
              { value: toFencedCodeBlock(includeDirective, "hlsl") },
              { value: `**target** \`${includeContext.include.target}\`` },
              { value: `_${status}_` },
            ],
          };
        }

        const wordInfo = model.getWordAtPosition(position);
        const word = wordInfo?.word || "";
        if (!word) return null;
        const callArgCount = inferCallArgumentCountAtPosition(model, position, word);
        const defs = getDefinitionSymbolsForWord(state, word, fileId, position.lineNumber, callArgCount);
        const builtinSemantic = state.manifest.builtinDocs.semantics[word];
        const builtinIntrinsic = state.manifest.builtinDocs.intrinsics[word];
        const parts = defs.slice(0, 4).map((symbol) => buildSymbolHoverMarkdown(symbol));
        if (builtinSemantic) parts.push(buildBuiltinHoverMarkdown("semantic", word, builtinSemantic));
        if (builtinIntrinsic) parts.push(buildBuiltinHoverMarkdown("intrinsic", word, builtinIntrinsic));
        if (parts.length === 0) return null;
        return {
          range: new monaco.Range(
            position.lineNumber,
            wordInfo.startColumn,
            position.lineNumber,
            wordInfo.endColumn,
          ),
          contents: parts.map((value) => ({ value })),
        };
      },
    });

    monaco.languages.registerDocumentSymbolProvider(languageId, {
      provideDocumentSymbols: async (model: any) => {
        const fileId = getFileIdFromModel(model);
        const payload = await loadFilePayload(state, fileId);
        return payload.outline.map((item) => ({
          name: item.name,
          detail: item.kind,
          kind: symbolKindToMonaco(item.kind, monaco),
          range: toMonacoRange(monaco, item.range),
          selectionRange: toMonacoRange(monaco, item.range),
          children: [],
        }));
      },
    });
  }
}

// Build the runtime state object and initialize all caches/index maps.
function createViewerRuntimeState(params: {
  root: HTMLElement;
  ui: MountedViewerLayout;
  monaco: MonacoLike;
  editor: any;
  manifest: ViewerManifest;
  sortedFileEntries: ViewerFileEntry[];
  initialZoomPercent: number;
}): ViewerRuntimeState {
  const { root, ui, monaco, editor, manifest, sortedFileEntries, initialZoomPercent } = params;
  const filesWidth = Math.max(DEFAULT_FILES_WIDTH_PX, ui.filesPanelEl.getBoundingClientRect().width || 0);
  const outlineWidth = Math.max(DEFAULT_OUTLINE_WIDTH_PX, ui.outlinePanelEl.getBoundingClientRect().width || 0);
  const refsHeight = Math.max(DEFAULT_REFS_HEIGHT_PX, ui.refsPanelEl.getBoundingClientRect().height || 0);
  const filesCollapsedWidth = measureCollapsedPanelWidthPx(
    ui.filesPanelEl,
    FALLBACK_FILES_COLLAPSED_WIDTH_PX,
  );
  const outlineCollapsedWidth = measureCollapsedPanelWidthPx(
    ui.outlinePanelEl,
    FALLBACK_OUTLINE_COLLAPSED_WIDTH_PX,
  );

  return {
    root,
    shellEl: ui.shellEl,
    mainEl: ui.mainEl,
    toolbarEl: ui.toolbarEl,
    filesPanelEl: ui.filesPanelEl,
    outlinePanelEl: ui.outlinePanelEl,
    refsPanelEl: ui.refsPanelEl,
    filesSplitterEl: ui.filesSplitterEl,
    outlineSplitterEl: ui.outlineSplitterEl,
    refsSplitterEl: ui.refsSplitterEl,
    monaco,
    editor,
    manifest,
    fileEntriesById: new Map(manifest.files.map((file) => [file.fileId, file])),
    sortedFileEntries,
    fileCache: new Map(),
    fileLoadPromises: new Map(),
    modelByFileId: new Map(),
    modelLoadPromises: new Map(),
    fileListInitialized: false,
    fileListButtonsById: new Map(),
    symbolsById: new Map(),
    symbolsByName: new Map(),
    navigableSymbolsByName: new Map(),
    symbolsByFileId: new Map(),
    includeSymbolsByFileLine: new Map(),
    referencesBySymbolId: new Map(),
    referencesBySymbolByFileId: new Map(),
    referenceById: new Map(),
    sortedReferencesBySymbolId: new Map(),
    includeEdgesByFileLine: new Map(),
    sortedOutlineByFileId: new Map(),
    legacyAnchorToSymbolId: new Map(),
    filesListEl: ui.filesListEl,
    filesSearchInputEl: ui.filesSearchInputEl,
    filesSearchEmptyEl: ui.filesSearchEmptyEl,
    outlineListEl: ui.outlineListEl,
    refsListEl: ui.refsListEl,
    statusEl: ui.statusEl,
    shortcutsEl: ui.shortcutsEl,
    navBackButtonEl: ui.navBackButtonEl,
    navForwardButtonEl: ui.navForwardButtonEl,
    goDefButtonEl: ui.goDefButtonEl,
    findRefsButtonEl: ui.findRefsButtonEl,
    shareButtonEl: ui.shareButtonEl,
    shareLabelEl: ui.shareLabelEl,
    moreButtonEl: ui.moreButtonEl,
    moreOverlayEl: ui.moreOverlayEl,
    morePopoverEl: ui.morePopoverEl,
    fullShareButtonEl: ui.fullShareButtonEl,
    fullShareLabelEl: ui.fullShareLabelEl,
    zoomOutButtonEl: ui.zoomOutButtonEl,
    zoomInButtonEl: ui.zoomInButtonEl,
    zoomPercentEl: ui.zoomPercentEl,
    filesToggleButtonEl: ui.filesToggleButtonEl,
    outlineToggleButtonEl: ui.outlineToggleButtonEl,
    goDefContextKey: null,
    findRefsContextKey: null,
    currentFileId: "",
    activeSymbolId: null,
    isFilesCollapsed: true,
    isOutlineCollapsed: true,
    filesWidth,
    outlineWidth,
    refsHeight,
    codeZoomPercent: normalizeEditorZoomPercent(initialZoomPercent),
    filesCollapsedWidth,
    outlineCollapsedWidth,
    navBack: [],
    navForward: [],
    currentNav: null,
    flashDecorationIds: [],
    refDecorationIds: [],
    semanticDecorationIds: [],
    semanticHighlightsByFileId: new Map(),
    hasRenderedReferencesPanel: false,
  };
}

function resolveInitialFileId(state: ViewerRuntimeState): string | null {
  const url = new URL(window.location.href);
  const fileFromQuery = url.searchParams.get("file");
  if (fileFromQuery && state.fileEntriesById.has(fileFromQuery)) {
    return fileFromQuery;
  }

  const fileFromRoot = state.root.dataset.fileId || "";
  if (fileFromRoot && state.fileEntriesById.has(fileFromRoot)) {
    return fileFromRoot;
  }

  return state.manifest.files[0]?.fileId || null;
}

// Resolve initial deep-link in priority order: ref > symbol > line > hash > default file.
async function applyInitialNavigation(state: ViewerRuntimeState): Promise<void> {
  const url = new URL(window.location.href);
  const qNav = url.searchParams.get(NAV_SNAPSHOT_QUERY_PARAM);
  if (qNav) {
    const snapshot = decodeNavigationSnapshot(state, qNav);
    if (snapshot) {
      restoreNavigationSnapshot(state, snapshot);
    }
  }
  const qFile = url.searchParams.get("file");
  const hasValidQFile = !!qFile && state.fileEntriesById.has(qFile);
  const qSymbol = url.searchParams.get("symbol");
  const qRef = url.searchParams.get("ref");
  const qLine = Number(url.searchParams.get("line") || 0);
  const qCol = Number(url.searchParams.get("col") || 1);
  const hash = window.location.hash.replace(/^#/, "");
  const initialSymbolId = qSymbol || null;

  if (qRef && initialSymbolId) {
    const ref = state.referenceById.get(qRef);
    if (ref && ref.symbolId === initialSymbolId) {
      await navigateToRange(state, ref.fileId, ref.range, {
        symbolId: ref.symbolId,
        refId: ref.refId,
        updateUrl: true,
        trackHistory: false,
      });
      return;
    }
  }

  if (initialSymbolId) {
    const symbol = state.symbolsById.get(initialSymbolId);
    const isSameAsRequestedFile = !hasValidQFile || symbol?.fileId === qFile;
    if (isNavigableSymbol(symbol) && isSameAsRequestedFile) {
      await navigateToRange(state, symbol.fileId, symbol.range, {
        symbolId: symbol.symbolId,
        updateUrl: true,
        trackHistory: false,
      });
      return;
    }
  }

  if (qLine > 0) {
    await navigateToRange(
      state,
      state.currentFileId,
      lineRange(qLine, qCol),
      { updateUrl: true, trackHistory: false },
    );
    return;
  }

  if (hash) {
    await navigateFromLegacyAnchor(state, hash);
  }
}

function registerCursorSymbolSync(state: ViewerRuntimeState): void {
  state.editor.onDidChangeCursorPosition((event: any) => {
    const model = state.editor.getModel();
    if (!model) return;
    updateInteractionActionAvailability(state);
    const word = getWord(model, event.position);
    if (!word) return;
    const fileId = getFileIdFromModel(model);
    const symbol = closestSymbolByName(
      state.navigableSymbolsByName.get(word) || [],
      fileId,
      event.position.lineNumber,
    );
    if (!isNavigableSymbol(symbol)) return;
    setActiveSymbol(state, symbol.symbolId);
  });
}

// Bootstrap a single viewer root: load Monaco/data, index symbols, bind UI/providers.
async function mountSingle(root: HTMLElement): Promise<void> {
  const versionDir = root.dataset.viewerVersion;
  if (!versionDir) {
    renderError(root, "Missing data-viewer-version");
    return;
  }

  const monaco = await loadMonacoFromCdn();
  const manifest = await fetchJson<ViewerManifest>(`/generated/${versionDir}/viewer/manifest.json`);
  // Tokenizer intrinsic keywords are driven by generated manifest builtins.
  const intrinsicKeywords = Object.keys(manifest.builtinDocs?.intrinsics || {});
  registerShaderLanguages(monaco, { intrinsics: intrinsicKeywords });

  const sortedFileEntries = [...manifest.files].sort((a, b) => a.fileId.localeCompare(b.fileId));
  const symbolIndexPath =
    manifest.symbolIndexPath || `/generated/${versionDir}/viewer/symbols/symbol-index.json`;
  const chunkContext = await resolveSymbolChunkContext(manifest, symbolIndexPath);
  const chunks = await loadSymbolChunksWithCache(manifest, symbolIndexPath, chunkContext);

  const ui = mountLayout(root);
  const initialZoomPercent = loadStoredEditorZoomPercent();
  const editor = monaco.editor.create(ui.editorEl, {
    readOnly: true,
    domReadOnly: true,
    theme: SHADER_VIEWER_THEME,
    minimap: { enabled: true },
    lineNumbers: "on",
    glyphMargin: false,
    scrollBeyondLastLine: false,
    smoothScrolling: true,
    automaticLayout: true,
    fontSize: editorFontSizeFromZoomPercent(initialZoomPercent),
  });
  const state = createViewerRuntimeState({
    root,
    ui,
    monaco,
    editor,
    manifest,
    sortedFileEntries,
    initialZoomPercent,
  });

  for (const chunk of chunks) {
    indexChunkIntoState(state, chunk);
  }

  await registerProviders(state);
  registerLayoutControls(state);
  registerFilesSearchControls(state);
  registerNavigationControls(state);
  registerInteractionBindings(state);
  registerLegacyAnchorBridge(state);

  const initialFileId = resolveInitialFileId(state);
  if (!initialFileId) throw new Error("no initial file");

  await openFile(state, initialFileId, { updateUrl: false });
  updateFileList(state);
  setActiveSymbol(state, state.activeSymbolId);
  await applyInitialNavigation(state);

  if (!state.currentNav) {
    state.currentNav = captureCurrentEditorEntry(state);
    updateNavigationButtons(state);
  }

  registerCursorSymbolSync(state);
}

export function mountShaderCodeViewers(roots: HTMLElement[]): void {
  for (const root of roots) {
    void mountSingle(root).catch((error) => {
      renderError(root, `Shader viewer bootstrap failed: ${String(error?.message || error)}`);
      console.error("[shader-viewer]", error);
    });
  }
}

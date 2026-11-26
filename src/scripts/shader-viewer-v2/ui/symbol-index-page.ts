import type { ViewerV2SymbolKind } from "../types";

export type ViewerV2IndexSymbolEntry = {
  id: string;
  name: string;
  kind: ViewerV2SymbolKind;
  fileId: string;
  line: number;
  col: number;
  domain: string;
  detail: string;
  searchText: string;
  symbolPagePath?: string; // `/symbol/<name>/` when the name has a symbol page
};

export type RenderSymbolIndexPageOptions = {
  entries: ViewerV2IndexSymbolEntry[];
  query: string;
  kindFilter: string;
  maxItems?: number;
  listEl: HTMLElement;
  emptyEl: HTMLElement;
  onNavigate: (entry: ViewerV2IndexSymbolEntry) => void;
  getPositionLabel: (entry: ViewerV2IndexSymbolEntry) => string;
  goToLabel: string;
  symbolPageLabel?: string;
};

export type RenderSymbolIndexPageResult = {
  total: number;
  matched: number;
  visible: number;
  truncated: boolean;
};

function normalize(value: string): string {
  return String(value || "").trim().toLowerCase();
}

export type RenderSymbolIndexEntriesOptions = Omit<RenderSymbolIndexPageOptions, "query" | "kindFilter">;

export type RenderSymbolIndexEntriesResult = {
  visible: number;
  truncated: boolean;
};

// One compact row per result (plan §9 R7 step 1): kind badge, name, signature
// or value, and file:line on the right. The whole row opens the definition;
// the symbol page link shows on hover or focus. Rows are drawn in chunks as
// the list scrolls, so every result is reachable (no fixed cap).
const CHUNK = 200;
let chunkObserver: IntersectionObserver | null = null;

function indexRow(entry: ViewerV2IndexSymbolEntry, options: RenderSymbolIndexEntriesOptions): HTMLElement {
  const row = document.createElement("div");
  row.className = "shader-viewer-v2-index-row";
  const open = document.createElement("button");
  open.type = "button";
  open.className = "shader-viewer-v2-index-open";
  open.title = `${options.goToLabel}: ${entry.name} — ${options.getPositionLabel(entry)}`;
  const badge = document.createElement("span");
  badge.className = `shader-viewer-v2-outline-badge is-${entry.kind}`;
  badge.textContent = ({ function: "f", macro: "M", struct: "S", variable: "v", field: "·", cbuffer: "C" } as Record<string, string>)[entry.kind] ?? entry.kind.slice(0, 1);
  badge.setAttribute("aria-hidden", "true");
  const name = document.createElement("span");
  name.className = "shader-viewer-v2-index-row-name";
  name.textContent = entry.name;
  const detail = document.createElement("span");
  detail.className = "shader-viewer-v2-index-row-detail";
  detail.textContent = entry.detail && entry.detail !== entry.name ? entry.detail : "";
  const where = document.createElement("span");
  where.className = "shader-viewer-v2-index-row-where";
  where.textContent = `${entry.fileId.slice(entry.fileId.lastIndexOf("/") + 1)}:${entry.line}`;
  open.append(badge, name, detail, where);
  open.addEventListener("click", () => options.onNavigate(entry));
  row.appendChild(open);
  if (entry.symbolPagePath && options.symbolPageLabel) {
    const page = document.createElement("a");
    page.className = "shader-viewer-v2-index-row-page";
    page.href = entry.symbolPagePath;
    page.textContent = options.symbolPageLabel;
    page.dataset.ideIndexSymbolPageLink = "";
    row.appendChild(page);
  }
  return row;
}

export function renderSymbolIndexEntries(options: RenderSymbolIndexEntriesOptions): RenderSymbolIndexEntriesResult {
  chunkObserver?.disconnect();
  chunkObserver = null;
  options.listEl.replaceChildren();
  options.listEl.classList.add("shader-viewer-v2-index-rows");
  let drawn = 0;
  const sentinel = document.createElement("div");
  sentinel.className = "shader-viewer-v2-index-sentinel";
  const drawChunk = () => {
    const fragment = document.createDocumentFragment();
    for (const entry of options.entries.slice(drawn, drawn + CHUNK)) fragment.appendChild(indexRow(entry, options));
    drawn = Math.min(options.entries.length, drawn + CHUNK);
    options.listEl.insertBefore(fragment, sentinel.isConnected ? sentinel : null);
    if (drawn >= options.entries.length) {
      sentinel.remove();
      chunkObserver?.disconnect();
    }
  };
  options.listEl.appendChild(sentinel);
  drawChunk();
  if (drawn < options.entries.length && "IntersectionObserver" in window) {
    chunkObserver = new IntersectionObserver((records) => {
      if (records.some((r) => r.isIntersecting)) drawChunk();
    }, { rootMargin: "600px" });
    chunkObserver.observe(sentinel);
  }
  options.emptyEl.hidden = options.entries.length > 0;
  return { visible: options.entries.length, truncated: false };
}

export function renderSymbolIndexPage(options: RenderSymbolIndexPageOptions): RenderSymbolIndexPageResult {
  const query = normalize(options.query);
  const kindFilter = normalize(options.kindFilter);

  const filtered = options.entries.filter((entry) => {
    if (kindFilter && kindFilter !== "all" && normalize(entry.kind) !== kindFilter) {
      return false;
    }
    if (!query) return true;
    return entry.searchText.includes(query);
  });

  const rendered = renderSymbolIndexEntries({
    entries: filtered,
    maxItems: options.maxItems,
    listEl: options.listEl,
    emptyEl: options.emptyEl,
    onNavigate: options.onNavigate,
    getPositionLabel: options.getPositionLabel,
    goToLabel: options.goToLabel,
    symbolPageLabel: options.symbolPageLabel,
  });

  return {
    total: options.entries.length,
    matched: filtered.length,
    visible: rendered.visible,
    truncated: rendered.truncated,
  };
}

// ↓ from the search box goes to the first row; ↑/↓ move between rows; ↑ on
// the first row returns to the search box. Enter opens (native button).
export function bindIndexKeyboard(searchInput: HTMLInputElement, listEl: HTMLElement): void {
  const rows = () => Array.from(listEl.querySelectorAll<HTMLButtonElement>(".shader-viewer-v2-index-open"));
  searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown") return;
    const first = rows()[0];
    if (!first) return;
    event.preventDefault();
    first.focus();
  });
  listEl.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const list = rows();
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    event.preventDefault();
    if (event.key === "ArrowUp" && at === 0) {
      searchInput.focus();
      return;
    }
    const next = list[at + (event.key === "ArrowDown" ? 1 : -1)];
    next?.focus();
    next?.scrollIntoView({ block: "nearest" });
  });
}

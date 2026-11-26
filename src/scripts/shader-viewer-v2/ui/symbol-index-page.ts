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

export function renderSymbolIndexEntries(options: RenderSymbolIndexEntriesOptions): RenderSymbolIndexEntriesResult {
  const maxItems = Math.max(40, Math.floor(Number(options.maxItems || 400)));
  const visible = options.entries.slice(0, maxItems);

  options.listEl.innerHTML = "";
  for (const entry of visible) {
    const navigate = () => {
      options.onNavigate(entry);
    };

    const row = document.createElement("article");
    row.className = "shader-viewer-v2-index-item";

    const head = document.createElement("div");
    head.className = "shader-viewer-v2-index-item-head";

    const kind = document.createElement("span");
    kind.className = "shader-viewer-v2-index-kind";
    kind.textContent = entry.kind;
    head.appendChild(kind);

    const name = document.createElement("button");
    name.type = "button";
    name.className = "shader-viewer-v2-index-name shader-viewer-v2-index-link";
    name.textContent = entry.name;
    name.title = `${options.goToLabel}: ${entry.name}`;
    name.addEventListener("click", navigate);
    head.appendChild(name);

    const domain = document.createElement("span");
    domain.className = "shader-viewer-v2-index-domain";
    domain.textContent = entry.domain;
    head.appendChild(domain);

    row.appendChild(head);

    if (entry.detail) {
      const detail = document.createElement("p");
      detail.className = "shader-viewer-v2-index-detail";
      detail.textContent = entry.detail;
      row.appendChild(detail);
    }

    const foot = document.createElement("div");
    foot.className = "shader-viewer-v2-index-item-foot";

    const pos = document.createElement("button");
    pos.type = "button";
    pos.className = "shader-viewer-v2-index-position shader-viewer-v2-index-link";
    pos.textContent = options.getPositionLabel(entry);
    pos.title = options.goToLabel;
    pos.addEventListener("click", navigate);
    foot.appendChild(pos);

    const goTo = document.createElement("button");
    goTo.type = "button";
    goTo.className = "shader-viewer-v2-btn shader-viewer-v2-index-go";
    goTo.textContent = options.goToLabel;
    goTo.title = options.goToLabel;
    goTo.addEventListener("click", navigate);
    foot.appendChild(goTo);

    if (entry.symbolPagePath && options.symbolPageLabel) {
      const page = document.createElement("a");
      page.className = "shader-viewer-v2-btn shader-viewer-v2-index-go";
      page.href = entry.symbolPagePath;
      page.textContent = options.symbolPageLabel;
      page.dataset.ideIndexSymbolPageLink = "";
      foot.appendChild(page);
    }

    row.appendChild(foot);
    options.listEl.appendChild(row);
  }

  options.emptyEl.hidden = visible.length > 0;
  return {
    visible: visible.length,
    truncated: options.entries.length > visible.length,
  };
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

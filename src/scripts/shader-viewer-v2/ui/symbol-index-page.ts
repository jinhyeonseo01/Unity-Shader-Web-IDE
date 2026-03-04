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

export function renderSymbolIndexPage(options: RenderSymbolIndexPageOptions): RenderSymbolIndexPageResult {
  const query = normalize(options.query);
  const kindFilter = normalize(options.kindFilter);
  const maxItems = Math.max(40, Math.floor(Number(options.maxItems || 400)));

  const filtered = options.entries.filter((entry) => {
    if (kindFilter && kindFilter !== "all" && normalize(entry.kind) !== kindFilter) {
      return false;
    }
    if (!query) return true;
    return entry.searchText.includes(query);
  });

  const visible = filtered.slice(0, maxItems);

  options.listEl.innerHTML = "";
  for (const entry of visible) {
    const row = document.createElement("article");
    row.className = "shader-viewer-v2-index-item";

    const head = document.createElement("div");
    head.className = "shader-viewer-v2-index-item-head";

    const kind = document.createElement("span");
    kind.className = "shader-viewer-v2-index-kind";
    kind.textContent = entry.kind;
    head.appendChild(kind);

    const name = document.createElement("strong");
    name.className = "shader-viewer-v2-index-name";
    name.textContent = entry.name;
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

    const pos = document.createElement("code");
    pos.className = "shader-viewer-v2-index-position";
    pos.textContent = options.getPositionLabel(entry);
    foot.appendChild(pos);

    const goTo = document.createElement("button");
    goTo.type = "button";
    goTo.className = "shader-viewer-v2-btn shader-viewer-v2-btn--subtle shader-viewer-v2-index-go";
    goTo.textContent = options.goToLabel;
    goTo.title = options.goToLabel;
    goTo.addEventListener("click", () => {
      options.onNavigate(entry);
    });
    foot.appendChild(goTo);

    row.appendChild(foot);
    options.listEl.appendChild(row);
  }

  options.emptyEl.hidden = visible.length > 0;

  return {
    total: options.entries.length,
    matched: filtered.length,
    visible: visible.length,
    truncated: filtered.length > visible.length,
  };
}

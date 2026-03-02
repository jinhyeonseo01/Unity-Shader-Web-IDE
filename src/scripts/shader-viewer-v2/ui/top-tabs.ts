import type { ViewerV2FileEntry } from "../types";

export type RenderTopTabsOptions = {
  tabFileIds: string[];
  activeFileId: string | null;
  filesById: Map<string, ViewerV2FileEntry>;
  containerEl: HTMLElement;
  onSelect: (fileId: string) => void;
  onClose: (fileId: string) => void;
};

function toTabLabel(fileId: string): string {
  const normalized = fileId.replace(/\\/g, "/");
  const segments = normalized.split("/");
  return segments[segments.length - 1] || fileId;
}

export function renderTopTabs(options: RenderTopTabsOptions): void {
  const { tabFileIds, activeFileId, filesById, containerEl } = options;
  containerEl.innerHTML = "";

  if (tabFileIds.length === 0) {
    const empty = document.createElement("p");
    empty.className = "shader-viewer-v2-tabs-empty";
    empty.textContent = "No file opened.";
    containerEl.appendChild(empty);
    return;
  }

  const isSingleTab = tabFileIds.length <= 1;
  for (const fileId of tabFileIds) {
    const fileEntry = filesById.get(fileId);
    const item = document.createElement("div");
    item.className = `shader-viewer-v2-tab${fileId === activeFileId ? " is-active" : ""}`;

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "shader-viewer-v2-tab-select";
    selectButton.textContent = toTabLabel(fileId);
    selectButton.title = fileEntry?.fileId || fileId;
    selectButton.addEventListener("click", () => {
      options.onSelect(fileId);
    });
    item.appendChild(selectButton);

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "shader-viewer-v2-tab-close";
    closeButton.textContent = "x";
    closeButton.ariaLabel = `Close ${selectButton.textContent}`;
    closeButton.title = "Close tab";
    closeButton.disabled = isSingleTab;
    closeButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onClose(fileId);
    });
    item.appendChild(closeButton);

    containerEl.appendChild(item);
  }
}


import type { ViewerV2FileEntry } from "../types";

export type RenderTopTabsOptions = {
  tabFileIds: string[];
  activeFileId: string | null;
  filesById: Map<string, ViewerV2FileEntry>;
  containerEl: HTMLElement;
  tabLabelById?: Record<string, string>;
  isTabClosable?: (fileId: string, tabCount: number) => boolean;
  labels?: {
    emptyText: string;
    closeTabTitle: string;
    closeTabAria: (tabLabel: string) => string;
  };
  onSelect: (fileId: string) => void;
  onClose: (fileId: string) => void;
  onReorder: (draggedFileId: string, targetFileId: string, placement: "before" | "after") => void;
  onReorderToEnd: (draggedFileId: string) => void;
  onContextMenu?: (fileId: string, point: { x: number; y: number }) => void;
};

function toTabLabel(fileId: string): string {
  const normalized = fileId.replace(/\\/g, "/");
  const segments = normalized.split("/");
  return segments[segments.length - 1] || fileId;
}

export function renderTopTabs(options: RenderTopTabsOptions): void {
  const { tabFileIds, activeFileId, filesById, containerEl } = options;
  const labels = options.labels || {
    emptyText: "No file opened.",
    closeTabTitle: "Close tab",
    closeTabAria: (tabLabel: string) => `Close ${tabLabel}`,
  };
  containerEl.innerHTML = "";
  let draggedFileId: string | null = null;

  function clearDropClasses(): void {
    const nodes = containerEl.querySelectorAll<HTMLElement>(".shader-viewer-v2-tab");
    for (const node of nodes) {
      node.classList.remove("is-drop-before", "is-drop-after", "is-dragging");
    }
  }

  function resolvePlacement(event: DragEvent, targetEl: HTMLElement): "before" | "after" {
    const rect = targetEl.getBoundingClientRect();
    const midX = rect.left + rect.width * 0.5;
    return event.clientX < midX ? "before" : "after";
  }

  if (tabFileIds.length === 0) {
    const empty = document.createElement("p");
    empty.className = "shader-viewer-v2-tabs-empty";
    empty.textContent = labels.emptyText;
    containerEl.appendChild(empty);
    return;
  }

  // Allow dropping on the blank tail area to move a tab to the very end.
  containerEl.addEventListener("dragover", (event) => {
    if (!draggedFileId) return;
    const target = event.target as HTMLElement | null;
    const tabTarget = target?.closest?.(".shader-viewer-v2-tab");
    if (tabTarget) return;
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "move";
    }
    clearDropClasses();
    const lastTab = containerEl.querySelector<HTMLElement>(".shader-viewer-v2-tab:last-child");
    lastTab?.classList.add("is-drop-after");
  });

  containerEl.addEventListener("drop", (event) => {
    if (!draggedFileId) return;
    const target = event.target as HTMLElement | null;
    const tabTarget = target?.closest?.(".shader-viewer-v2-tab");
    if (tabTarget) return;
    event.preventDefault();
    options.onReorderToEnd(draggedFileId);
    clearDropClasses();
    draggedFileId = null;
  });

  for (const fileId of tabFileIds) {
    const fileEntry = filesById.get(fileId);
    const tabLabel = options.tabLabelById?.[fileId] || toTabLabel(fileId);
    const canClose = options.isTabClosable ? options.isTabClosable(fileId, tabFileIds.length) : true;
    const item = document.createElement("div");
    item.className = `shader-viewer-v2-tab${fileId === activeFileId ? " is-active" : ""}`;
    item.draggable = true;
    item.dataset.fileId = fileId;

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "shader-viewer-v2-tab-select";
    selectButton.textContent = tabLabel;
    selectButton.draggable = false;
    selectButton.title = fileEntry?.fileId || tabLabel;
    selectButton.addEventListener("click", () => {
      options.onSelect(fileId);
    });
    item.appendChild(selectButton);

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "shader-viewer-v2-tab-close";
    closeButton.textContent = "×";
    closeButton.ariaLabel = labels.closeTabAria(selectButton.textContent || "");
    closeButton.title = labels.closeTabTitle;
    closeButton.disabled = !canClose;
    closeButton.draggable = false;
    closeButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      options.onClose(fileId);
    });
    item.appendChild(closeButton);

    // Middle-click close behavior to align with common desktop IDE tabs.
    item.addEventListener("auxclick", (event) => {
      if (event.button !== 1) return;
      if (!canClose) return;
      event.preventDefault();
      event.stopPropagation();
      options.onClose(fileId);
    });

    if (options.onContextMenu) {
      item.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        options.onContextMenu?.(fileId, { x: event.clientX, y: event.clientY });
      });
    }

    // HTML5 drag-and-drop reorder: source tab id is tracked in-memory.
    item.addEventListener("dragstart", (event) => {
      draggedFileId = fileId;
      item.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", fileId);
      }
    });

    item.addEventListener("dragover", (event) => {
      if (!draggedFileId || draggedFileId === fileId) return;
      event.preventDefault();
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "move";
      }
      const placement = resolvePlacement(event, item);
      clearDropClasses();
      item.classList.add(placement === "before" ? "is-drop-before" : "is-drop-after");
    });

    item.addEventListener("drop", (event) => {
      if (!draggedFileId || draggedFileId === fileId) return;
      event.preventDefault();
      const placement = resolvePlacement(event, item);
      options.onReorder(draggedFileId, fileId, placement);
      clearDropClasses();
      draggedFileId = null;
    });

    item.addEventListener("dragend", () => {
      clearDropClasses();
      draggedFileId = null;
    });

    containerEl.appendChild(item);
  }
}

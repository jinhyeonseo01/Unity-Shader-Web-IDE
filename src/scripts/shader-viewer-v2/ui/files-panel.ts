import type { ViewerV2FileEntry } from "../types";

export type RenderFilesPanelOptions = {
  files: ViewerV2FileEntry[];
  query: string;
  activeFileId: string | null;
  listEl: HTMLElement;
  emptyEl: HTMLElement;
  onSelect: (fileId: string) => void;
  onContextMenu?: (fileId: string, point: { x: number; y: number }) => void;
  quickStart?: {
    title: string;
    fileIds: string[];
  };
};

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function renderFilesPanel(options: RenderFilesPanelOptions): void {
  const query = normalize(options.query);
  const filesById = new Map(options.files.map((file) => [file.fileId, file]));
  const filtered = !query
    ? options.files
    : options.files.filter((file) => {
      const id = file.fileId.toLowerCase();
      const path = file.routePath.toLowerCase();
      return id.includes(query) || path.includes(query);
    });

  options.listEl.innerHTML = "";
  if (options.quickStart && options.quickStart.fileIds.length > 0) {
    const section = document.createElement("section");
    section.className = "shader-viewer-v2-quickstart-list";
    const heading = document.createElement("p");
    heading.className = "shader-viewer-v2-quickstart-list-title";
    heading.textContent = options.quickStart.title;
    section.appendChild(heading);

    const group = document.createElement("div");
    group.className = "shader-viewer-v2-quickstart-list-items";
    for (const fileId of options.quickStart.fileIds) {
      const file = filesById.get(fileId);
      if (!file) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = `shader-viewer-v2-item shader-viewer-v2-item--quickstart${file.fileId === options.activeFileId ? " is-active" : ""}`;
      button.textContent = file.fileId;
      button.title = file.fileId;
      button.addEventListener("click", () => options.onSelect(file.fileId));
      if (options.onContextMenu) {
        button.addEventListener("contextmenu", (event) => {
          event.preventDefault();
          options.onContextMenu?.(file.fileId, { x: event.clientX, y: event.clientY });
        });
      }
      group.appendChild(button);
    }
    section.appendChild(group);
    options.listEl.appendChild(section);
  }

  for (const file of filtered) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `shader-viewer-v2-item${file.fileId === options.activeFileId ? " is-active" : ""}`;
    button.textContent = file.fileId;
    button.title = file.fileId;
    button.addEventListener("click", () => options.onSelect(file.fileId));
    if (options.onContextMenu) {
      button.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        options.onContextMenu?.(file.fileId, { x: event.clientX, y: event.clientY });
      });
    }
    options.listEl.appendChild(button);
  }

  options.emptyEl.hidden = filtered.length > 0;
}


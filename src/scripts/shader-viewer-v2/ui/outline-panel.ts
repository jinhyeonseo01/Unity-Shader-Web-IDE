import type { ViewerV2OutlineItem } from "../types";

export type RenderOutlineOptions = {
  outline: ViewerV2OutlineItem[];
  listEl: HTMLElement;
  emptyText?: string;
  onSelect: (line: number, col: number) => void;
};

export function renderOutlinePanel(options: RenderOutlineOptions): void {
  options.listEl.innerHTML = "";
  for (const item of options.outline) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shader-viewer-v2-item";
    button.title = `${item.kind} ${item.name}`;
    button.textContent = `${item.kind} ${item.name}`;
    button.addEventListener("click", () => {
      options.onSelect(item.range.start.line, item.range.start.col);
    });
    options.listEl.appendChild(button);
  }

  if (options.outline.length === 0) {
    const empty = document.createElement("p");
    empty.className = "shader-viewer-v2-empty";
    empty.textContent = options.emptyText || "No symbols in this file.";
    options.listEl.appendChild(empty);
  }
}


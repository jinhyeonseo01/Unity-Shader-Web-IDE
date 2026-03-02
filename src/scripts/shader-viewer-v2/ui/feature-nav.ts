import type { ViewerV2WorkbenchPage } from "../state/workbench-state";
import type { ViewerV2WorkbenchPageId } from "../state/workbench-state";

export type RenderFeatureNavOptions = {
  pages: ViewerV2WorkbenchPage[];
  activePageId: ViewerV2WorkbenchPageId;
  containerEl: HTMLElement;
  onSelect: (pageId: ViewerV2WorkbenchPageId) => void;
};

export function renderFeatureNav(options: RenderFeatureNavOptions): void {
  options.containerEl.innerHTML = "";
  for (const page of options.pages) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `shader-viewer-v2-feature-btn${page.pageId === options.activePageId ? " is-active" : ""}`;
    button.textContent = page.label;
    button.title = page.description;
    button.setAttribute("data-svv2-feature", page.pageId);
    button.addEventListener("click", () => {
      options.onSelect(page.pageId);
    });
    options.containerEl.appendChild(button);
  }
}


import type { ViewerV2WorkbenchPage } from "../state/workbench-state";
import type { ViewerV2WorkbenchPageId } from "../state/workbench-state";

export type ViewerV2WorkbenchPageRoutes = Record<ViewerV2WorkbenchPageId, string>;

export type RenderFeatureNavOptions = {
  pages: ViewerV2WorkbenchPage[];
  activePageId: ViewerV2WorkbenchPageId;
  pageRoutes: ViewerV2WorkbenchPageRoutes;
  containerEl: HTMLElement;
};

export function renderFeatureNav(options: RenderFeatureNavOptions): void {
  options.containerEl.innerHTML = "";
  for (const page of options.pages) {
    const link = document.createElement("a");
    link.className = `shader-viewer-v2-feature-btn${page.pageId === options.activePageId ? " is-active" : ""}`;
    link.textContent = page.label;
    link.title = page.description;
    link.href = options.pageRoutes[page.pageId] || "#";
    link.setAttribute("data-svv2-feature", page.pageId);
    if (page.pageId === options.activePageId) {
      link.setAttribute("aria-current", "page");
    }
    options.containerEl.appendChild(link);
  }
}


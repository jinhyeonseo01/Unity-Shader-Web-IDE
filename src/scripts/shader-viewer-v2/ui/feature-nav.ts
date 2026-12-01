import type { ViewerV2WorkbenchPage } from "../state/workbench-state";
import type { ViewerV2WorkbenchPageId } from "../state/workbench-state";
import { createLucideIcon } from "./layout-icons";
import { ChevronDown } from "lucide";

export type ViewerV2WorkbenchPageRoutes = Record<ViewerV2WorkbenchPageId, string>;

export type RenderFeatureNavOptions = {
  pages: ViewerV2WorkbenchPage[];
  activePageId: ViewerV2WorkbenchPageId;
  pageRoutes: ViewerV2WorkbenchPageRoutes;
  containerEl: HTMLElement;
  /** Plain links to pages outside the workbench, placed after the given tab. */
  extraLinks?: Array<{ id: string; afterPageId: ViewerV2WorkbenchPageId; label: string; description: string; href: string }>;
  /** Tooltip of the phone menu button. */
  menuTitle?: string;
};

const MENU_OPEN_CLASS = "is-menu-open";
const dismissBound = new WeakSet<HTMLElement>();

/**
 * Page links of the top bar. Wide screens show them in a row. Phones (plan §9
 * R4, 2026-12-01) show one button with the current page's name instead; it
 * opens the same links as a list under the top bar (CSS decides which one
 * shows, so nothing here depends on the width).
 */
export function renderFeatureNav(options: RenderFeatureNavOptions): void {
  const { containerEl } = options;
  containerEl.classList.remove(MENU_OPEN_CLASS);
  containerEl.innerHTML = "";

  const listEl = document.createElement("div");
  listEl.className = "shader-viewer-v2-feature-list";
  listEl.id = `${containerEl.id || "svv2-feature-nav"}-list`;
  let activeLabel = "";
  for (const page of options.pages) {
    const isActive = page.pageId === options.activePageId;
    const link = document.createElement("a");
    link.className = `shader-viewer-v2-feature-btn${isActive ? " is-active" : ""}`;
    link.textContent = page.label;
    link.title = page.description;
    link.href = options.pageRoutes[page.pageId] || "#";
    link.setAttribute("data-svv2-feature", page.pageId);
    if (isActive) {
      link.setAttribute("aria-current", "page");
      activeLabel = page.label;
    }
    listEl.appendChild(link);
    for (const extra of options.extraLinks ?? []) {
      if (extra.afterPageId !== page.pageId) continue;
      const extraLink = document.createElement("a");
      extraLink.className = "shader-viewer-v2-feature-btn";
      extraLink.textContent = extra.label;
      extraLink.title = extra.description;
      extraLink.href = extra.href;
      extraLink.setAttribute("data-svv2-feature-link", extra.id);
      listEl.appendChild(extraLink);
    }
  }

  const menuButton = document.createElement("button");
  menuButton.type = "button";
  menuButton.className = "shader-viewer-v2-feature-menu-btn";
  menuButton.setAttribute("aria-haspopup", "true");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-controls", listEl.id);
  if (options.menuTitle) menuButton.title = options.menuTitle;
  const labelEl = document.createElement("span");
  labelEl.className = "shader-viewer-v2-feature-menu-label";
  labelEl.textContent = activeLabel || options.pages[0]?.label || "";
  menuButton.appendChild(labelEl);
  menuButton.appendChild(createLucideIcon(ChevronDown, "shader-viewer-v2-feature-menu-chevron"));
  menuButton.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenuOpen(containerEl, !containerEl.classList.contains(MENU_OPEN_CLASS));
  });

  containerEl.appendChild(menuButton);
  containerEl.appendChild(listEl);
  bindMenuDismiss(containerEl);
}

function setMenuOpen(containerEl: HTMLElement, open: boolean): void {
  containerEl.classList.toggle(MENU_OPEN_CLASS, open);
  containerEl.querySelector(".shader-viewer-v2-feature-menu-btn")?.setAttribute("aria-expanded", open ? "true" : "false");
}

// Once per nav element: a tap outside, Escape, or picking a link closes the list.
function bindMenuDismiss(containerEl: HTMLElement): void {
  if (dismissBound.has(containerEl)) return;
  dismissBound.add(containerEl);
  document.addEventListener("pointerdown", (event) => {
    if (!containerEl.classList.contains(MENU_OPEN_CLASS)) return;
    if (event.target instanceof Node && containerEl.contains(event.target)) return;
    setMenuOpen(containerEl, false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !containerEl.classList.contains(MENU_OPEN_CLASS)) return;
    setMenuOpen(containerEl, false);
    containerEl.querySelector<HTMLElement>(".shader-viewer-v2-feature-menu-btn")?.focus();
  });
  containerEl.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) setMenuOpen(containerEl, false);
  });
}

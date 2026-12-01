import {
  ArrowLeft,
  ArrowRight,
  CodeXml,
  Download,
  ExternalLink,
  FilePlus,
  FolderGit2,
  FolderOpen,
  FolderPlus,
  FolderTree,
  ListFilter,
  ListTree,
  Minus,
  Plus,
  Languages,
  Link,
  EllipsisVertical,
  SlidersHorizontal,
  X,
} from "lucide";

type IconNode = Array<[tag: string, attrs: Record<string, string | number | undefined>]>;

const SVG_NS = "http://www.w3.org/2000/svg";
export function createSvgElement<K extends keyof SVGElementTagNameMap>(tagName: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tagName);
}

export function createLucideIcon(iconNode: IconNode, className: string): SVGSVGElement {
  const iconEl = createSvgElement("svg");
  iconEl.setAttribute("viewBox", "0 0 24 24");
  iconEl.setAttribute("fill", "none");
  iconEl.setAttribute("stroke", "currentColor");
  iconEl.setAttribute("stroke-width", "2");
  iconEl.setAttribute("stroke-linecap", "round");
  iconEl.setAttribute("stroke-linejoin", "round");
  iconEl.setAttribute("aria-hidden", "true");
  iconEl.setAttribute("focusable", "false");
  iconEl.setAttribute("class", className);

  for (const [tagName, attrs] of iconNode) {
    const child = document.createElementNS(SVG_NS, tagName);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined) continue;
      child.setAttribute(name, String(value));
    }
    iconEl.appendChild(child);
  }

  return iconEl;
}

export function replaceLayoutIcon(host: HTMLElement | null, iconNode: IconNode, className = "shader-viewer-v2-action-icon"): void {
  if (!host) return;
  host.replaceChildren(createLucideIcon(iconNode, className));
}

/** Rail buttons of the side panels show what the panel holds (file tree,
 *  outline); the open state is the pressed look of the button (2026-11-27). */
export const SIDE_PANEL_ICONS = { files: FolderTree as IconNode, outline: ListTree as IconNode } as const;


export function mountLayoutIcons(root: HTMLElement): void {
  const iconHosts: Array<[selector: string, icon: IconNode]> = [
    ["[data-svv2-icon-language]", Languages as IconNode],
    ["[data-svv2-icon-github]", FolderGit2 as IconNode],
    ["[data-svv2-icon-external]", ExternalLink as IconNode],
    ["[data-svv2-icon-create-folder]", FolderPlus as IconNode],
    ["[data-svv2-icon-create-file]", FilePlus as IconNode],
    ["[data-svv2-icon-load-zip]", FolderOpen as IconNode],
    ["[data-svv2-icon-export-zip]", Download as IconNode],
    ["[data-svv2-icon-workspace-menu]", EllipsisVertical as IconNode],
    ["[data-svv2-icon-highlight-settings]", SlidersHorizontal as IconNode],
    ["[data-svv2-icon-files-filter]", ListFilter as IconNode],
    ["[data-svv2-icon-highlight-settings-close]", X as IconNode],
    ["[data-svv2-icon-nav-back]", ArrowLeft as IconNode],
    ["[data-svv2-icon-nav-forward]", ArrowRight as IconNode],
    ["[data-svv2-icon-export]", Download as IconNode],
    ["[data-svv2-icon-share]", Link as IconNode],
    ["[data-svv2-icon-embed]", CodeXml as IconNode],
    ["[data-svv2-icon-zoom-out]", Minus as IconNode],
    ["[data-svv2-icon-zoom-in]", Plus as IconNode],
  ];
  for (const [selector, icon] of iconHosts) {
    const host = root.querySelector<HTMLElement>(selector);
    if (!host) continue;
    host.replaceChildren(createLucideIcon(icon, "shader-viewer-v2-action-icon"));
  }
}

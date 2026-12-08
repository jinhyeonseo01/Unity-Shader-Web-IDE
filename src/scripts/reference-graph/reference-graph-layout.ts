import {
  ChevronLeft,
  ChevronRight,
  LocateFixed,
  Maximize,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Settings2,
} from "lucide";
import { formatReferenceGraphText, type RefGraphTextParams, type ReferenceGraphLocale, type ReferenceGraphTextKey } from "./i18n";
import type { MountedRefGraphLayout } from "./reference-graph-runtime-types";
import {
  DEFAULT_FORCE_TUNING,
  DEFAULT_MAX_DEPTH,
  DEFAULT_SIMULATION_ACTIVE_FPS,
  MAX_MAX_DEPTH,
  MAX_SIMULATION_ACTIVE_FPS,
  MIN_MAX_DEPTH,
  MIN_SIMULATION_ACTIVE_FPS,
  WORLD_GRID_EXTENT,
  WORLD_GRID_MAJOR_STEP,
  WORLD_GRID_MINOR_STEP,
} from "./reference-graph-runtime-types";

const SVG_NS = "http://www.w3.org/2000/svg";
type IconNode = Array<[tag: string, attrs: Record<string, string | number | undefined>]>;
type LucideIconOptions = string | Record<string, string | number | undefined>;

export function createSvgElement<K extends keyof SVGElementTagNameMap>(tagName: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tagName);
}

export function createLucideIcon(iconNode: IconNode, options: LucideIconOptions): SVGSVGElement {
  const iconEl = createSvgElement("svg");
  iconEl.setAttribute("viewBox", "0 0 24 24");
  iconEl.setAttribute("fill", "none");
  iconEl.setAttribute("stroke", "currentColor");
  iconEl.setAttribute("stroke-width", "2");
  iconEl.setAttribute("stroke-linecap", "round");
  iconEl.setAttribute("stroke-linejoin", "round");
  iconEl.setAttribute("aria-hidden", "true");
  const attrs = typeof options === "string" ? { class: options } : options;
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined) continue;
    iconEl.setAttribute(name, String(value));
  }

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

export function mountLayoutIcons(root: HTMLElement): void {
  const searchIconHost = root.querySelector<HTMLElement>("[data-rg-search-icon]");
  if (searchIconHost) {
    searchIconHost.replaceChildren(createLucideIcon(Search as IconNode, "shader-refgraph-control-icon"));
  }

  const historyBackIconHost = root.querySelector<HTMLElement>("[data-rg-history-back-icon]");
  if (historyBackIconHost) {
    historyBackIconHost.replaceChildren(createLucideIcon(ChevronLeft as IconNode, "shader-refgraph-control-icon"));
  }

  const historyForwardIconHost = root.querySelector<HTMLElement>("[data-rg-history-forward-icon]");
  if (historyForwardIconHost) {
    historyForwardIconHost.replaceChildren(
      createLucideIcon(ChevronRight as IconNode, "shader-refgraph-control-icon"),
    );
  }

  const resetIconHost = root.querySelector<HTMLElement>("[data-rg-reset-icon]");
  if (resetIconHost) {
    resetIconHost.replaceChildren(createLucideIcon(RefreshCw as IconNode, "shader-refgraph-control-icon"));
  }

  const settingsIconHost = root.querySelector<HTMLElement>("[data-rg-settings-icon]");
  if (settingsIconHost) {
    settingsIconHost.replaceChildren(createLucideIcon(Settings2 as IconNode, "shader-refgraph-control-icon"));
  }

  const zoomIcons: Array<[string, IconNode]> = [
    ["[data-rg-zoom-out]", Minus as IconNode],
    ["[data-rg-zoom-in]", Plus as IconNode],
    ["[data-rg-zoom-fit]", Maximize as IconNode],
    ["[data-rg-zoom-root]", LocateFixed as IconNode],
  ];
  for (const [selector, icon] of zoomIcons) {
    root.querySelector<HTMLElement>(selector)?.replaceChildren(createLucideIcon(icon, "shader-refgraph-control-icon"));
  }
}

export function renderError(root: HTMLElement, message: string): void {
  root.innerHTML = "";
  const error = document.createElement("div");
  error.className = "shader-viewer-error";
  error.textContent = message;
  root.appendChild(error);
}

export function mountLayout(root: HTMLElement, locale: ReferenceGraphLocale): MountedRefGraphLayout {
  const t = (key: ReferenceGraphTextKey, params?: RefGraphTextParams) =>
    formatReferenceGraphText(locale, key, params);
  const markerId = `shader-refgraph-arrow-${Math.random().toString(36).slice(2, 10)}`;
  const worldGridMinorId = `shader-refgraph-world-grid-minor-${markerId}`;
  const worldGridMajorId = `shader-refgraph-world-grid-major-${markerId}`;
  const searchInputId = `shader-refgraph-search-${markerId}`;
  const depthRangeId = `shader-refgraph-depth-${markerId}`;
  const frameRateRangeId = `shader-refgraph-framerate-${markerId}`;
  const centerRangeId = `shader-refgraph-center-${markerId}`;
  const repulsionRangeId = `shader-refgraph-repulsion-${markerId}`;
  const linkRangeId = `shader-refgraph-link-${markerId}`;
  const radialRangeId = `shader-refgraph-radial-${markerId}`;
  const linkDistanceRangeId = `shader-refgraph-linkdistance-${markerId}`;
  const defaultCenterPct = Math.round(DEFAULT_FORCE_TUNING.center * 100);
  const defaultRepulsionPct = Math.round(DEFAULT_FORCE_TUNING.repulsion * 100);
  const defaultLinkPct = Math.round(DEFAULT_FORCE_TUNING.link * 100);
  const defaultRadialPct = Math.round(DEFAULT_FORCE_TUNING.radial * 100);
  const defaultLinkDistancePct = Math.round(DEFAULT_FORCE_TUNING.linkDistance * 100);

  root.innerHTML = `
    <div class="shader-refgraph-shell">
      <div class="shader-refgraph-search-controls" data-rg-search-controls data-search-state="closed">
        <div class="shader-refgraph-search-actions">
          <button
            type="button"
            class="shader-refgraph-action-button shader-refgraph-search-toggle"
            data-rg-toggle-search
            aria-label="${t("search.toggle.open")}"
            aria-expanded="false"
            title="${t("search.toggle.open")}"
          >
            <span class="shader-refgraph-action-icon" data-rg-search-icon></span>
            <span class="shader-refgraph-search-toggle-label">${t("search.title")}</span>
          </button>
        </div>
        <section class="shader-refgraph-controls">
          <div class="shader-refgraph-overlay-head">
            <div class="shader-refgraph-overlay-head-copy">
              <p class="shader-refgraph-overlay-title">${t("search.title")}</p>
              <p class="shader-refgraph-overlay-description">${t("search.description")}</p>
            </div>
          </div>
          <section class="shader-refgraph-overlay-section">
            <div class="shader-refgraph-search-row">
              <div class="shader-refgraph-search-body">
                <div class="shader-refgraph-search-head">
                  <label class="shader-refgraph-input-label" for="${searchInputId}">${t("search.title")}</label>
                </div>
                <input
                  id="${searchInputId}"
                  class="shader-refgraph-input"
                  type="search"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="${t("search.placeholder")}"
                />
              </div>
            </div>
          </section>
          <section class="shader-refgraph-overlay-section">
            <div class="shader-refgraph-section-head">
              <p class="shader-refgraph-section-title">${t("search.results.title")}</p>
            </div>
            <div class="shader-refgraph-search-panel">
              <div class="shader-refgraph-tab-row">
                <div class="shader-refgraph-tabs" role="tablist" aria-label="${t("search.filter.aria")}">
                  <button type="button" class="shader-refgraph-tab is-active" data-rg-file-type="all" aria-selected="true">${t("search.filter.all")}</button>
                  <button type="button" class="shader-refgraph-tab" data-rg-file-type="shader" aria-selected="false">${t("search.filter.shader")}</button>
                  <button type="button" class="shader-refgraph-tab" data-rg-file-type="hlsl" aria-selected="false">${t("search.filter.hlsl")}</button>
                  <button type="button" class="shader-refgraph-tab" data-rg-file-type="compute" aria-selected="false">${t("search.filter.compute")}</button>
                </div>
              </div>
              <p class="shader-refgraph-search-meta" data-rg-search-meta></p>
              <div class="shader-refgraph-search-results" data-rg-results></div>
            </div>
          </section>
        </section>
      </div>

      <div class="shader-refgraph-corner-controls" data-rg-corner-controls data-settings-state="closed">
        <div class="shader-refgraph-corner-actions">
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-history-button"
            data-rg-history-back
            aria-label="${t("history.back.aria")}"
            title="${t("history.back.title")}"
            disabled
          >
            <span class="shader-refgraph-icon-slot" data-rg-history-back-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-history-button"
            data-rg-history-forward
            aria-label="${t("history.forward.aria")}"
            title="${t("history.forward.title")}"
            disabled
          >
            <span class="shader-refgraph-icon-slot" data-rg-history-forward-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-reset-controls"
            data-rg-reset-controls
            aria-label="${t("controls.reset.aria")}"
            title="${t("controls.reset.title")}"
          >
            <span class="shader-refgraph-icon-slot" data-rg-reset-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-action-button shader-refgraph-settings-toggle"
            data-rg-toggle-settings
            aria-expanded="false"
          >
            <span class="shader-refgraph-action-icon" data-rg-settings-icon></span>
            <span>${t("controls.settings.title")}</span>
          </button>
        </div>
        <section class="shader-refgraph-settings-panel" data-rg-settings-panel>
          <div class="shader-refgraph-overlay-head">
            <div class="shader-refgraph-overlay-head-copy">
              <p class="shader-refgraph-overlay-title">${t("controls.settings.title")}</p>
              <p class="shader-refgraph-overlay-description">${t("controls.settings.description")}</p>
            </div>
          </div>
          <section class="shader-refgraph-overlay-section">
            <div class="shader-refgraph-section-head">
              <p class="shader-refgraph-section-title">${t("controls.section.traversal")}</p>
            </div>
            <div class="shader-refgraph-tab-row">
              <div class="shader-refgraph-tabs" role="tablist" aria-label="${t("controls.direction.aria")}">
                <button type="button" class="shader-refgraph-tab is-active" data-rg-direction="downstream" aria-selected="true">${t("controls.direction.downstream")}</button>
                <button type="button" class="shader-refgraph-tab" data-rg-direction="upstream" aria-selected="false">${t("controls.direction.upstream")}</button>
              </div>
              <button
                type="button"
                class="shader-refgraph-tab shader-refgraph-cycle-toggle is-active"
                data-rg-toggle-cycle-references
                aria-pressed="true"
                title="${t("controls.reference.title")}"
              >
                ${t("controls.reference")}
              </button>
            </div>
            <div class="shader-refgraph-force-grid">
              <label class="shader-refgraph-range-label" for="${depthRangeId}">
                ${t("controls.depth")} <span data-rg-depth-value>${DEFAULT_MAX_DEPTH}</span>
              </label>
              <input
                id="${depthRangeId}"
                class="shader-refgraph-range"
                type="range"
                min="${MIN_MAX_DEPTH}"
                max="${MAX_MAX_DEPTH}"
                step="1"
                value="${DEFAULT_MAX_DEPTH}"
                data-rg-depth-range
              />
            </div>
          </section>
          <section class="shader-refgraph-overlay-section">
            <div class="shader-refgraph-section-head">
              <p class="shader-refgraph-section-title">${t("legend.title")}</p>
            </div>
            <ul class="shader-refgraph-legend">
              <li><span class="shader-refgraph-legend-card is-root" aria-hidden="true"></span>${t("legend.root")}</li>
              <li><span class="shader-refgraph-legend-card is-shader" aria-hidden="true"></span>.shader</li>
              <li><span class="shader-refgraph-legend-card is-hlsl" aria-hidden="true"></span>.hlsl</li>
              <li><span class="shader-refgraph-legend-card is-compute" aria-hidden="true"></span>.compute</li>
              <li class="is-wide"><span class="shader-refgraph-legend-card is-workspace" aria-hidden="true"></span>${t("legend.workspace")}</li>
              <li><span class="shader-refgraph-legend-line" aria-hidden="true"></span>${t("legend.edge")}</li>
              <li class="is-wide"><span class="shader-refgraph-legend-line is-extra" aria-hidden="true"></span>${t("legend.extraEdge")}</li>
            </ul>
          </section>
          <details class="shader-refgraph-advanced" data-rg-advanced>
            <summary class="shader-refgraph-advanced-summary">${t("controls.section.advanced")}</summary>
          <section class="shader-refgraph-overlay-section">
            <div class="shader-refgraph-section-head">
              <p class="shader-refgraph-section-title">${t("controls.section.layout")}</p>
            </div>
            <div class="shader-refgraph-force-grid">
              <label class="shader-refgraph-range-label" for="${centerRangeId}">
                ${t("controls.center")} <span data-rg-center-value>${defaultCenterPct}%</span>
              </label>
              <input
                id="${centerRangeId}"
                class="shader-refgraph-range"
                type="range"
                min="0"
                max="100"
                step="1"
                value="${defaultCenterPct}"
                data-rg-center-range
              />

              <label class="shader-refgraph-range-label" for="${repulsionRangeId}">
                ${t("controls.repel")} <span data-rg-repulsion-value>${defaultRepulsionPct}%</span>
              </label>
              <input
                id="${repulsionRangeId}"
                class="shader-refgraph-range"
                type="range"
                min="0"
                max="100"
                step="1"
                value="${defaultRepulsionPct}"
                data-rg-repulsion-range
              />

              <label class="shader-refgraph-range-label" for="${linkRangeId}">
                ${t("controls.link")} <span data-rg-link-value>${defaultLinkPct}%</span>
              </label>
              <input
                id="${linkRangeId}"
                class="shader-refgraph-range"
                type="range"
                min="0"
                max="100"
                step="1"
                value="${defaultLinkPct}"
                data-rg-link-range
              />

              <label class="shader-refgraph-range-label" for="${radialRangeId}">
                ${t("controls.radial")} <span data-rg-radial-value>${defaultRadialPct}%</span>
              </label>
              <input
                id="${radialRangeId}"
                class="shader-refgraph-range"
                type="range"
                min="0"
                max="100"
                step="1"
                value="${defaultRadialPct}"
                data-rg-radial-range
              />

              <label class="shader-refgraph-range-label" for="${linkDistanceRangeId}">
                ${t("controls.linkDistance")} <span data-rg-linkdistance-value>${DEFAULT_FORCE_TUNING.linkDistance.toFixed(2)}x</span>
              </label>
              <input
                id="${linkDistanceRangeId}"
                class="shader-refgraph-range"
                type="range"
                min="60"
                max="180"
                step="1"
                value="${defaultLinkDistancePct}"
                data-rg-linkdistance-range
              />
            </div>
          </section>
          <section class="shader-refgraph-overlay-section">
            <div class="shader-refgraph-section-head">
              <p class="shader-refgraph-section-title">${t("controls.section.simulation")}</p>
            </div>
            <div class="shader-refgraph-fps-block">
              <label class="shader-refgraph-range-label" for="${frameRateRangeId}">
                ${t("controls.fps")} <span data-rg-framerate-value>${DEFAULT_SIMULATION_ACTIVE_FPS} fps</span>
              </label>
              <input
                id="${frameRateRangeId}"
                class="shader-refgraph-range"
                type="range"
                min="${MIN_SIMULATION_ACTIVE_FPS}"
                max="${MAX_SIMULATION_ACTIVE_FPS}"
                step="1"
                value="${DEFAULT_SIMULATION_ACTIVE_FPS}"
                data-rg-framerate-range
              />
            </div>
          </section>
          </details>
        </section>
      </div>

      <section class="shader-refgraph-canvas-wrap" data-rg-canvas-wrap>
        <svg class="shader-refgraph-canvas" data-rg-canvas aria-label="${t("canvas.aria")}" role="graphics-document">
          <defs>
            <pattern
              id="${worldGridMinorId}"
              width="${WORLD_GRID_MINOR_STEP}"
              height="${WORLD_GRID_MINOR_STEP}"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M${WORLD_GRID_MINOR_STEP} 0 L0 0 0 ${WORLD_GRID_MINOR_STEP}"
                class="shader-refgraph-world-grid-minor-stroke"
                fill="none"
              ></path>
            </pattern>
            <pattern
              id="${worldGridMajorId}"
              width="${WORLD_GRID_MAJOR_STEP}"
              height="${WORLD_GRID_MAJOR_STEP}"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M${WORLD_GRID_MAJOR_STEP} 0 L0 0 0 ${WORLD_GRID_MAJOR_STEP}"
                class="shader-refgraph-world-grid-major-underlay"
                fill="none"
              ></path>
              <path
                d="M${WORLD_GRID_MAJOR_STEP} 0 L0 0 0 ${WORLD_GRID_MAJOR_STEP}"
                class="shader-refgraph-world-grid-major-stroke"
                fill="none"
              ></path>
            </pattern>
            <marker
              id="${markerId}"
              markerWidth="9"
              markerHeight="9"
              refX="8"
              refY="4.5"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L9,4.5 L0,9 Z" class="shader-refgraph-arrow-head"></path>
            </marker>
          </defs>
          <g data-rg-panzoom>
            <g class="shader-refgraph-world-grid-layer" aria-hidden="true">
              <rect
                x="${-WORLD_GRID_EXTENT}"
                y="${-WORLD_GRID_EXTENT}"
                width="${WORLD_GRID_EXTENT * 2}"
                height="${WORLD_GRID_EXTENT * 2}"
                fill="url(#${worldGridMinorId})"
                class="shader-refgraph-world-grid-minor-fill"
              ></rect>
              <rect
                x="${-WORLD_GRID_EXTENT}"
                y="${-WORLD_GRID_EXTENT}"
                width="${WORLD_GRID_EXTENT * 2}"
                height="${WORLD_GRID_EXTENT * 2}"
                fill="url(#${worldGridMajorId})"
                class="shader-refgraph-world-grid-major-fill"
              ></rect>
              <line
                x1="${-WORLD_GRID_EXTENT}"
                y1="0"
                x2="${WORLD_GRID_EXTENT}"
                y2="0"
                class="shader-refgraph-world-axis-underlay-line is-x"
              ></line>
              <line
                x1="0"
                y1="${-WORLD_GRID_EXTENT}"
                x2="0"
                y2="${WORLD_GRID_EXTENT}"
                class="shader-refgraph-world-axis-underlay-line is-y"
              ></line>
              <line
                x1="${-WORLD_GRID_EXTENT}"
                y1="0"
                x2="${WORLD_GRID_EXTENT}"
                y2="0"
                class="shader-refgraph-world-axis-line is-x"
              ></line>
              <line
                x1="0"
                y1="${-WORLD_GRID_EXTENT}"
                x2="0"
                y2="${WORLD_GRID_EXTENT}"
                class="shader-refgraph-world-axis-line is-y"
              ></line>
            </g>
            <g data-rg-edges></g>
            <g data-rg-nodes></g>
            <g data-rg-edge-arrows></g>
          </g>
        </svg>
        <p class="shader-refgraph-status" data-rg-status></p>
        <div class="shader-refgraph-zoom-controls" data-rg-zoom-controls role="group" aria-label="${t("zoom.aria")}">
          <button type="button" class="shader-refgraph-icon-button" data-rg-zoom-out aria-label="${t("zoom.out")}" title="${t("zoom.out")}"></button>
          <button type="button" class="shader-refgraph-zoom-value" data-rg-zoom-reset aria-label="${t("zoom.reset")}" title="${t("zoom.reset")}">100%</button>
          <button type="button" class="shader-refgraph-icon-button" data-rg-zoom-in aria-label="${t("zoom.in")}" title="${t("zoom.in")}"></button>
          <button type="button" class="shader-refgraph-icon-button" data-rg-zoom-fit aria-label="${t("zoom.fit")}" title="${t("zoom.fit")}"></button>
          <button type="button" class="shader-refgraph-icon-button" data-rg-zoom-root aria-label="${t("zoom.root")}" title="${t("zoom.root")}"></button>
        </div>
      </section>
    </div>
  `;

  const layout: MountedRefGraphLayout = {
    markerId,
    shellEl: root.querySelector<HTMLElement>(".shader-refgraph-shell")!,
    searchControlsEl: root.querySelector<HTMLElement>("[data-rg-search-controls]")!,
    historyBackButton: root.querySelector<HTMLButtonElement>("[data-rg-history-back]")!,
    historyForwardButton: root.querySelector<HTMLButtonElement>("[data-rg-history-forward]")!,
    resetControlsButton: root.querySelector<HTMLButtonElement>("[data-rg-reset-controls]")!,
    cornerControlsEl: root.querySelector<HTMLElement>("[data-rg-corner-controls]")!,
    settingsPanelEl: root.querySelector<HTMLElement>("[data-rg-settings-panel]")!,
    settingsToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-settings]")!,
    searchToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-search]")!,
    searchInputEl: root.querySelector<HTMLInputElement>(".shader-refgraph-input")!,
    searchMetaEl: root.querySelector<HTMLElement>("[data-rg-search-meta]")!,
    statusEl: root.querySelector<HTMLElement>("[data-rg-status]")!,
    resultsEl: root.querySelector<HTMLElement>("[data-rg-results]")!,
    depthRangeEl: root.querySelector<HTMLInputElement>("[data-rg-depth-range]")!,
    depthValueEl: root.querySelector<HTMLElement>("[data-rg-depth-value]")!,
    frameRateRangeEl: root.querySelector<HTMLInputElement>("[data-rg-framerate-range]")!,
    frameRateValueEl: root.querySelector<HTMLElement>("[data-rg-framerate-value]")!,
    centerRangeEl: root.querySelector<HTMLInputElement>("[data-rg-center-range]")!,
    centerValueEl: root.querySelector<HTMLElement>("[data-rg-center-value]")!,
    repulsionRangeEl: root.querySelector<HTMLInputElement>("[data-rg-repulsion-range]")!,
    repulsionValueEl: root.querySelector<HTMLElement>("[data-rg-repulsion-value]")!,
    linkRangeEl: root.querySelector<HTMLInputElement>("[data-rg-link-range]")!,
    linkValueEl: root.querySelector<HTMLElement>("[data-rg-link-value]")!,
    radialRangeEl: root.querySelector<HTMLInputElement>("[data-rg-radial-range]")!,
    radialValueEl: root.querySelector<HTMLElement>("[data-rg-radial-value]")!,
    linkDistanceRangeEl: root.querySelector<HTMLInputElement>("[data-rg-linkdistance-range]")!,
    linkDistanceValueEl: root.querySelector<HTMLElement>("[data-rg-linkdistance-value]")!,
    directionButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-direction]")),
    cycleReferenceToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-cycle-references]")!,
    typeButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-file-type]")),
    canvasWrapEl: root.querySelector<HTMLElement>("[data-rg-canvas-wrap]")!,
    zoomControlsEl: root.querySelector<HTMLElement>("[data-rg-zoom-controls]")!,
    zoomOutButton: root.querySelector<HTMLButtonElement>("[data-rg-zoom-out]")!,
    zoomInButton: root.querySelector<HTMLButtonElement>("[data-rg-zoom-in]")!,
    zoomResetButton: root.querySelector<HTMLButtonElement>("[data-rg-zoom-reset]")!,
    zoomFitButton: root.querySelector<HTMLButtonElement>("[data-rg-zoom-fit]")!,
    zoomRootButton: root.querySelector<HTMLButtonElement>("[data-rg-zoom-root]")!,
    panZoomEl: root.querySelector<SVGGElement>("[data-rg-panzoom]")!,
    edgesLayerEl: root.querySelector<SVGGElement>("[data-rg-edges]")!,
    nodesLayerEl: root.querySelector<SVGGElement>("[data-rg-nodes]")!,
    arrowsLayerEl: root.querySelector<SVGGElement>("[data-rg-edge-arrows]")!,
  };
  mountLayoutIcons(root);
  return layout;
}

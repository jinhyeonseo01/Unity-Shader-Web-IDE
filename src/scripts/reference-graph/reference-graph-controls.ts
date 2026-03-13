import { getSearchMatches, MAX_GRAPH_NODES, SEARCH_RESULT_LIMIT } from "./reference-graph-core";
import {
  formatReferenceGraphText,
  type RefGraphTextParams,
  type ReferenceGraphTextKey,
} from "./i18n";
import type {
  GraphRenderCallbacks,
  GraphRuntimeState,
  SelectRootFromInteractionOptions,
  SelectRootOptions,
} from "./reference-graph-runtime-types";
import {
  DEFAULT_FORCE_TUNING,
  DEFAULT_MAX_DEPTH,
  DEFAULT_SIMULATION_ACTIVE_FPS,
  SETTINGS_PANEL_VIEWPORT_PADDING_PX,
  SIMULATION_LOW_MOTION_ENERGY,
} from "./reference-graph-runtime-types";
import { syncReferenceGraphPersistedDatasetState } from "./reference-graph-persisted-state";

function graphText(
  state: Pick<GraphRuntimeState, "locale">,
  key: ReferenceGraphTextKey,
  params?: RefGraphTextParams,
): string {
  return formatReferenceGraphText(state.locale, key, params);
}

function requireRenderCallbacks(state: GraphRuntimeState): GraphRenderCallbacks {
  if (!state.renderCallbacks) {
    throw new Error("reference-graph render callbacks are not initialized");
  }
  return state.renderCallbacks;
}

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function writeRangePercent(input: HTMLInputElement, value: number): void {
  input.value = String(Math.round(Math.min(1, Math.max(0, value)) * 100));
}

function syncInteractionModeClass(state: GraphRuntimeState): void {
  state.root.classList.toggle("is-panning", state.panState !== null);
  state.root.classList.toggle("is-node-dragging", state.nodeDragState !== null);
}

export function readRangePercent(input: HTMLInputElement): number {
  const raw = Number.parseFloat(input.value);
  if (!Number.isFinite(raw)) return 0;
  return Math.min(1, Math.max(0, raw / 100));
}

export function syncForceControlText(state: GraphRuntimeState): void {
  state.layout.depthValueEl.textContent = String(state.maxDepth);
  state.layout.frameRateValueEl.textContent = `${Math.round(state.simulationActiveFps)} fps`;
  state.layout.centerValueEl.textContent = formatPercent(state.forceTuning.center);
  state.layout.repulsionValueEl.textContent = formatPercent(state.forceTuning.repulsion);
  state.layout.linkValueEl.textContent = formatPercent(state.forceTuning.link);
  state.layout.radialValueEl.textContent = formatPercent(state.forceTuning.radial);
  state.layout.linkDistanceValueEl.textContent = `${state.forceTuning.linkDistance.toFixed(2)}x`;
}

export function syncForceControlInputs(state: GraphRuntimeState): void {
  state.layout.depthRangeEl.value = String(state.maxDepth);
  state.layout.frameRateRangeEl.value = String(Math.round(state.simulationActiveFps));
  writeRangePercent(state.layout.centerRangeEl, state.forceTuning.center);
  writeRangePercent(state.layout.repulsionRangeEl, state.forceTuning.repulsion);
  writeRangePercent(state.layout.linkRangeEl, state.forceTuning.link);
  writeRangePercent(state.layout.radialRangeEl, state.forceTuning.radial);
  state.layout.linkDistanceRangeEl.value = String(Math.round(state.forceTuning.linkDistance * 100));
  syncForceControlText(state);
}

export function syncSearchUiState(state: GraphRuntimeState): void {
  const isOpen = state.searchPanelOpen;
  state.layout.searchControlsEl.dataset.searchState = isOpen ? "open" : "closed";
  state.layout.searchToggleButton.classList.toggle("is-active", isOpen);
  state.layout.searchToggleButton.setAttribute("aria-expanded", String(isOpen));
  const searchToggleLabel = isOpen
    ? graphText(state, "search.toggle.close")
    : graphText(state, "search.toggle.open");
  state.layout.searchToggleButton.setAttribute("aria-label", searchToggleLabel);
  state.layout.searchToggleButton.title = searchToggleLabel;
}

export function clampSettingsPanelToViewport(state: GraphRuntimeState): void {
  const panelEl = state.layout.settingsPanelEl;
  panelEl.style.removeProperty("--rg-settings-panel-shift-x");
  panelEl.style.removeProperty("--rg-settings-panel-shift-y");
  panelEl.style.removeProperty("--rg-settings-panel-max-height");
  if (!state.settingsPanelOpen) return;

  const rootRect = state.root.getBoundingClientRect();
  if (rootRect.width <= 0 || rootRect.height <= 0) return;

  const viewportLeft = SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const viewportTop = SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const viewportRight = window.innerWidth - SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const viewportBottom = window.innerHeight - SETTINGS_PANEL_VIEWPORT_PADDING_PX;
  const containerPad = 4;
  const allowedLeft = Math.max(viewportLeft, rootRect.left + containerPad);
  const allowedTop = Math.max(viewportTop, rootRect.top + containerPad);
  const allowedRight = Math.min(viewportRight, rootRect.right - containerPad);
  const allowedBottom = Math.min(viewportBottom, rootRect.bottom - containerPad);
  const maxHeight = Math.max(160, Math.floor(allowedBottom - allowedTop));
  panelEl.style.setProperty("--rg-settings-panel-max-height", `${maxHeight}px`);

  const panelRect = panelEl.getBoundingClientRect();
  let shiftX = 0;
  let shiftY = 0;

  if (panelRect.right > allowedRight) {
    shiftX -= panelRect.right - allowedRight;
  }
  if (panelRect.left + shiftX < allowedLeft) {
    shiftX += allowedLeft - (panelRect.left + shiftX);
  }

  if (panelRect.bottom > allowedBottom) {
    shiftY -= panelRect.bottom - allowedBottom;
  }
  if (panelRect.top + shiftY < allowedTop) {
    shiftY += allowedTop - (panelRect.top + shiftY);
  }

  panelEl.style.setProperty("--rg-settings-panel-shift-x", `${Math.round(shiftX)}px`);
  panelEl.style.setProperty("--rg-settings-panel-shift-y", `${Math.round(shiftY)}px`);
}

export function syncSettingsUiState(state: GraphRuntimeState): void {
  const isOpen = state.settingsPanelOpen;
  state.layout.cornerControlsEl.dataset.settingsState = isOpen ? "open" : "closed";
  state.layout.settingsToggleButton.classList.toggle("is-active", isOpen);
  state.layout.settingsToggleButton.setAttribute("aria-expanded", String(isOpen));
  state.layout.settingsToggleLabelEl.textContent = isOpen
    ? graphText(state, "controls.settings.on")
    : graphText(state, "controls.settings.off");
  if (!isOpen) {
    state.layout.settingsPanelEl.style.removeProperty("--rg-settings-panel-shift-x");
    state.layout.settingsPanelEl.style.removeProperty("--rg-settings-panel-shift-y");
    state.layout.settingsPanelEl.style.removeProperty("--rg-settings-panel-max-height");
    return;
  }
  window.requestAnimationFrame(() => {
    clampSettingsPanelToViewport(state);
  });
}

function isRootHistoryCandidateValid(state: GraphRuntimeState, fileId: string): boolean {
  if (!fileId) return false;
  if (!state.model.filesById.has(fileId)) return false;
  if (state.transientRemovedNodeIds.has(fileId)) return false;
  return true;
}

function pruneRemovedRootsFromHistory(state: GraphRuntimeState): void {
  state.rootHistoryBackStack = state.rootHistoryBackStack.filter((fileId) =>
    isRootHistoryCandidateValid(state, fileId),
  );
  state.rootHistoryForwardStack = state.rootHistoryForwardStack.filter((fileId) =>
    isRootHistoryCandidateValid(state, fileId),
  );
}

export function syncRootHistoryUi(state: GraphRuntimeState): void {
  pruneRemovedRootsFromHistory(state);
  const canGoBack = state.rootHistoryBackStack.length > 0;
  const canGoForward = state.rootHistoryForwardStack.length > 0;
  state.layout.historyBackButton.disabled = !canGoBack;
  state.layout.historyForwardButton.disabled = !canGoForward;
}

function pushRootHistory(state: GraphRuntimeState, nextRootFileId: string): void {
  if (state.selectedRootId && state.selectedRootId !== nextRootFileId) {
    state.rootHistoryBackStack.push(state.selectedRootId);
  }
  state.rootHistoryForwardStack = [];
}

function popValidRootHistoryCandidate(state: GraphRuntimeState, stack: string[]): string | null {
  while (stack.length > 0) {
    const fileId = stack.pop() || "";
    if (isRootHistoryCandidateValid(state, fileId)) {
      return fileId;
    }
  }
  return null;
}

function popBackRootHistory(state: GraphRuntimeState): string | null {
  const next = popValidRootHistoryCandidate(state, state.rootHistoryBackStack);
  if (!next) return null;
  if (state.selectedRootId && isRootHistoryCandidateValid(state, state.selectedRootId)) {
    state.rootHistoryForwardStack.push(state.selectedRootId);
  }
  return next;
}

function popForwardRootHistory(state: GraphRuntimeState): string | null {
  const next = popValidRootHistoryCandidate(state, state.rootHistoryForwardStack);
  if (!next) return null;
  if (state.selectedRootId && isRootHistoryCandidateValid(state, state.selectedRootId)) {
    state.rootHistoryBackStack.push(state.selectedRootId);
  }
  return next;
}

function blurActiveElementInside(container: HTMLElement): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement && container.contains(active)) {
    active.blur();
  }
}

export function setSearchOverlayOpen(state: GraphRuntimeState, nextOpen: boolean): void {
  if (state.searchPanelOpen === nextOpen) return;
  state.searchPanelOpen = nextOpen;
  syncSearchUiState(state);
}

export function closeSearchOverlay(state: GraphRuntimeState): void {
  blurActiveElementInside(state.layout.searchControlsEl);
  setSearchOverlayOpen(state, false);
}

export function setSettingsOverlayOpen(state: GraphRuntimeState, nextOpen: boolean): void {
  if (state.settingsPanelOpen === nextOpen) return;
  state.settingsPanelOpen = nextOpen;
  syncSettingsUiState(state);
  syncReferenceGraphPersistedDatasetState(state);
}

export function closeSettingsOverlay(state: GraphRuntimeState): void {
  if (!state.settingsPanelOpen) return;
  blurActiveElementInside(state.layout.settingsPanelEl);
  setSettingsOverlayOpen(state, false);
}

export function syncStatusText(state: GraphRuntimeState): void {
  const traversal = state.currentTraversal;
  if (!traversal) {
    state.layout.statusEl.textContent = graphText(state, "status.empty");
    return;
  }

  const directionLabel = state.direction === "downstream"
    ? graphText(state, "status.direction.downstream")
    : graphText(state, "status.direction.upstream");
  const traversalLabel = state.traversalMode.toUpperCase();
  const representativeLabel = state.representativeMode === "legacy" ? "legacy" : "v2";
  const truncatedSuffix = traversal.truncated
    ? graphText(state, "status.truncatedSuffix", { maxNodes: MAX_GRAPH_NODES })
    : "";
  const heat = state.simulation ? Math.round(state.simulation.alpha * 100) : 0;
  state.layout.statusEl.textContent = graphText(state, "status.summary", {
    direction: directionLabel,
    traversal: traversalLabel,
    representative: representativeLabel,
    depth: state.maxDepth,
    nodes: traversal.nodes.length,
    maxNodes: MAX_GRAPH_NODES,
    edges: traversal.edges.length,
    heat,
    truncatedSuffix,
  });
}

export function syncTabState(state: GraphRuntimeState): void {
  for (const button of state.layout.directionButtons) {
    const active = button.dataset.rgDirection === state.direction;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
  const showCycleReferences = state.showCycleReferences;
  state.layout.cycleReferenceToggleButton.classList.toggle("is-active", showCycleReferences);
  state.layout.cycleReferenceToggleButton.setAttribute("aria-pressed", String(showCycleReferences));
  state.layout.cycleReferenceToggleButton.textContent = showCycleReferences
    ? graphText(state, "controls.reference.on")
    : graphText(state, "controls.reference.off");
  for (const button of state.layout.typeButtons) {
    const active = button.dataset.rgFileType === state.fileTypeFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
}

export function applyCycleReferenceVisibility(state: GraphRuntimeState): void {
  for (const binding of state.renderedEdges) {
    const hidden = binding.edge.isCycle && !state.showCycleReferences;
    binding.pathEl.classList.toggle("is-hidden", hidden);
    binding.arrowEl.classList.toggle("is-hidden", hidden);
    if (binding.labelEl) {
      binding.labelEl.classList.toggle("is-hidden", hidden);
    }
  }
}

export function renderSearchResults(state: GraphRuntimeState): void {
  const query = state.searchQuery.trim();
  if (!query) {
    state.lastSearchResults = [];
    state.layout.searchMetaEl.textContent = graphText(state, "search.meta.prompt", {
      root: state.selectedRootId,
    });
    state.layout.resultsEl.innerHTML = "";
    return;
  }

  const matches = getSearchMatches(state.model, query, state.fileTypeFilter).filter(
    (file) => !state.transientRemovedNodeIds.has(file.fileId),
  );
  state.lastSearchResults = matches.slice(0, SEARCH_RESULT_LIMIT);

  const total = matches.length;
  const shown = state.lastSearchResults.length;
  state.layout.searchMetaEl.textContent = total > shown
    ? graphText(state, "search.meta.resultsPartial", {
      shown,
      total,
      root: state.selectedRootId,
      depth: state.maxDepth,
    })
    : graphText(state, "search.meta.results", {
      total,
      root: state.selectedRootId,
      depth: state.maxDepth,
    });

  state.layout.resultsEl.innerHTML = "";
  if (state.lastSearchResults.length === 0) {
    const empty = document.createElement("p");
    empty.className = "shader-refgraph-empty";
    empty.textContent = graphText(state, "search.empty");
    state.layout.resultsEl.appendChild(empty);
    return;
  }

  for (const file of state.lastSearchResults) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shader-refgraph-result-item";
    if (file.fileId === state.selectedRootId) {
      button.classList.add("is-active");
    }

    const pathEl = document.createElement("span");
    pathEl.className = "shader-refgraph-result-path";
    pathEl.textContent = file.fileId;

    const badgeEl = document.createElement("span");
    badgeEl.className = "shader-refgraph-result-type";
    badgeEl.textContent = file.type.toUpperCase();

    button.append(pathEl, badgeEl);
    button.addEventListener("click", () => {
      selectRootFromInteraction(state, file.fileId, { resetViewport: true });
    });
    state.layout.resultsEl.appendChild(button);
  }
}

function syncRootToUrl(rootFileId: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("file", rootFileId);
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

export function removeTransientNode(state: GraphRuntimeState, fileId: string): void {
  if (!fileId || fileId === state.selectedRootId) return;
  if (!state.model.filesById.has(fileId)) return;
  if (state.transientRemovedNodeIds.has(fileId)) return;

  const callbacks = requireRenderCallbacks(state);
  state.transientRemovedNodeIds.add(fileId);
  state.nodeOffsets.delete(fileId);
  state.previousPrimaryByChild.clear();
  state.lastDraggedNode = null;

  if (state.hoveredFileId === fileId) {
    callbacks.setHoveredNode(state, null);
  }
  if (state.pinnedHoverFileId === fileId) {
    callbacks.clearPinnedHover(state);
  }

  if (state.nodeDragState?.fileId === fileId) {
    state.nodeDragState = null;
    syncInteractionModeClass(state);
  }
  if (state.panState !== null) {
    state.panState = null;
    syncInteractionModeClass(state);
  }

  pruneRemovedRootsFromHistory(state);
  callbacks.markInteracting(state);
  callbacks.renderGraph(state, { resetViewport: false });
  syncRootHistoryUi(state);
  renderSearchResults(state);
}

export function resetGraphControls(state: GraphRuntimeState): void {
  const callbacks = requireRenderCallbacks(state);
  state.direction = "downstream";
  state.showCycleReferences = true;
  state.fileTypeFilter = "all";
  state.maxDepth = DEFAULT_MAX_DEPTH;
  state.simulationActiveFps = DEFAULT_SIMULATION_ACTIVE_FPS;
  state.forceTuning = { ...DEFAULT_FORCE_TUNING };
  state.nodeOffsets.clear();
  state.previousPrimaryByChild.clear();
  state.transientRemovedNodeIds.clear();
  pruneRemovedRootsFromHistory(state);
  state.lastInteractionAt = performance.now();
  state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  callbacks.clearPinnedHover(state);
  callbacks.setHoveredNode(state, null);

  syncForceControlInputs(state);
  syncTabState(state);
  syncRootHistoryUi(state);
  renderSearchResults(state);
  syncReferenceGraphPersistedDatasetState(state);
  callbacks.markInteracting(state);
  callbacks.renderGraph(state, { resetViewport: true });
}

export function selectRootFile(
  state: GraphRuntimeState,
  fileId: string,
  options: SelectRootOptions,
): void {
  if (!state.model.filesById.has(fileId)) return;
  if (state.transientRemovedNodeIds.has(fileId)) return;
  if ((options.historyMode ?? "none") === "push") {
    pushRootHistory(state, fileId);
  }
  if (state.selectedRootId === fileId) {
    syncReferenceGraphPersistedDatasetState(state);
    if (options.syncUrl) {
      syncRootToUrl(fileId);
    }
    syncRootHistoryUi(state);
    renderSearchResults(state);
    return;
  }
  state.selectedRootId = fileId;
  syncReferenceGraphPersistedDatasetState(state);
  state.previousPrimaryByChild.clear();
  state.lastDraggedNode = null;
  if (options.interactionBoost) {
    state.lastInteractionAt = performance.now();
    state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  }
  if (options.syncUrl) {
    syncRootToUrl(fileId);
  }
  requireRenderCallbacks(state).renderGraph(state, { resetViewport: options.resetViewport });
  syncRootHistoryUi(state);
  renderSearchResults(state);
}

export function selectRootFromInteraction(
  state: GraphRuntimeState,
  fileId: string,
  options: SelectRootFromInteractionOptions = {},
): void {
  const callbacks = requireRenderCallbacks(state);
  if (options.freezeMotion) {
    callbacks.freezeSimulationMotion(state);
  }
  selectRootFile(state, fileId, {
    resetViewport: options.resetViewport ?? false,
    syncUrl: options.syncUrl ?? true,
    interactionBoost: true,
    historyMode: "push",
  });
}

export function selectRootFromHistory(
  state: GraphRuntimeState,
  popHistoryTarget: (state: GraphRuntimeState) => string | null,
): void {
  const historyRootFileId = popHistoryTarget(state);
  if (!historyRootFileId) {
    syncRootHistoryUi(state);
    return;
  }
  const callbacks = requireRenderCallbacks(state);
  callbacks.clearPinnedHover(state);
  callbacks.setHoveredNode(state, null);
  selectRootFile(state, historyRootFileId, {
    resetViewport: true,
    syncUrl: true,
    interactionBoost: true,
    historyMode: "none",
  });
}

export function selectPreviousRootFromHistory(state: GraphRuntimeState): void {
  selectRootFromHistory(state, popBackRootHistory);
}

export function selectNextRootFromHistory(state: GraphRuntimeState): void {
  selectRootFromHistory(state, popForwardRootHistory);
}

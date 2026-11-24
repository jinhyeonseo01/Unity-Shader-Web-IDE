import { buildGraphModel, type GraphModel, type RadialLayoutVersion, type RootRelevanceScore, type TraverseGraphMode } from "./reference-graph-core";
import { formatReferenceGraphText, resolveReferenceGraphLocale, type ReferenceGraphLocale } from "./i18n";
import { resolveLayoutVersionFromUrl, resolveRepresentativeModeFromUrl, resolveTraversalModeFromUrl } from "./url-state";
import { fetchJsonNoStore } from "../shared/http/fetch-json";
import type { ReferenceGraphManifest } from "./types";
import { mountLayout, renderError } from "./reference-graph-layout";
import {
  renderSearchResults,
  removeTransientNode,
  selectRootFromInteraction,
  syncForceControlInputs,
  syncRootHistoryUi,
  syncSearchUiState,
  syncSettingsUiState,
  syncStatusText,
  syncTabState,
} from "./reference-graph-controls";
import { registerPanZoomHandlers, registerUiHandlers } from "./reference-graph-interactions";
import {
  clearPinnedHover,
  freezeSimulationMotion,
  markInteracting,
  renderGraph,
  setHoveredNode,
  startNodeDrag,
} from "./reference-graph-render";
import type { GraphRuntimeState } from "./reference-graph-runtime-types";
import {
  createDefaultReferenceGraphOverlaySettingsSnapshot,
  readReferenceGraphOverlaySettingsDataset,
  syncReferenceGraphPersistedDatasetState,
  type ReferenceGraphOverlaySettingsSnapshot,
} from "./reference-graph-persisted-state";

async function loadReferenceGraphManifest(versionDir: string): Promise<ReferenceGraphManifest> {
  return fetchJsonNoStore<ReferenceGraphManifest>(`/generated/${versionDir}/viewer-v2/manifest.json`);
}

function resolveInitialRootFileId(model: GraphModel, root: HTMLElement): string | null {
  const queryFile = new URL(window.location.href).searchParams.get("file");
  if (queryFile && model.filesById.has(queryFile)) {
    return queryFile;
  }

  const dataFileId = String(root.dataset.fileId || "").trim();
  if (dataFileId && model.filesById.has(dataFileId)) {
    return dataFileId;
  }

  const preferred = "<URP>/Shaders/Lit.shader";
  if (model.filesById.has(preferred)) {
    return preferred;
  }

  const firstShader = model.filesSorted.find((file) => file.type === "shader");
  if (firstShader) {
    return firstShader.fileId;
  }

  return model.filesSorted[0]?.fileId || null;
}

function createRuntimeState(
  root: HTMLElement,
  locale: ReferenceGraphLocale,
  manifest: ReferenceGraphManifest,
  model: GraphModel,
  layout: GraphRuntimeState["layout"],
  layoutVersion: RadialLayoutVersion,
  traversalMode: TraverseGraphMode,
  representativeMode: "v2" | "legacy",
  overlaySettings: ReferenceGraphOverlaySettingsSnapshot,
): GraphRuntimeState {
  return {
    root,
    locale,
    manifest,
    model,
    layout,
    layoutVersion,
    traversalMode,
    representativeMode,
    selectedRootId: "",
    direction: overlaySettings.direction,
    showCycleReferences: overlaySettings.showCycleReferences,
    settingsPanelOpen: overlaySettings.settingsPanelOpen,
    simulationActiveFps: overlaySettings.simulationActiveFps,
    fileTypeFilter: overlaySettings.fileTypeFilter,
    maxDepth: overlaySettings.maxDepth,
    forceTuning: { ...overlaySettings.forceTuning },
    searchQuery: "",
    searchPanelOpen: false,
    lastSearchResults: [],
    currentTraversal: null,
    currentLayout: null,
    currentSectorContext: null,
    layoutTransition: null,
    rootScores: new Map<string, RootRelevanceScore>(),
    adjacencyOut: new Map<string, Set<string>>(),
    adjacencyIn: new Map<string, Set<string>>(),
    hoveredFileId: null,
    pinnedHoverFileId: null,
    viewport: { x: 0, y: 0, scale: 1 },
    panState: null,
    nodeDragState: null,
    nodeOffsets: new Map(),
    simulation: null,
    simulationRaf: null,
    simulationLastTime: 0,
    simulationLastEnergy: 0,
    lastInteractionAt: performance.now(),
    renderedEdges: [],
    nodeElements: new Map(),
    lastDraggedNode: null,
    interactionTimer: null,
    rootHistoryBackStack: [],
    rootHistoryForwardStack: [],
    lastTouchSecondaryActionAt: 0,
    previousPrimaryByChild: new Map(),
    transientRemovedNodeIds: new Set(),
    renderCallbacks: null,
  };
}

// `manifest`: the viewer's manifest (files and include graph from Index v5);
// without it the legacy v2 manifest is loaded.
async function bootstrapRoot(root: HTMLElement, provided?: ReferenceGraphManifest): Promise<void> {
  const locale = resolveReferenceGraphLocale(root);
  const versionDir = String(root.dataset.viewerVersion || "").trim();
  if (!versionDir) {
    renderError(root, formatReferenceGraphText(locale, "error.missingVersion"));
    return;
  }

  const manifest = provided ?? (await loadReferenceGraphManifest(versionDir));
  const model = buildGraphModel(manifest);
  if (model.filesSorted.length === 0) {
    throw new Error(formatReferenceGraphText(locale, "error.noFiles"));
  }

  const layout = mountLayout(root, locale);
  const overlaySettings = readReferenceGraphOverlaySettingsDataset(root)
    || createDefaultReferenceGraphOverlaySettingsSnapshot();
  const state = createRuntimeState(
    root,
    locale,
    manifest,
    model,
    layout,
    resolveLayoutVersionFromUrl(),
    resolveTraversalModeFromUrl(),
    resolveRepresentativeModeFromUrl(),
    overlaySettings,
  );
  state.renderCallbacks = {
    renderGraph,
    startNodeDrag,
    selectRootFromInteraction,
    removeTransientNode,
    setHoveredNode,
    clearPinnedHover,
    markInteracting,
    freezeSimulationMotion,
    syncStatusText,
  };
  syncForceControlInputs(state);
  syncSearchUiState(state);
  syncSettingsUiState(state);
  syncRootHistoryUi(state);

  const initialRoot = resolveInitialRootFileId(model, root);
  if (!initialRoot) {
    throw new Error(formatReferenceGraphText(locale, "error.initialRoot"));
  }
  state.selectedRootId = initialRoot;
  syncReferenceGraphPersistedDatasetState(state);

  syncTabState(state);
  registerUiHandlers(state);
  registerPanZoomHandlers(state);
  renderSearchResults(state);
  renderGraph(state, { resetViewport: true });
}

export function mountShaderReferenceGraphs(roots: HTMLElement[], manifest?: ReferenceGraphManifest): void {
  for (const root of roots) {
    void bootstrapRoot(root, manifest).catch((error: unknown) => {
      const locale = resolveReferenceGraphLocale(root);
      const reason = error instanceof Error ? error.message : String(error);
      renderError(root, formatReferenceGraphText(locale, "error.bootstrap", { reason }));
      console.error("[shader-refgraph]", error);
    });
  }
}

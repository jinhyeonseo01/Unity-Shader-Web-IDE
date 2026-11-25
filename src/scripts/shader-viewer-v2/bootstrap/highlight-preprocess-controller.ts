import { toggleKeyword } from "../../../analysis-core/profile/keyword-selection";
import { indexKeywordCatalog } from "./index-v5-bridge";
import {
  DEFAULT_HIGHLIGHT_MACRO_PRESET_ID,
  HIGHLIGHT_MACRO_EXPORT_FILE_NAME,
  isBuiltInHighlightMacro,
  isHighlightMacroToken,
  normalizeHighlightMacroTokenAlias,
  resolveHighlightPresetMacros,
  type HighlightMacroPresetId,
  type PersistedHighlightMacroSettings,
} from "../highlight-macro-controls";
import {
  getResolvedAnalysisBridgeState,
} from "./analysis-context-bridge";
import {
  createDefaultAnalysisBridgeSettings,
  resolveAnalysisBridgeSettings,
} from "./analysis-bridge-settings";
import type { HighlightSettingsTabId } from "./runtime-state";
import {
  DEFAULT_BACKGROUND_PRECISE_PREPARATION,
  DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING,
  DEFAULT_INACTIVE_SEMANTIC_DIMMING,
  DEFAULT_PRECISE_BRANCH_TRACKING,
} from "./constants";
import { setRuntimeTraceEnabled } from "../runtime-trace";
import {
  createPreprocessAnalysisController,
  type HighlightPreprocessAnalysisDeps,
  type InteractiveAccuracyDecision,
  type InteractiveAccuracyKind,
  type MonacoCancellationTokenLike,
  type ProgressiveInteractiveAccuracyKind,
  type ProgressiveInteractiveAccuracyResult,
} from "./preprocess-analysis-controller";
import { syncRuntimeTraceEnabledToWorkers } from "./worker-clients";
import {
  createHighlightPreprocessUi,
  type HighlightTextFn,
} from "./highlight-preprocess-ui";
import { getEnabledHighlightMacroList } from "./highlight-macro-state";
import type { RuntimeState } from "./runtime-state";
import { persistDisableSymbolCacheEnabled } from "./settings";
import type { ViewerV2SemanticTokens } from "../types";

export type HighlightPreprocessControllerDeps = Omit<HighlightPreprocessAnalysisDeps, "syncUi"> & {
  triggerFileDownload: (fileName: string, content: string, mimeType?: string) => void;
  clearProjectSymbolCaches: () => Promise<void>;
  requestProjectSymbolHydration: () => Promise<void>;
  clearRecentHistory: () => void;
  resetWorkspaceData: () => Promise<void>;
};

export type HighlightPreprocessController = {
  syncUi: () => void;
  registerUiBindings: () => void;
  registerWorkerListeners: () => void;
  setPopoverOpen: (open: boolean) => void;
  isPopoverTarget: (target: EventTarget | null) => boolean;
  handleActiveFileChanged: (
    fileId: string,
    options?: { awaitDecorations?: boolean; refreshContextIfOpen?: boolean },
  ) => Promise<void>;
  handleDocumentUpdated: (fileId: string) => void;
  beginProgressiveInteractiveAccuracy: (
    fileId: string,
    interactionKind: ProgressiveInteractiveAccuracyKind,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<ProgressiveInteractiveAccuracyResult>;
  ensureRootPreciseReady: (
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<InteractiveAccuracyDecision>;
  ensureStrictInteractiveAccuracyReady: (
    fileId: string,
    interactionKind: Extract<InteractiveAccuracyKind, "definition" | "references">,
    requestedOverlayTargets: readonly string[] | null | undefined,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<InteractiveAccuracyDecision>;
  ensureInteractiveAccuracyReady: (
    fileId: string,
    interactionKind: InteractiveAccuracyKind,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<InteractiveAccuracyDecision>;
  ensureNavigationReady: (
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<boolean>;
  detachVisiblePresentationOwner: () => void;
  refreshInactiveRangesForActiveFile: (options?: { forceRequest?: boolean }) => Promise<void>;
  awaitVisibleSemanticTokensForCurrentFile: (
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<ViewerV2SemanticTokens | null>;
};

function getHighlightPresetLabel(
  state: RuntimeState,
  text: HighlightTextFn,
  presetId: HighlightMacroPresetId,
): string {
  return text(state, `layout.highlightSettings.presets.${presetId}.label` as Parameters<HighlightTextFn>[1]);
}

function inferBridgeHostHighlightPresetId(hostShaderFileId: string | null): Exclude<
  HighlightMacroPresetId,
  "custom"
> | null {
  const normalized = String(hostShaderFileId || "").trim().toLowerCase();
  if (!normalized) return null;
  if (normalized.endsWith("/terrainlit.shader") || normalized.endsWith("\\terrainlit.shader")) {
    return "terrain-lit-default";
  }
  if (normalized.endsWith("/complexlit.shader") || normalized.endsWith("\\complexlit.shader")) {
    return "complexlit-default";
  }
  if (normalized.endsWith("/lit.shader") || normalized.endsWith("\\lit.shader")) {
    return "lit-default";
  }
  return null;
}

function shouldAutoSyncBridgeHostPreset(currentPresetId: HighlightMacroPresetId): boolean {
  return currentPresetId === "default-engine"
    || currentPresetId === "baseline-none"
    || currentPresetId === "lit-default"
    || currentPresetId === "complexlit-default"
    || currentPresetId === "terrain-lit-default";
}

export function createHighlightPreprocessController(
  state: RuntimeState,
  deps: HighlightPreprocessControllerDeps,
): HighlightPreprocessController {
  let syncUi = () => {};
  const analysis = createPreprocessAnalysisController(state, {
    ...deps,
    syncUi: () => syncUi(),
  });

  async function applyHighlightMacroPreset(
    presetId: Exclude<HighlightMacroPresetId, "custom">,
  ): Promise<void> {
    try {
      await analysis.commitHighlightMacroSelection(resolveHighlightPresetMacros(presetId), {
        statusText: deps.text(state, "status.highlightSettings.macros.presetApplied", {
          preset: getHighlightPresetLabel(state, deps.text, presetId),
        }),
      });
    } catch (error) {
      console.warn("[shader-viewer-v2] highlight preset apply failed", { presetId, error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.updateFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function toggleHighlightMacro(macroName: string): Promise<void> {
    // One option per keyword group: enabling a keyword turns off the others.
    const next = toggleKeyword(state.highlightEnabledMacros, macroName, await indexKeywordCatalog());
    try {
      await analysis.commitHighlightMacroSelection(next);
    } catch (error) {
      console.warn("[shader-viewer-v2] highlight macro toggle failed", { macroName, error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.updateFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function addCustomHighlightMacro(rawMacroName: string): Promise<void> {
    const normalizedMacroName = normalizeHighlightMacroTokenAlias(String(rawMacroName || "").trim());
    if (!isHighlightMacroToken(normalizedMacroName)) {
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.invalidName", {
        macro: String(rawMacroName || "").trim() || "?",
      }));
      return;
    }
    if (isBuiltInHighlightMacro(normalizedMacroName)) {
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.builtinConflict", {
        macro: normalizedMacroName,
      }));
      return;
    }
    const nextEnabled = new Set(state.highlightEnabledMacros);
    nextEnabled.add(normalizedMacroName);
    const nextSavedCustom = new Set(state.highlightSavedCustomMacros);
    nextSavedCustom.add(normalizedMacroName);
    try {
      await analysis.commitHighlightMacroSelection(nextEnabled, {
        nextSavedCustomMacros: nextSavedCustom,
        statusText: deps.text(state, "status.highlightSettings.macros.added", {
          macro: normalizedMacroName,
        }),
      });
    } catch (error) {
      console.warn("[shader-viewer-v2] custom highlight macro add failed", { macroName: normalizedMacroName, error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.updateFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function removeCustomHighlightMacro(macroName: string): Promise<void> {
    const normalizedMacroName = normalizeHighlightMacroTokenAlias(String(macroName || "").trim());
    const nextEnabled = new Set(state.highlightEnabledMacros);
    nextEnabled.delete(normalizedMacroName);
    const nextSavedCustom = new Set(state.highlightSavedCustomMacros);
    nextSavedCustom.delete(normalizedMacroName);
    try {
      await analysis.commitHighlightMacroSelection(nextEnabled, {
        nextSavedCustomMacros: nextSavedCustom,
        statusText: deps.text(state, "status.highlightSettings.macros.removed", {
          macro: normalizedMacroName,
        }),
      });
    } catch (error) {
      console.warn("[shader-viewer-v2] custom highlight macro remove failed", { macroName: normalizedMacroName, error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.updateFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function exportHighlightMacroSettings(): Promise<void> {
    deps.triggerFileDownload(
      HIGHLIGHT_MACRO_EXPORT_FILE_NAME,
      JSON.stringify({
        schemaVersion: 2,
        selectedPresetId: state.highlightMacroPresetId,
        enabledMacros: getEnabledHighlightMacroList(state),
        savedCustomMacros: [...state.highlightSavedCustomMacros],
      } satisfies PersistedHighlightMacroSettings, null, 2),
      "application/json;charset=utf-8",
    );
    deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.exported", {
      count: getEnabledHighlightMacroList(state).length,
    }));
  }

  async function importHighlightMacroSettings(file: File | null | undefined): Promise<void> {
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as Partial<PersistedHighlightMacroSettings> | null;
      const enabledMacros = parsed?.enabledMacros || [];
      const savedCustomMacros = [
        ...(parsed?.savedCustomMacros || []),
        ...enabledMacros,
      ];
      await analysis.commitHighlightMacroSelection(enabledMacros, {
        nextSavedCustomMacros: savedCustomMacros,
        statusText: deps.text(state, "status.highlightSettings.macros.imported", {
          count: enabledMacros.length,
        }),
      });
    } catch (error) {
      console.warn("[shader-viewer-v2] highlight macro import failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.importFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function refreshBridgeStateForCurrentFile(): Promise<void> {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) {
      syncUi();
      return;
    }
    await analysis.refreshAnalysisBridgeStateForFile(currentFileId);
  }

  async function applyBridgeSettingsForCurrentFile(
    update: (current: ReturnType<typeof createDefaultAnalysisBridgeSettings>) => ReturnType<typeof createDefaultAnalysisBridgeSettings>,
  ): Promise<void> {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) {
      return;
    }
    const nextSettings = update(resolveAnalysisBridgeSettings(state, currentFileId));
    await analysis.applyAnalysisBridgeSettingsForFile(currentFileId, nextSettings);
  }

  async function applyBridgeHostSelection(hostShaderFileId: string | null): Promise<void> {
    await applyBridgeSettingsForCurrentFile((current) => ({
      ...current,
      hostShaderFileId,
      hostProgramBlockId: null,
      includeAllHostPrograms: false,
    }));
    const inferredPresetId = inferBridgeHostHighlightPresetId(hostShaderFileId);
    if (!inferredPresetId || !shouldAutoSyncBridgeHostPreset(state.highlightMacroPresetId)) {
      return;
    }
    await applyHighlightMacroPreset(inferredPresetId);
  }

  async function clearProjectSymbolCachesFromUi(): Promise<void> {
    try {
      await deps.clearProjectSymbolCaches();
      deps.setStatus(state, deps.text(state, "status.symbol.cache.cleared"));
      await deps.requestProjectSymbolHydration();
    } catch (error) {
      console.warn("[shader-viewer-v2] symbol cache clear failed", { error });
      deps.setStatus(state, deps.text(state, "status.symbol.cache.clearFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function applyRuntimeTraceEnabledSetting(enabled: boolean): Promise<void> {
    const nextEnabled = !!enabled;
    const previousEnabled = state.runtimeTraceEnabled;
    if (previousEnabled === nextEnabled) {
      syncUi();
      return;
    }
    state.runtimeTraceEnabled = nextEnabled;
    setRuntimeTraceEnabled(nextEnabled);
    syncUi();
    try {
      await syncRuntimeTraceEnabledToWorkers(state);
      deps.setStatus(
        state,
        deps.text(
          state,
          nextEnabled
            ? "status.highlightSettings.debug.runtimeTrace.enabled"
            : "status.highlightSettings.debug.runtimeTrace.disabled",
        ),
      );
    } catch (error) {
      state.runtimeTraceEnabled = previousEnabled;
      setRuntimeTraceEnabled(previousEnabled);
      syncUi();
      console.warn("[shader-viewer-v2] runtime trace toggle failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.debug.runtimeTrace.failed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function applyDisableSymbolCacheSetting(enabled: boolean): Promise<void> {
    const nextEnabled = !!enabled;
    const previousEnabled = state.disableSymbolCacheEnabled;
    if (previousEnabled === nextEnabled) {
      syncUi();
      return;
    }
    state.disableSymbolCacheEnabled = nextEnabled;
    persistDisableSymbolCacheEnabled(nextEnabled);
    syncUi();
    try {
      await deps.requestProjectSymbolHydration();
      deps.setStatus(
        state,
        deps.text(
          state,
          nextEnabled
            ? "status.highlightSettings.debug.symbolCache.enabled"
            : "status.highlightSettings.debug.symbolCache.disabled",
        ),
      );
    } catch (error) {
      state.disableSymbolCacheEnabled = previousEnabled;
      persistDisableSymbolCacheEnabled(previousEnabled);
      syncUi();
      console.warn("[shader-viewer-v2] symbol cache debug toggle failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.debug.symbolCache.failed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function resetDetailedSettingsToDefaults(): Promise<void> {
    try {
      await analysis.applyPreciseBranchTrackingSetting(DEFAULT_PRECISE_BRANCH_TRACKING, {
        persist: true,
        announce: false,
      });
      await analysis.applyBackgroundPrecisePreparationSetting(DEFAULT_BACKGROUND_PRECISE_PREPARATION, {
        persist: true,
        announce: false,
      });
      await analysis.applyInactiveSemanticDimmingSetting(DEFAULT_INACTIVE_SEMANTIC_DIMMING, {
        persist: true,
        announce: false,
      });
      await analysis.applyInactiveBranchRangeDimmingSetting(DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING, {
        persist: true,
        announce: false,
      });
      await analysis.commitHighlightMacroSelection(resolveHighlightPresetMacros(DEFAULT_HIGHLIGHT_MACRO_PRESET_ID), {
        nextSavedCustomMacros: [],
        statusText: null,
      });
      const currentFileId = state.documentState.currentFileId;
      if (currentFileId) {
        await analysis.applyAnalysisBridgeSettingsForFile(currentFileId, createDefaultAnalysisBridgeSettings());
      }
      state.highlightMacroSearchQuery = "";
      analysis.setHighlightSettingsActiveTab("analyzer");
      analysis.setHighlightSettingsMacroActiveTab("presets");
      deps.setStatus(state, deps.text(state, "status.highlightSettings.reset.completed"));
    } catch (error) {
      console.warn("[shader-viewer-v2] detailed settings reset failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.reset.failed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  function clearRecentHistoryFromUi(): void {
    deps.clearRecentHistory();
    deps.setStatus(state, deps.text(state, "status.highlightSettings.recentHistory.cleared"));
  }

  async function resetWorkspaceDataFromUi(): Promise<void> {
    try {
      await deps.resetWorkspaceData();
    } catch (error) {
      console.warn("[shader-viewer-v2] workspace reset failed", { error });
      deps.setStatus(state, deps.text(state, "status.workspace.reset.failed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  const ui = createHighlightPreprocessUi(state, deps.text, {
    onRefreshContextCatalog: () => {
      void analysis.refreshHighlightMacroContextCatalog();
    },
    onRefreshAnalyzer: () => {
      void refreshBridgeStateForCurrentFile();
    },
    onSwitchHighlightSettingsTab: (tabId: HighlightSettingsTabId) => analysis.setHighlightSettingsActiveTab(tabId),
    onSwitchHighlightSettingsMacroTab: (tabId) => analysis.setHighlightSettingsMacroActiveTab(tabId),
    onTogglePreciseBranchTracking: () => analysis.applyPreciseBranchTrackingSetting(!state.preciseBranchTrackingEnabled),
    onToggleBackgroundPrecisePreparation: () => analysis.applyBackgroundPrecisePreparationSetting(!state.backgroundPrecisePreparationEnabled),
    onToggleInactiveSemanticDimming: () => analysis.applyInactiveSemanticDimmingSetting(!state.inactiveSemanticDimmingEnabled),
    onToggleInactiveBranchRangeDimming: () => analysis.applyInactiveBranchRangeDimmingSetting(!state.inactiveBranchRangeDimmingEnabled),
    onToggleRuntimeTrace: () => applyRuntimeTraceEnabledSetting(!state.runtimeTraceEnabled),
    onToggleDisableSymbolCache: () => applyDisableSymbolCacheSetting(!state.disableSymbolCacheEnabled),
    onToggleDisablePersistedPreprocessCache: () =>
      analysis.applyPersistedPreprocessCacheDisableSetting(!state.disablePersistedPreprocessCacheEnabled),
    onClearProjectSymbolCaches: () => clearProjectSymbolCachesFromUi(),
    onClearHighlightAnalysisCaches: () => analysis.clearHighlightAnalysisCachesFromUi(),
    onClearRecentHistory: () => clearRecentHistoryFromUi(),
    onResetDetailedSettings: () => resetDetailedSettingsToDefaults(),
    onResetWorkspaceData: () => resetWorkspaceDataFromUi(),
    onApplyHighlightMacroPreset: (presetId) => applyHighlightMacroPreset(presetId),
    onToggleHighlightMacro: (macroName) => toggleHighlightMacro(macroName),
    onAddCustomHighlightMacro: (macroName) => addCustomHighlightMacro(macroName),
    onRemoveCustomHighlightMacro: (macroName) => removeCustomHighlightMacro(macroName),
    onExportHighlightMacroSettings: () => exportHighlightMacroSettings(),
    onImportHighlightMacroSettings: (file) => importHighlightMacroSettings(file),
    onSelectBridgeHost: (hostShaderFileId) => applyBridgeHostSelection(hostShaderFileId),
    onSelectBridgeProgram: ({ hostProgramBlockId, includeAllHostPrograms }) => applyBridgeSettingsForCurrentFile((current) => ({
      ...current,
      hostProgramBlockId,
      includeAllHostPrograms,
    })),
    onAddBridgeManualFile: (manualFileId) => applyBridgeSettingsForCurrentFile((current) => ({
      ...current,
      manualExtraFileIds: [...current.manualExtraFileIds, manualFileId],
    })),
    onRemoveBridgeManualFile: (manualFileId) => applyBridgeSettingsForCurrentFile((current) => ({
      ...current,
      manualExtraFileIds: current.manualExtraFileIds.filter((candidate) => candidate !== manualFileId),
    })),
    onResetBridge: () => applyBridgeSettingsForCurrentFile(() => createDefaultAnalysisBridgeSettings()),
    getResolvedBridgeState: () => {
      const currentFileId = state.documentState.currentFileId;
      return currentFileId ? getResolvedAnalysisBridgeState(state, currentFileId) : null;
    },
  });
  syncUi = () => ui.syncUi();

  return {
    syncUi: () => ui.syncUi(),
    registerUiBindings: () => ui.registerUiBindings(),
    registerWorkerListeners: () => analysis.registerWorkerListeners(),
    setPopoverOpen: (open) => ui.setPopoverOpen(open),
    isPopoverTarget: (target) => ui.isPopoverTarget(target),
    handleActiveFileChanged: (fileId, options) => analysis.handleActiveFileChanged(fileId, options),
    handleDocumentUpdated: (fileId) => analysis.handleDocumentUpdated(fileId),
    beginProgressiveInteractiveAccuracy: (fileId, interactionKind, cancelToken) =>
      analysis.beginProgressiveInteractiveAccuracy(fileId, interactionKind, cancelToken),
    ensureRootPreciseReady: (fileId, cancelToken) => analysis.ensureRootPreciseReady(fileId, cancelToken),
    ensureStrictInteractiveAccuracyReady: (fileId, interactionKind, requestedOverlayTargets, cancelToken) =>
      analysis.ensureStrictInteractiveAccuracyReady(fileId, interactionKind, requestedOverlayTargets, cancelToken),
    ensureInteractiveAccuracyReady: (fileId, interactionKind, cancelToken) =>
      analysis.ensureInteractiveAccuracyReady(fileId, interactionKind, cancelToken),
    ensureNavigationReady: (fileId, cancelToken) => analysis.ensureNavigationReady(fileId, cancelToken),
    detachVisiblePresentationOwner: () => analysis.detachVisiblePresentationOwner(),
    refreshInactiveRangesForActiveFile: (options) => analysis.refreshInactiveRangesForActiveFile(options),
    awaitVisibleSemanticTokensForCurrentFile: (fileId, cancelToken) =>
      analysis.awaitVisibleSemanticTokensForCurrentFile(fileId, cancelToken),
  };
}

export type {
  InteractiveAccuracyDecision,
  InteractiveAccuracyKind,
  MonacoCancellationTokenLike,
  ProgressiveInteractiveAccuracyKind,
  ProgressiveInteractiveAccuracyResult,
};

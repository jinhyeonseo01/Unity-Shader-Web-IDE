import { getViewerV2Text } from "../i18n";
import {
  isEffectiveInactiveBranchRangeDimmingEnabled,
  isEffectiveInactiveSemanticDimmingEnabled,
} from "./highlight-macro-state";
import type { AnalysisBridgeResolvedState, HighlightSettingsMacroTabId, HighlightSettingsTabId, RuntimeState } from "./runtime-state";
import {
  ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE,
  renderAnalysisBridgeControls,
} from "./highlight-preprocess-ui-analyzer";
import { renderHighlightMacroControls } from "./highlight-preprocess-ui-macros";

export type HighlightTextFn = (
  state: RuntimeState,
  key: Parameters<typeof getViewerV2Text>[1],
  params?: Record<string, unknown>,
) => string;

export type HighlightPreprocessUiCallbacks = {
  onRefreshContextCatalog: () => void;
  onRefreshAnalyzer: () => void;
  onSwitchHighlightSettingsTab: (tabId: HighlightSettingsTabId) => void;
  onSwitchHighlightSettingsMacroTab: (tabId: HighlightSettingsMacroTabId) => void;
  onTogglePreciseBranchTracking: () => void | Promise<void>;
  onToggleBackgroundPrecisePreparation: () => void | Promise<void>;
  onToggleInactiveSemanticDimming: () => void | Promise<void>;
  onToggleInactiveBranchRangeDimming: () => void | Promise<void>;
  onToggleRuntimeTrace: () => void | Promise<void>;
  onToggleDisableSymbolCache: () => void | Promise<void>;
  onToggleDisablePersistedPreprocessCache: () => void | Promise<void>;
  onClearProjectSymbolCaches: () => void | Promise<void>;
  onClearHighlightAnalysisCaches: () => void | Promise<void>;
  onClearRecentHistory: () => void | Promise<void>;
  onResetDetailedSettings: () => void | Promise<void>;
  onResetWorkspaceData: () => void | Promise<void>;
  onApplyHighlightMacroPreset: (presetId: Exclude<import("../highlight-macro-controls").HighlightMacroPresetId, "custom">) => void | Promise<void>;
  onToggleHighlightMacro: (macroName: string) => void | Promise<void>;
  onAddCustomHighlightMacro: (macroName: string) => void | Promise<void>;
  onRemoveCustomHighlightMacro: (macroName: string) => void | Promise<void>;
  onExportHighlightMacroSettings: () => void | Promise<void>;
  onImportHighlightMacroSettings: (file: File | null | undefined) => void | Promise<void>;
  onSelectBridgeHost: (hostShaderFileId: string | null) => void | Promise<void>;
  onSelectBridgeProgram: (selection: {
    hostProgramBlockId: string | null;
    includeAllHostPrograms: boolean;
  }) => void | Promise<void>;
  onAddBridgeManualFile: (fileId: string) => void | Promise<void>;
  onRemoveBridgeManualFile: (fileId: string) => void | Promise<void>;
  onResetBridge: () => void | Promise<void>;
  getResolvedBridgeState: () => AnalysisBridgeResolvedState | null;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function positionHighlightSettingsPopover(state: RuntimeState): void {
  const popover = state.layout.highlightSettingsPopoverEl;
  const anchor = state.layout.highlightSettingsButtonEl;
  if (popover.hidden || !anchor.isConnected || !state.root.isConnected) {
    return;
  }

  const margin = 12;
  const gap = 10;
  popover.style.left = "0px";
  popover.style.top = "0px";
  const rootRect = state.root.getBoundingClientRect();
  const anchorRect = anchor.getBoundingClientRect();
  const popoverRect = popover.getBoundingClientRect();
  const preferredLeft = anchorRect.right - rootRect.left - popoverRect.width;
  const maxLeft = Math.max(margin, state.root.clientWidth - popover.offsetWidth - margin);
  const fallbackTop = anchorRect.top - rootRect.top - popover.offsetHeight - gap;
  const preferredTop = anchorRect.bottom - rootRect.top + gap;
  const maxTop = Math.max(margin, state.root.clientHeight - popover.offsetHeight - margin);

  const left = clamp(preferredLeft, margin, maxLeft);
  const top = preferredTop <= maxTop ? preferredTop : Math.max(margin, fallbackTop);

  popover.style.left = `${Math.round(left)}px`;
  popover.style.top = `${Math.round(top)}px`;
}

function syncHighlightSettingsTabs(state: RuntimeState): void {
  const isAnalyzer = state.highlightSettingsActiveTab === "analyzer";
  state.layout.highlightSettingsTabGeneralEl.classList.toggle("is-active", !isAnalyzer);
  state.layout.highlightSettingsTabGeneralEl.setAttribute("aria-selected", !isAnalyzer ? "true" : "false");
  state.layout.highlightSettingsTabAnalyzerEl.classList.toggle("is-active", isAnalyzer);
  state.layout.highlightSettingsTabAnalyzerEl.setAttribute("aria-selected", isAnalyzer ? "true" : "false");
  state.layout.highlightSettingsPanelGeneralEl.hidden = isAnalyzer;
  state.layout.highlightSettingsPanelAnalyzerEl.hidden = !isAnalyzer;
}

function syncHighlightSettingsMacroTabs(state: RuntimeState): void {
  const isPresets = state.highlightSettingsMacroActiveTab === "presets";
  state.layout.highlightSettingsMacroTabPresetsEl.classList.toggle("is-active", isPresets);
  state.layout.highlightSettingsMacroTabPresetsEl.setAttribute("aria-selected", isPresets ? "true" : "false");
  state.layout.highlightSettingsMacroTabIndividualEl.classList.toggle("is-active", !isPresets);
  state.layout.highlightSettingsMacroTabIndividualEl.setAttribute("aria-selected", !isPresets ? "true" : "false");
  state.layout.highlightSettingsMacroPanelPresetsEl.hidden = !isPresets;
  state.layout.highlightSettingsMacroPanelIndividualEl.hidden = isPresets;
}

export function createHighlightPreprocessUi(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
): {
  syncUi: () => void;
  setPopoverOpen: (open: boolean) => void;
  isPopoverTarget: (target: EventTarget | null) => boolean;
  registerUiBindings: () => void;
} {
  const syncUi = () => {
    const isOpen = state.highlightSettingsPopoverOpen;
    const preciseEnabled = state.preciseBranchTrackingEnabled;
    const storedDimEnabled = state.inactiveSemanticDimmingEnabled;
    const storedRangeDimEnabled = state.inactiveBranchRangeDimmingEnabled;
    const effectiveDimEnabled = isEffectiveInactiveSemanticDimmingEnabled(state);
    const effectiveRangeDimEnabled = isEffectiveInactiveBranchRangeDimmingEnabled(state);
    const button = state.layout.highlightSettingsButtonEl;
    const groupToggle = state.layout.highlightSettingsGroupToggleEl;
    const groupToggleState = state.layout.highlightSettingsGroupToggleStateEl;
    const backgroundToggle = state.layout.highlightSettingsBackgroundPrepToggleEl;
    const backgroundToggleState = state.layout.highlightSettingsBackgroundPrepToggleStateEl;
    const toggle = state.layout.highlightSettingsToggleEl;
    const toggleState = state.layout.highlightSettingsToggleStateEl;
    const rangeToggle = state.layout.highlightSettingsRangeToggleEl;
    const rangeToggleState = state.layout.highlightSettingsRangeToggleStateEl;
    const clearSymbolCacheButton = state.layout.highlightSettingsClearSymbolCacheEl;
    const clearCacheButton = state.layout.highlightSettingsClearCacheEl;
    const clearRecentHistoryButton = state.layout.highlightSettingsClearRecentHistoryEl;
    const resetSettingsButton = state.layout.highlightSettingsResetSettingsEl;
    const resetWorkspaceButton = state.layout.highlightSettingsResetWorkspaceEl;
    const runtimeTraceToggle = state.layout.highlightSettingsRuntimeTraceToggleEl;
    const runtimeTraceToggleState = state.layout.highlightSettingsRuntimeTraceToggleStateEl;
    const disableSymbolCacheToggle = state.layout.highlightSettingsDisableSymbolCacheToggleEl;
    const disableSymbolCacheToggleState = state.layout.highlightSettingsDisableSymbolCacheToggleStateEl;
    const disablePreprocessCacheToggle = state.layout.highlightSettingsDisablePreprocessCacheToggleEl;
    const disablePreprocessCacheToggleState = state.layout.highlightSettingsDisablePreprocessCacheToggleStateEl;
    const popover = state.layout.highlightSettingsPopoverEl;
    const macroSearchInput = state.layout.highlightSettingsMacroSearchInputEl;

    button.setAttribute("aria-expanded", isOpen ? "true" : "false");
    button.classList.toggle("is-active", isOpen);
    groupToggle.setAttribute("aria-pressed", preciseEnabled ? "true" : "false");
    groupToggle.classList.toggle("is-enabled", preciseEnabled);
    groupToggle.disabled = state.highlightAnalysisBusy;
    groupToggleState.textContent = text(
      state,
      preciseEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
    backgroundToggle.setAttribute("aria-pressed", state.backgroundPrecisePreparationEnabled ? "true" : "false");
    backgroundToggle.classList.toggle("is-enabled", state.backgroundPrecisePreparationEnabled);
    backgroundToggle.classList.toggle("is-suspended", !preciseEnabled && state.backgroundPrecisePreparationEnabled);
    backgroundToggle.disabled = state.highlightAnalysisBusy || !preciseEnabled;
    backgroundToggleState.textContent = text(
      state,
      state.backgroundPrecisePreparationEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
    toggle.setAttribute("aria-pressed", storedDimEnabled ? "true" : "false");
    toggle.classList.toggle("is-enabled", storedDimEnabled);
    toggle.classList.toggle("is-suspended", !preciseEnabled && storedDimEnabled);
    toggle.disabled = state.highlightAnalysisBusy || !preciseEnabled;
    toggleState.textContent = text(
      state,
      storedDimEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
    rangeToggle.setAttribute("aria-pressed", storedRangeDimEnabled ? "true" : "false");
    rangeToggle.classList.toggle("is-enabled", storedRangeDimEnabled);
    rangeToggle.classList.toggle("is-suspended", !preciseEnabled && storedRangeDimEnabled);
    rangeToggle.disabled = state.highlightAnalysisBusy || !preciseEnabled;
    rangeToggleState.textContent = text(
      state,
      storedRangeDimEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
    clearSymbolCacheButton.disabled = state.highlightAnalysisBusy || state.projectSymbolHydrationInFlight;
    clearCacheButton.disabled = state.highlightAnalysisBusy;
    clearRecentHistoryButton.disabled = state.highlightAnalysisBusy;
    resetSettingsButton.disabled = state.highlightAnalysisBusy;
    resetWorkspaceButton.disabled = state.highlightAnalysisBusy;
    runtimeTraceToggle.setAttribute("aria-pressed", state.runtimeTraceEnabled ? "true" : "false");
    runtimeTraceToggle.classList.toggle("is-enabled", state.runtimeTraceEnabled);
    runtimeTraceToggle.disabled = false;
    runtimeTraceToggleState.textContent = text(
      state,
      state.runtimeTraceEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
    disableSymbolCacheToggle.setAttribute("aria-pressed", state.disableSymbolCacheEnabled ? "true" : "false");
    disableSymbolCacheToggle.classList.toggle("is-enabled", state.disableSymbolCacheEnabled);
    disableSymbolCacheToggle.disabled = state.projectSymbolHydrationInFlight;
    disableSymbolCacheToggleState.textContent = text(
      state,
      state.disableSymbolCacheEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
    disablePreprocessCacheToggle.setAttribute("aria-pressed", state.disablePersistedPreprocessCacheEnabled ? "true" : "false");
    disablePreprocessCacheToggle.classList.toggle("is-enabled", state.disablePersistedPreprocessCacheEnabled);
    disablePreprocessCacheToggle.disabled = state.highlightAnalysisBusy;
    disablePreprocessCacheToggleState.textContent = text(
      state,
      state.disablePersistedPreprocessCacheEnabled
        ? "layout.highlightSettings.state.on"
        : "layout.highlightSettings.state.off",
    );
    state.layout.highlightSettingsPresetSelectEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsExportEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsImportEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsImportInputEl.disabled = state.highlightAnalysisBusy;
    if (macroSearchInput.value !== state.highlightMacroSearchQuery) {
      macroSearchInput.value = state.highlightMacroSearchQuery;
    }
    macroSearchInput.disabled = state.highlightAnalysisBusy;
    popover.classList.toggle("is-busy", state.highlightAnalysisBusy);
    popover.setAttribute("aria-busy", state.highlightAnalysisBusy ? "true" : "false");
    state.root.dataset.preciseBranchTracking = preciseEnabled ? "true" : "false";
    state.root.dataset.backgroundPrecisePreparation = state.backgroundPrecisePreparationEnabled ? "true" : "false";
    state.root.dataset.semanticInactiveDimming = effectiveDimEnabled ? "true" : "false";
    state.root.dataset.inactiveBranchRangeDimming = effectiveRangeDimEnabled ? "true" : "false";
    syncHighlightSettingsTabs(state);
    syncHighlightSettingsMacroTabs(state);
    renderHighlightMacroControls(state, text, callbacks);
    renderAnalysisBridgeControls(state, text, callbacks);
    popover.hidden = !isOpen;
    if (isOpen) {
      positionHighlightSettingsPopover(state);
    } else {
      popover.style.removeProperty("left");
      popover.style.removeProperty("top");
    }
  };

  const setPopoverOpen = (open: boolean) => {
    const nextOpen = !!open;
    const wasOpen = state.highlightSettingsPopoverOpen;
    if (!nextOpen && wasOpen) {
      state.highlightMacroSearchQuery = "";
    }
    state.highlightSettingsPopoverOpen = nextOpen;
    syncUi();
    if (nextOpen) {
      callbacks.onRefreshContextCatalog();
      callbacks.onRefreshAnalyzer();
      window.requestAnimationFrame(() => {
        if (state.highlightSettingsPopoverOpen) {
          const focusTarget = state.highlightSettingsActiveTab === "analyzer"
            ? state.layout.highlightSettingsBridgeHostSelectEl
            : state.layout.highlightSettingsGroupToggleEl;
          focusTarget.focus({ preventScroll: true });
        }
      });
      return;
    }
    if (!wasOpen) return;
    const activeEl = document.activeElement;
    if (activeEl instanceof HTMLElement && state.layout.highlightSettingsPopoverEl.contains(activeEl)) {
      state.layout.highlightSettingsButtonEl.focus({ preventScroll: true });
    }
  };

  const isPopoverTarget = (target: EventTarget | null) =>
    target instanceof Node && state.layout.highlightSettingsPopoverEl.contains(target);

  const registerUiBindings = () => {
    state.layout.highlightSettingsButtonEl.addEventListener("click", (event) => {
      event.stopPropagation();
      setPopoverOpen(!state.highlightSettingsPopoverOpen);
    });

    state.layout.highlightSettingsCloseEl.addEventListener("click", (event) => {
      event.stopPropagation();
      setPopoverOpen(false);
    });

    state.layout.highlightSettingsTabGeneralEl.addEventListener("click", (event) => {
      event.stopPropagation();
      callbacks.onSwitchHighlightSettingsTab("general");
    });

    state.layout.highlightSettingsTabAnalyzerEl.addEventListener("click", (event) => {
      event.stopPropagation();
      callbacks.onSwitchHighlightSettingsTab("analyzer");
      callbacks.onRefreshAnalyzer();
    });

    state.layout.highlightSettingsMacroTabPresetsEl.addEventListener("click", (event) => {
      event.stopPropagation();
      callbacks.onSwitchHighlightSettingsMacroTab("presets");
    });

    state.layout.highlightSettingsMacroTabIndividualEl.addEventListener("click", (event) => {
      event.stopPropagation();
      callbacks.onSwitchHighlightSettingsMacroTab("individual");
    });

    state.layout.highlightSettingsMacroSearchInputEl.addEventListener("input", (event) => {
      event.stopPropagation();
      state.highlightMacroSearchQuery = state.layout.highlightSettingsMacroSearchInputEl.value;
      syncUi();
    });

    state.layout.highlightSettingsGroupToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onTogglePreciseBranchTracking();
    });

    state.layout.highlightSettingsBackgroundPrepToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onToggleBackgroundPrecisePreparation();
    });

    state.layout.highlightSettingsToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onToggleInactiveSemanticDimming();
    });

    state.layout.highlightSettingsRangeToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onToggleInactiveBranchRangeDimming();
    });

    state.layout.highlightSettingsRuntimeTraceToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onToggleRuntimeTrace();
    });

    state.layout.highlightSettingsDisableSymbolCacheToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onToggleDisableSymbolCache();
    });

    state.layout.highlightSettingsDisablePreprocessCacheToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onToggleDisablePersistedPreprocessCache();
    });

    state.layout.highlightSettingsClearSymbolCacheEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onClearProjectSymbolCaches();
    });

    state.layout.highlightSettingsClearCacheEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onClearHighlightAnalysisCaches();
    });

    state.layout.highlightSettingsClearRecentHistoryEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onClearRecentHistory();
    });

    state.layout.highlightSettingsResetSettingsEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onResetDetailedSettings();
    });

    state.layout.highlightSettingsResetWorkspaceEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onResetWorkspaceData();
    });

    state.layout.highlightSettingsPresetSelectEl.addEventListener("change", (event) => {
      event.stopPropagation();
      const nextPresetId = state.layout.highlightSettingsPresetSelectEl.value as import("../highlight-macro-controls").HighlightMacroPresetId;
      if (nextPresetId === "custom") {
        syncUi();
        return;
      }
      void callbacks.onApplyHighlightMacroPreset(nextPresetId);
    });

    state.layout.highlightSettingsExportEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onExportHighlightMacroSettings();
    });

    state.layout.highlightSettingsImportEl.addEventListener("click", (event) => {
      event.stopPropagation();
      state.layout.highlightSettingsImportInputEl.click();
    });

    state.layout.highlightSettingsImportInputEl.addEventListener("change", () => {
      const file = state.layout.highlightSettingsImportInputEl.files?.[0] || null;
      state.layout.highlightSettingsImportInputEl.value = "";
      void callbacks.onImportHighlightMacroSettings(file);
    });

    state.layout.highlightSettingsBridgeHostSelectEl.addEventListener("change", (event) => {
      event.stopPropagation();
      const nextHostFileId = state.layout.highlightSettingsBridgeHostSelectEl.value || null;
      void callbacks.onSelectBridgeHost(nextHostFileId);
    });

    state.layout.highlightSettingsBridgeProgramSelectEl.addEventListener("change", (event) => {
      event.stopPropagation();
      const nextValue = state.layout.highlightSettingsBridgeProgramSelectEl.value || "";
      void callbacks.onSelectBridgeProgram({
        hostProgramBlockId: nextValue && nextValue !== ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE ? nextValue : null,
        includeAllHostPrograms: nextValue === ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE,
      });
    });

    state.layout.highlightSettingsBridgeManualSelectEl.addEventListener("change", () => {
      syncUi();
    });

    state.layout.highlightSettingsBridgeManualAddEl.addEventListener("click", (event) => {
      event.stopPropagation();
      const nextFileId = state.layout.highlightSettingsBridgeManualSelectEl.value || "";
      if (!nextFileId) {
        return;
      }
      void callbacks.onAddBridgeManualFile(nextFileId);
    });

    state.layout.highlightSettingsBridgeResetEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onResetBridge();
    });

    state.layout.highlightSettingsPopoverEl.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    state.layout.highlightSettingsPopoverEl.addEventListener("click", (event) => {
      event.stopPropagation();
    });
    state.layout.highlightSettingsPopoverEl.addEventListener("wheel", (event) => {
      event.stopPropagation();
    }, { passive: true });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!state.layout.highlightSettingsPopoverEl.hidden) {
        setPopoverOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (!state.layout.highlightSettingsPopoverEl.hidden) {
        positionHighlightSettingsPopover(state);
      }
    });
    window.addEventListener("scroll", (event) => {
      if (!state.layout.highlightSettingsPopoverEl.hidden && !isPopoverTarget(event.target)) {
        positionHighlightSettingsPopover(state);
      }
    }, true);
  };

  return {
    syncUi,
    setPopoverOpen,
    isPopoverTarget,
    registerUiBindings,
  };
}

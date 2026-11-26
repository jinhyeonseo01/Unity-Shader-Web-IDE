import { ChevronRight, ScanSearch } from "lucide";
import { getViewerV2Text } from "../i18n";
import { replaceLayoutIcon } from "../ui/layout-icons";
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
  onToggleInactiveSemanticDimming: () => void | Promise<void>;
  onToggleInactiveBranchRangeDimming: () => void | Promise<void>;
  onToggleRuntimeTrace: () => void | Promise<void>;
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
  // The analyzer part lives in the right-side panel now (plan §9 R6): both stay visible.
  state.layout.highlightSettingsPanelGeneralEl.hidden = false;
  state.layout.highlightSettingsPanelAnalyzerEl.hidden = false;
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
    const storedDimEnabled = state.inactiveSemanticDimmingEnabled;
    const storedRangeDimEnabled = state.inactiveBranchRangeDimmingEnabled;
    const effectiveDimEnabled = isEffectiveInactiveSemanticDimmingEnabled(state);
    const effectiveRangeDimEnabled = isEffectiveInactiveBranchRangeDimmingEnabled(state);
    const button = state.layout.highlightSettingsButtonEl;
    const toggle = state.layout.highlightSettingsToggleEl;
    const toggleState = state.layout.highlightSettingsToggleStateEl;
    const rangeToggle = state.layout.highlightSettingsRangeToggleEl;
    const rangeToggleState = state.layout.highlightSettingsRangeToggleStateEl;
    const clearRecentHistoryButton = state.layout.highlightSettingsClearRecentHistoryEl;
    const resetSettingsButton = state.layout.highlightSettingsResetSettingsEl;
    const resetWorkspaceButton = state.layout.highlightSettingsResetWorkspaceEl;
    const runtimeTraceToggle = state.layout.highlightSettingsRuntimeTraceToggleEl;
    const runtimeTraceToggleState = state.layout.highlightSettingsRuntimeTraceToggleStateEl;
    const popover = state.layout.highlightSettingsPopoverEl;
    const macroSearchInput = state.layout.highlightSettingsMacroSearchInputEl;

    button.setAttribute("aria-expanded", isOpen ? "true" : "false");
    button.classList.toggle("is-active", isOpen);
    toggle.setAttribute("aria-pressed", storedDimEnabled ? "true" : "false");
    toggle.classList.toggle("is-enabled", storedDimEnabled);
    toggle.disabled = state.highlightAnalysisBusy;
    toggleState.textContent = text(
      state,
      storedDimEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
    rangeToggle.setAttribute("aria-pressed", storedRangeDimEnabled ? "true" : "false");
    rangeToggle.classList.toggle("is-enabled", storedRangeDimEnabled);
    rangeToggle.disabled = state.highlightAnalysisBusy;
    rangeToggleState.textContent = text(
      state,
      storedRangeDimEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
    );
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
    state.layout.highlightSettingsPresetSelectEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsExportEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsImportEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsImportInputEl.disabled = state.highlightAnalysisBusy;
    if (macroSearchInput.value !== state.highlightMacroSearchQuery) {
      macroSearchInput.value = state.highlightMacroSearchQuery;
    }
    macroSearchInput.disabled = state.highlightAnalysisBusy;
    popover.classList.toggle("is-busy", state.highlightAnalysisBusy);
    state.layout.analyzerPanelEl.classList.toggle("is-busy", state.highlightAnalysisBusy);
    popover.setAttribute("aria-busy", state.highlightAnalysisBusy ? "true" : "false");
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
            : state.layout.highlightSettingsToggleEl;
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

  // Right-side analyzer panel (plan §9 R6, 2026-11-27). Collapsed by default to
  // one icon; the open state is a per-viewer convenience in localStorage.
  const ANALYZER_OPEN_STORAGE_KEY = "shader-viewer-v2.layout.analyzerOpen.v1";
  const mountAnalyzerPanel = () => {
    const { analyzerBodyEl, analyzerToggleEl, mainEl } = state.layout;
    analyzerBodyEl.appendChild(state.layout.highlightSettingsPanelAnalyzerEl);
    state.layout.highlightSettingsPanelAnalyzerEl.hidden = false;
    state.layout.highlightSettingsTabAnalyzerEl.closest<HTMLElement>("[role=tablist]")?.setAttribute("hidden", "");
    let open = false;
    try {
      open = window.localStorage.getItem(ANALYZER_OPEN_STORAGE_KEY) === "1";
    } catch {
      // Storage blocked: start collapsed.
    }
    const iconHost = state.root.querySelector<HTMLElement>("[data-svv2-icon-analyzer-toggle]");
    const apply = () => {
      mainEl.classList.toggle("is-analyzer-collapsed", !open);
      const label = text(state, open ? "layout.analyzerPanel.close" : "layout.analyzerPanel.open");
      analyzerToggleEl.setAttribute("aria-expanded", open ? "true" : "false");
      analyzerToggleEl.setAttribute("aria-label", label);
      analyzerToggleEl.title = label;
      replaceLayoutIcon(iconHost, (open ? ChevronRight : ScanSearch) as Parameters<typeof replaceLayoutIcon>[1], "shader-viewer-v2-action-icon shader-viewer-v2-panel-toggle-icon");
    };
    analyzerToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      open = !open;
      try {
        window.localStorage.setItem(ANALYZER_OPEN_STORAGE_KEY, open ? "1" : "0");
      } catch {
        // Ignore storage failures.
      }
      apply();
      if (open) {
        callbacks.onRefreshContextCatalog();
        callbacks.onRefreshAnalyzer();
      }
    });
    apply();
    if (open) {
      callbacks.onRefreshContextCatalog();
      callbacks.onRefreshAnalyzer();
    }
  };

  const registerUiBindings = () => {
    mountAnalyzerPanel();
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

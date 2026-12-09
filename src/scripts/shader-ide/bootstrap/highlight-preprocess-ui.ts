import { ScanSearch, SlidersHorizontal } from "lucide";
import { getViewerText } from "../i18n";
import { replaceLayoutIcon } from "../ui/layout-icons";
import { settingsResetScopesOf, type SettingsResetScope } from "../state/settings-reset";
import {
  isEffectiveInactiveBranchRangeDimmingEnabled,
  isEffectiveInactiveSemanticDimmingEnabled,
} from "./highlight-macro-state";
import type { AnalysisBridgeResolvedState, HighlightSettingsMacroTabId, RuntimeState } from "./runtime-state";
import {
  ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE,
  renderAnalysisBridgeControls,
} from "./highlight-preprocess-ui-analyzer";
import { renderHighlightMacroControls } from "./highlight-preprocess-ui-macros";
import type { RenderingEnvironmentState } from "./rendering-environment-state";
import { renderRenderingEnvironmentControls } from "./highlight-preprocess-ui-environment";

export type HighlightTextFn = (
  state: RuntimeState,
  key: Parameters<typeof getViewerText>[1],
  params?: Record<string, unknown>,
) => string;

export type HighlightPreprocessUiCallbacks = {
  onRefreshContextCatalog: () => void;
  onRefreshAnalyzer: () => void;
  onSwitchHighlightSettingsMacroTab: (tabId: HighlightSettingsMacroTabId) => void;
  onToggleInactiveBranchRangeDimming: () => void | Promise<void>;
  onToggleRuntimeTrace: () => void | Promise<void>;
  onClearRecentHistory: () => void | Promise<void>;
  onResetSettings: (scopes: SettingsResetScope[]) => void | Promise<void>;
  onResetWorkspaceData: () => void | Promise<void>;
  onApplyHighlightMacroPreset: (presetId: Exclude<import("../highlight-macro-controls").HighlightMacroPresetId, "custom">) => void | Promise<void>;
  onToggleHighlightMacro: (macroName: string) => void | Promise<void>;
  onSelectKeywordGroupOption: (options: readonly string[], selected: string) => void | Promise<void>;
  onChangeRenderingEnvironment: (next: RenderingEnvironmentState) => void | Promise<void>;
  onAddCustomHighlightMacro: (macroName: string) => void | Promise<void>;
  onRemoveCustomHighlightMacro: (macroName: string) => void | Promise<void>;
  onExportHighlightMacroSettings: () => void | Promise<void>;
  onImportHighlightMacroSettings: (file: File | null | undefined) => void | Promise<void>;
  onSelectBridgeHost: (hostShaderFileId: string | null) => void | Promise<void>;
  onSelectBridgeProgram: (selection: {
    hostProgramBlockId: string | null;
    includeAllHostPrograms: boolean;
  }) => void | Promise<void>;
  onResetBridge: () => void | Promise<void>;
  getResolvedBridgeState: () => AnalysisBridgeResolvedState | null;
};

function syncHighlightSettingsMacroTabs(state: RuntimeState): void {
  const active = state.highlightSettingsMacroActiveTab;
  const tabs: Array<[HighlightSettingsMacroTabId, HTMLElement, HTMLElement]> = [
    ["presets", state.layout.highlightSettingsMacroTabPresetsEl, state.layout.highlightSettingsMacroPanelPresetsEl],
    ["individual", state.layout.highlightSettingsMacroTabIndividualEl, state.layout.highlightSettingsMacroPanelIndividualEl],
  ];
  for (const [id, tabEl, panelEl] of tabs) {
    tabEl.classList.toggle("is-active", id === active);
    tabEl.setAttribute("aria-selected", id === active ? "true" : "false");
    panelEl.hidden = id !== active;
  }
}

export function createHighlightPreprocessUi(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
): {
  syncUi: () => void;
  registerUiBindings: () => void;
} {
  // Tool views (plan §9 R6; on the left rail since 2026-12-01). Each tool is
  // one part of the settings dialog and registers as a side view after the
  // panels (ui/side-views.ts). The part moves into the shared tool host while
  // its view shows and back into the dialog while the dialog shows that tab
  // (one DOM node, no copy). A new tool is one more entry in `toolDefs`.
  type ToolDef = {
    id: string;
    contentEl: HTMLElement;
    home: Comment;
    titleKey: Parameters<typeof getViewerText>[1];
    subtitleKey: Parameters<typeof getViewerText>[1];
    onShow?: () => void;
  };
  let tools: ToolDef[] = [];

  const placeTools = () => {
    if (tools.length === 0) return;
    const { toolBodyEl } = state.layout;
    const activeId = state.sideViews.activeId();
    for (const tool of tools) {
      if (activeId === tool.id) {
        if (tool.contentEl.parentElement !== toolBodyEl) toolBodyEl.appendChild(tool.contentEl);
      } else if (tool.home.nextSibling !== tool.contentEl) {
        tool.home.after(tool.contentEl);
      }
    }
    const current = tools.find((tool) => tool.id === activeId);
    if (current) {
      state.layout.toolTitleEl.textContent = text(state, current.titleKey);
      state.layout.toolSubtitleEl.textContent = text(state, current.subtitleKey);
    }
  };

  const syncUi = () => {
    const storedRangeDimEnabled = state.inactiveBranchRangeDimmingEnabled;
    const effectiveDimEnabled = isEffectiveInactiveSemanticDimmingEnabled(state);
    const effectiveRangeDimEnabled = isEffectiveInactiveBranchRangeDimmingEnabled(state);
    const clearRecentHistoryButton = state.layout.highlightSettingsClearRecentHistoryEl;
    const resetWorkspaceButton = state.layout.highlightSettingsResetWorkspaceEl;
    const runtimeTraceToggle = state.layout.highlightSettingsRuntimeTraceToggleEl;
    const runtimeTraceToggleState = state.layout.highlightSettingsRuntimeTraceToggleStateEl;
    const macroSearchInput = state.layout.highlightSettingsMacroSearchInputEl;

    for (const rangeToggle of state.layout.inactiveRangeToggleEls) {
      rangeToggle.setAttribute("aria-pressed", storedRangeDimEnabled ? "true" : "false");
      rangeToggle.classList.toggle("is-enabled", storedRangeDimEnabled);
      rangeToggle.disabled = state.highlightAnalysisBusy;
      const label = rangeToggle.querySelector<HTMLElement>("[data-ide-inactive-range-toggle-state]");
      if (label) {
        label.textContent = text(
          state,
          storedRangeDimEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
        );
      }
    }
    clearRecentHistoryButton.disabled = state.highlightAnalysisBusy;
    for (const button of state.layout.highlightSettingsResetButtonEls) button.disabled = state.highlightAnalysisBusy;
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
    state.layout.toolHostEl.classList.toggle("is-busy", state.highlightAnalysisBusy);
    state.root.dataset.semanticInactiveDimming = effectiveDimEnabled ? "true" : "false";
    state.root.dataset.inactiveBranchRangeDimming = effectiveRangeDimEnabled ? "true" : "false";
    placeTools();
    syncHighlightSettingsMacroTabs(state);
    renderHighlightMacroControls(state, text, callbacks);
    renderRenderingEnvironmentControls(state, text, callbacks);
    renderAnalysisBridgeControls(state, text, callbacks);
  };

  const mountToolViews = () => {
    const refreshAnalyzer = () => {
      callbacks.onRefreshContextCatalog();
      callbacks.onRefreshAnalyzer();
    };
    const toolDefs: Array<Omit<ToolDef, "home"> & { icon: Parameters<typeof replaceLayoutIcon>[1] }> = [
      {
        id: "analyzer",
        contentEl: state.layout.highlightSettingsPanelAnalyzerEl,
        titleKey: "layout.analyzerPanel.title",
        subtitleKey: "layout.analyzerPanel.subtitle",
        icon: ScanSearch as Parameters<typeof replaceLayoutIcon>[1],
        onShow: refreshAnalyzer,
      },
      {
        id: "display",
        contentEl: state.layout.highlightSettingsPanelGeneralEl,
        titleKey: "layout.toolPanel.display.title",
        subtitleKey: "layout.toolPanel.display.subtitle",
        icon: SlidersHorizontal as Parameters<typeof replaceLayoutIcon>[1],
      },
    ];
    tools = toolDefs.map(({ icon: _icon, ...def }) => {
      const home = document.createComment(`ide-tool-home:${def.id}`);
      def.contentEl.before(home);
      return { ...def, home };
    });
    // Tools read the open file: only code pages have them.
    const onCodePage = () => state.layout.mainEl.dataset.idePageMode === "code";
    for (const def of toolDefs) {
      state.sideViews.register({
        id: def.id,
        group: "tools",
        icon: def.icon,
        label: () => text(state, def.titleKey),
        element: state.layout.toolHostEl,
        isAvailable: onCodePage,
        onShow: () => {
          placeTools();
          def.onShow?.();
        },
      });
    }
    state.sideViews.onChange(() => placeTools());
    placeTools();
  };

  const registerUiBindings = () => {
    mountToolViews();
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

    for (const rangeToggle of state.layout.inactiveRangeToggleEls) {
      rangeToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        void callbacks.onToggleInactiveBranchRangeDimming();
      });
    }

    state.layout.highlightSettingsRuntimeTraceToggleEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onToggleRuntimeTrace();
    });





    state.layout.highlightSettingsClearRecentHistoryEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onClearRecentHistory();
    });

    for (const button of state.layout.highlightSettingsResetButtonEls) {
      const scopes = settingsResetScopesOf(button.dataset.ideHighlightSettingsReset);
      if (!scopes) continue;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        void callbacks.onResetSettings(scopes);
      });
    }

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


    state.layout.highlightSettingsBridgeResetEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onResetBridge();
    });

  };

  return {
    syncUi,
    registerUiBindings,
  };
}

import { getViewerV2Text } from "../i18n";
import {
  detectHighlightMacroPresetId,
  HIGHLIGHT_BUILTIN_MACRO_GROUPS,
  HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION,
  HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY,
  HIGHLIGHT_MACRO_PRESETS,
  HIGHLIGHT_MACRO_SECTION_ORDER,
  isBuiltInHighlightMacro,
  normalizeMacroTokenList,
  type HighlightMacroPresetId,
  type PersistedHighlightMacroSettings,
} from "../highlight-macro-controls";
import type { AnalysisBridgeResolvedState, HighlightSettingsMacroTabId, HighlightSettingsTabId, RuntimeState } from "./runtime-state";
import { DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID } from "./constants";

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
  onClearProjectSymbolCaches: () => void | Promise<void>;
  onClearHighlightAnalysisCaches: () => void | Promise<void>;
  onResetDetailedSettings: () => void | Promise<void>;
  onResetWorkspaceData: () => void | Promise<void>;
  onApplyHighlightMacroPreset: (presetId: Exclude<HighlightMacroPresetId, "custom">) => void | Promise<void>;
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

const ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE = "__all__";

const HIGHLIGHT_PRESET_LABEL_KEY_BY_ID: Record<HighlightMacroPresetId, Parameters<typeof getViewerV2Text>[1]> = {
  "default-engine": "layout.highlightSettings.presets.default-engine.label",
  "baseline-none": "layout.highlightSettings.presets.baseline-none.label",
  "lit-default": "layout.highlightSettings.presets.lit-default.label",
  "complexlit-default": "layout.highlightSettings.presets.complexlit-default.label",
  "terrain-lit-default": "layout.highlightSettings.presets.terrain-lit-default.label",
  "lit-lightmapped": "layout.highlightSettings.presets.lit-lightmapped.label",
  "lit-forwardplus": "layout.highlightSettings.presets.lit-forwardplus.label",
  "lit-deferred-decals": "layout.highlightSettings.presets.lit-deferred-decals.label",
  "lit-reflection-probes": "layout.highlightSettings.presets.lit-reflection-probes.label",
  "lit-dots-instanced": "layout.highlightSettings.presets.lit-dots-instanced.label",
  "lit-motion-vectors": "layout.highlightSettings.presets.lit-motion-vectors.label",
  "lit-probe-volumes-l1": "layout.highlightSettings.presets.lit-probe-volumes-l1.label",
  "lit-probe-volumes-l2": "layout.highlightSettings.presets.lit-probe-volumes-l2.label",
  custom: "layout.highlightSettings.presets.custom.label",
};

const HIGHLIGHT_SECTION_TITLE_KEY_BY_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.title",
  "urp-lighting": "layout.highlightSettings.sections.urpLighting.title",
  "gi-probe": "layout.highlightSettings.sections.giProbe.title",
  "material-surface": "layout.highlightSettings.sections.materialSurface.title",
  "engine-platform": "layout.highlightSettings.sections.enginePlatform.title",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.title",
};

const HIGHLIGHT_SECTION_DESCRIPTION_KEY_BY_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.description",
  "urp-lighting": "layout.highlightSettings.sections.urpLighting.description",
  "gi-probe": "layout.highlightSettings.sections.giProbe.description",
  "material-surface": "layout.highlightSettings.sections.materialSurface.description",
  "engine-platform": "layout.highlightSettings.sections.enginePlatform.description",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.description",
};

const HIGHLIGHT_SECTION_EMPTY_KEY_BY_ID: Record<
  "current-context" | "saved-custom",
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.empty",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.empty",
};

const HIGHLIGHT_MACRO_ROW_DESCRIPTION_KEY_BY_SECTION_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.macroDescription.currentContext",
  "urp-lighting": "layout.highlightSettings.macroDescription.urpLighting",
  "gi-probe": "layout.highlightSettings.macroDescription.giProbe",
  "material-surface": "layout.highlightSettings.macroDescription.materialSurface",
  "engine-platform": "layout.highlightSettings.macroDescription.enginePlatform",
  "saved-custom": "layout.highlightSettings.macroDescription.savedCustom",
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function normalizeHighlightMacroSet(values: Iterable<unknown> | null | undefined): Set<string> {
  return new Set<string>(normalizeMacroTokenList(values));
}

export function getEnabledHighlightMacroList(state: RuntimeState): string[] {
  return normalizeMacroTokenList(state.highlightEnabledMacros);
}

export function isEffectiveInactiveSemanticDimmingEnabled(state: RuntimeState): boolean {
  return state.preciseBranchTrackingEnabled && state.inactiveSemanticDimmingEnabled;
}

export function isEffectiveInactiveBranchRangeDimmingEnabled(state: RuntimeState): boolean {
  return state.preciseBranchTrackingEnabled && state.inactiveBranchRangeDimmingEnabled;
}

export function syncHighlightMacroPresetId(state: RuntimeState): HighlightMacroPresetId {
  const presetId = detectHighlightMacroPresetId(state.highlightEnabledMacros);
  state.highlightMacroPresetId = presetId;
  return presetId;
}

export function rememberSavedCustomHighlightMacros(
  state: RuntimeState,
  values: Iterable<unknown> | null | undefined,
): void {
  for (const value of normalizeMacroTokenList(values)) {
    if (isBuiltInHighlightMacro(value)) continue;
    state.highlightSavedCustomMacros.add(value);
  }
}

export function serializeHighlightMacroSettings(state: RuntimeState): PersistedHighlightMacroSettings {
  return {
    schemaVersion: HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION,
    selectedPresetId: syncHighlightMacroPresetId(state),
    enabledMacros: getEnabledHighlightMacroList(state),
    savedCustomMacros: normalizeMacroTokenList(state.highlightSavedCustomMacros),
  };
}

export function persistHighlightMacroSettings(state: RuntimeState): void {
  try {
    window.localStorage.setItem(
      HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY,
      JSON.stringify(serializeHighlightMacroSettings(state)),
    );
  } catch {
    // Ignore storage failures; runtime state still applies for the current session.
  }
}

function createHighlightSettingsSwitch(
  state: RuntimeState,
  text: HighlightTextFn,
  enabled: boolean,
  disabled: boolean,
  ariaLabel: string,
  onClick: () => void | Promise<void>,
): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "shader-viewer-v2-switch";
  button.disabled = disabled;
  button.setAttribute("aria-label", ariaLabel);
  button.setAttribute("aria-pressed", enabled ? "true" : "false");
  button.classList.toggle("is-enabled", enabled);

  const track = document.createElement("span");
  track.className = "shader-viewer-v2-switch-track";
  const thumb = document.createElement("span");
  thumb.className = "shader-viewer-v2-switch-thumb";
  track.appendChild(thumb);

  const label = document.createElement("span");
  label.className = "shader-viewer-v2-switch-label";
  label.textContent = text(state, enabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off");

  button.appendChild(track);
  button.appendChild(label);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    void onClick();
  });
  return button;
}

function getHighlightPresetLabel(
  state: RuntimeState,
  text: HighlightTextFn,
  presetId: HighlightMacroPresetId,
): string {
  return text(state, HIGHLIGHT_PRESET_LABEL_KEY_BY_ID[presetId]);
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

function isDefaultBridgeSettings(resolved: AnalysisBridgeResolvedState | null): boolean {
  return !!resolved
    && String(resolved.settings.hostShaderFileId || "") === DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID
    && !resolved.settings.hostProgramBlockId
    && !resolved.settings.includeAllHostPrograms
    && resolved.settings.manualExtraFileIds.length === 0;
}

function replaceSelectOptions(
  selectEl: HTMLSelectElement,
  options: Array<{ value: string; label: string }>,
  nextValue: string,
): void {
  const renderKey = options.map((option) => `${option.value}:${option.label}`).join("|");
  if ((selectEl.dataset.renderKey || "") !== renderKey) {
    selectEl.replaceChildren();
    for (const option of options) {
      const optionEl = document.createElement("option");
      optionEl.value = option.value;
      optionEl.textContent = option.label;
      selectEl.appendChild(optionEl);
    }
    selectEl.dataset.renderKey = renderKey;
  }
  selectEl.value = options.some((option) => option.value === nextValue) ? nextValue : (options[0]?.value || "");
}

function buildBridgeSummaryText(
  state: RuntimeState,
  text: HighlightTextFn,
  resolved: AnalysisBridgeResolvedState | null,
): string {
  if (!state.documentState.currentFileId) {
    return text(state, "layout.highlightSettings.analyzer.summary.noFile");
  }
  if (!resolved) {
    return text(state, "layout.highlightSettings.analyzer.summary.loading");
  }
  if (!resolved.applicable) {
    if (resolved.readOnlyReason === "shaderlab") {
      return text(state, "layout.highlightSettings.analyzer.summary.shaderlab");
    }
    if (resolved.readOnlyReason === "unsupported") {
      return text(state, "layout.highlightSettings.analyzer.summary.unsupported");
    }
    return text(state, "layout.highlightSettings.analyzer.summary.unavailable");
  }
  if (resolved.hostProgramResolution === "ambiguous") {
    return text(state, "layout.highlightSettings.analyzer.summary.ambiguous", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId || "",
      count: resolved.hostProgramOptions.length,
    });
  }
  if (resolved.hostShaderFileId && resolved.hostProgramResolution === "all") {
    return text(state, "layout.highlightSettings.analyzer.summary.boundAll", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId,
      count: resolved.hostProgramBlockIds.length,
      extraCount: resolved.settings.manualExtraFileIds.length,
    });
  }
  if (resolved.hostShaderFileId && resolved.hostProgramResolution === "auto" && resolved.hostProgramBlockIds.length > 1) {
    return text(state, "layout.highlightSettings.analyzer.summary.boundAutoShared", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId,
      count: resolved.hostProgramBlockIds.length,
      extraCount: resolved.settings.manualExtraFileIds.length,
    });
  }
  if (resolved.hostShaderFileId && resolved.hostProgramBlockId) {
    const selectedProgramLabel = resolved.hostProgramOptions.find(
      (option) => option.blockId === resolved.hostProgramBlockId,
    )?.label || resolved.hostProgramBlockId;
    return text(state, "layout.highlightSettings.analyzer.summary.bound", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId,
      program: selectedProgramLabel,
      extraCount: resolved.settings.manualExtraFileIds.length,
    });
  }
  if (resolved.hostShaderFileId) {
    return text(state, "layout.highlightSettings.analyzer.summary.hostOnly", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId,
    });
  }
  if (resolved.settings.manualExtraFileIds.length > 0) {
    return text(state, "layout.highlightSettings.analyzer.summary.manualOnly", {
      count: resolved.settings.manualExtraFileIds.length,
    });
  }
  return text(state, "layout.highlightSettings.analyzer.summary.inactive");
}

function renderAnalysisBridgeControls(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
): void {
  const resolved = callbacks.getResolvedBridgeState();
  const summaryEl = state.layout.highlightSettingsBridgeSummaryEl;
  const hostSelectEl = state.layout.highlightSettingsBridgeHostSelectEl;
  const programSelectEl = state.layout.highlightSettingsBridgeProgramSelectEl;
  const manualSelectEl = state.layout.highlightSettingsBridgeManualSelectEl;
  const manualAddEl = state.layout.highlightSettingsBridgeManualAddEl;
  const manualListEl = state.layout.highlightSettingsBridgeManualListEl;
  const resetEl = state.layout.highlightSettingsBridgeResetEl;
  const disabled = state.highlightAnalysisBusy || !resolved || !resolved.applicable;

  summaryEl.textContent = buildBridgeSummaryText(state, text, resolved);

  replaceSelectOptions(
    hostSelectEl,
    [
      { value: "", label: text(state, "layout.highlightSettings.analyzer.host.none") },
      ...((resolved?.hostCandidates || []).map((option) => ({ value: option.fileId, label: option.displayPath }))),
    ],
    resolved?.hostShaderFileId || "",
  );
  hostSelectEl.disabled = disabled;

  const enableProgramSelect = !disabled && !!resolved?.hostShaderFileId && resolved.hostProgramOptions.length > 1;
  const programOptions = !resolved?.hostShaderFileId
    ? [{ value: "", label: text(state, "layout.highlightSettings.analyzer.program.selectHostFirst") }]
    : resolved.hostProgramResolution === "all"
      ? [{
          value: ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE,
          label: text(state, "layout.highlightSettings.analyzer.program.allValue", {
            count: resolved.hostProgramBlockIds.length,
          }),
        }]
    : resolved.hostProgramResolution === "auto" && resolved.hostProgramBlockIds.length > 1
      ? [
          {
            value: "",
            label: text(state, "layout.highlightSettings.analyzer.program.autoValueShared", {
              count: resolved.hostProgramBlockIds.length,
            }),
          },
          { value: ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE, label: text(state, "layout.highlightSettings.analyzer.program.all") },
          ...resolved.hostProgramOptions.map((option) => ({ value: option.blockId, label: option.label })),
        ]
    : resolved.hostProgramResolution === "auto" && resolved.hostProgramBlockId
      ? [{
          value: "",
          label: text(state, "layout.highlightSettings.analyzer.program.autoValue", {
            program: resolved.hostProgramOptions.find((option) => option.blockId === resolved.hostProgramBlockId)?.label || resolved.hostProgramBlockId,
          }),
        }]
      : resolved.hostProgramResolution === "none"
        ? [{ value: "", label: text(state, "layout.highlightSettings.analyzer.program.none") }]
        : [
            { value: "", label: text(state, "layout.highlightSettings.analyzer.program.auto") },
            { value: ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE, label: text(state, "layout.highlightSettings.analyzer.program.all") },
            ...resolved.hostProgramOptions.map((option) => ({ value: option.blockId, label: option.label })),
          ];
  replaceSelectOptions(
    programSelectEl,
    programOptions,
    resolved?.hostProgramResolution === "all"
      ? ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE
      : resolved?.hostProgramResolution === "manual"
        ? (resolved.hostProgramBlockId || "")
        : "",
  );
  programSelectEl.disabled = !enableProgramSelect;

  const currentManualSelection = manualSelectEl.value;
  const availableManualCandidates = (resolved?.manualCandidates || [])
    .filter((option) => !(resolved?.settings.manualExtraFileIds || []).includes(option.fileId));
  replaceSelectOptions(
    manualSelectEl,
    [
      { value: "", label: text(state, "layout.highlightSettings.analyzer.manual.placeholder") },
      ...availableManualCandidates.map((option) => ({ value: option.fileId, label: option.displayPath })),
    ],
    currentManualSelection,
  );
  manualSelectEl.disabled = disabled || availableManualCandidates.length === 0;
  manualAddEl.disabled = manualSelectEl.disabled || !manualSelectEl.value;
  resetEl.disabled = disabled || isDefaultBridgeSettings(resolved);

  manualListEl.replaceChildren();
  const manualItems = resolved?.settings.manualExtraFileIds || [];
  if (manualItems.length === 0) {
    const emptyEl = document.createElement("p");
    emptyEl.className = "shader-viewer-v2-highlight-settings-empty";
    emptyEl.textContent = text(state, "layout.highlightSettings.analyzer.manual.empty");
    manualListEl.appendChild(emptyEl);
    return;
  }
  for (const fileId of manualItems) {
    const option = resolved?.manualCandidates.find((candidate) => candidate.fileId === fileId);
    const rowEl = document.createElement("div");
    rowEl.className = "shader-viewer-v2-highlight-settings-macro-row";
    const copyEl = document.createElement("div");
    copyEl.className = "shader-viewer-v2-highlight-settings-copy";
    const titleEl = document.createElement("p");
    titleEl.className = "shader-viewer-v2-highlight-settings-row-title";
    titleEl.textContent = option?.displayPath || fileId;
    const descEl = document.createElement("p");
    descEl.className = "shader-viewer-v2-highlight-settings-row-description";
    descEl.textContent = text(state, "layout.highlightSettings.analyzer.manual.itemDescription");
    copyEl.appendChild(titleEl);
    copyEl.appendChild(descEl);
    const removeEl = document.createElement("button");
    removeEl.type = "button";
    removeEl.className = "shader-viewer-v2-btn shader-viewer-v2-btn--subtle";
    removeEl.textContent = text(state, "layout.highlightSettings.analyzer.manual.remove");
    removeEl.disabled = disabled;
    removeEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onRemoveBridgeManualFile(fileId);
    });
    rowEl.appendChild(copyEl);
    rowEl.appendChild(removeEl);
    manualListEl.appendChild(rowEl);
  }
}

function renderHighlightMacroControls(
  state: RuntimeState,
  text: HighlightTextFn,
  callbacks: HighlightPreprocessUiCallbacks,
): void {
  syncHighlightMacroPresetId(state);

  const presetSelectEl = state.layout.highlightSettingsPresetSelectEl;
  const nextPresetOptions = [
    { presetId: "baseline-none" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, "baseline-none") },
    { presetId: "custom" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, "custom") },
    { presetId: "lit-default" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, "lit-default") },
    ...HIGHLIGHT_MACRO_PRESETS
      .filter((preset) => preset.presetId !== "default-engine" && preset.presetId !== "baseline-none" && preset.presetId !== "lit-default")
      .map((preset) => ({ presetId: preset.presetId as HighlightMacroPresetId, label: getHighlightPresetLabel(state, text, preset.presetId) })),
  ];
  const currentOptionsKey = nextPresetOptions.map((option) => `${option.presetId}:${option.label}`).join("|");
  if ((presetSelectEl.dataset.renderKey || "") !== currentOptionsKey) {
    presetSelectEl.replaceChildren();
    for (const option of nextPresetOptions) {
      const optionEl = document.createElement("option");
      optionEl.value = option.presetId;
      optionEl.textContent = option.label;
      presetSelectEl.appendChild(optionEl);
    }
    presetSelectEl.dataset.renderKey = currentOptionsKey;
  }
  presetSelectEl.value = nextPresetOptions.some((option) => option.presetId === state.highlightMacroPresetId)
    ? state.highlightMacroPresetId
    : "custom";
  presetSelectEl.disabled = state.highlightAnalysisBusy;

  const sectionsEl = state.layout.highlightSettingsMacroSectionsEl;
  const savedCustomDraft = sectionsEl.dataset.savedCustomDraft || "";
  sectionsEl.replaceChildren();
  const contextMacroSet = new Set(state.highlightContextMacros);
  const savedCustomMacros = normalizeMacroTokenList(
    [...state.highlightSavedCustomMacros].filter((name) => !contextMacroSet.has(name)),
  );

  for (const sectionId of HIGHLIGHT_MACRO_SECTION_ORDER) {
    let macroNames: string[] = [];
    if (sectionId === "current-context") {
      macroNames = normalizeMacroTokenList(state.highlightContextMacros.filter((name) => !isBuiltInHighlightMacro(name)));
    } else if (sectionId === "saved-custom") {
      macroNames = savedCustomMacros;
    } else {
      macroNames = [...(HIGHLIGHT_BUILTIN_MACRO_GROUPS.find((group) => group.groupId === sectionId)?.macroNames || [])];
    }

    const sectionEl = document.createElement("section");
    sectionEl.className = "shader-viewer-v2-highlight-settings-macro-group";

    const headEl = document.createElement("div");
    headEl.className = "shader-viewer-v2-highlight-settings-macro-group-head";
    const titleEl = document.createElement("p");
    titleEl.className = "shader-viewer-v2-highlight-settings-macro-group-title";
    titleEl.textContent = text(state, HIGHLIGHT_SECTION_TITLE_KEY_BY_ID[sectionId]);
    const descriptionEl = document.createElement("p");
    descriptionEl.className = "shader-viewer-v2-highlight-settings-macro-group-description";
    descriptionEl.textContent = text(state, HIGHLIGHT_SECTION_DESCRIPTION_KEY_BY_ID[sectionId]);
    headEl.appendChild(titleEl);
    headEl.appendChild(descriptionEl);
    sectionEl.appendChild(headEl);

    if (sectionId === "saved-custom") {
      const controlsEl = document.createElement("div");
      controlsEl.className = "shader-viewer-v2-highlight-settings-controls";
      const inputRowEl = document.createElement("div");
      inputRowEl.className = "shader-viewer-v2-highlight-settings-action-row shader-viewer-v2-highlight-settings-action-row--macro-input";

      const inputEl = document.createElement("input");
      inputEl.type = "text";
      inputEl.className = "shader-viewer-v2-search-input shader-viewer-v2-highlight-settings-text-input";
      inputEl.placeholder = text(state, "layout.highlightSettings.sections.savedCustom.addPlaceholder");
      inputEl.setAttribute("aria-label", text(state, "layout.highlightSettings.sections.savedCustom.addInputAria"));
      inputEl.autocomplete = "off";
      inputEl.spellcheck = false;
      inputEl.value = savedCustomDraft;
      inputEl.disabled = state.highlightAnalysisBusy;
      inputEl.addEventListener("input", () => {
        sectionsEl.dataset.savedCustomDraft = inputEl.value;
      });
      const submitDraft = () => {
        const nextDraft = inputEl.value.trim();
        if (!nextDraft || state.highlightAnalysisBusy) return;
        sectionsEl.dataset.savedCustomDraft = "";
        inputEl.value = "";
        void callbacks.onAddCustomHighlightMacro(nextDraft);
      };
      inputEl.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        event.stopPropagation();
        submitDraft();
      });

      const addEl = document.createElement("button");
      addEl.type = "button";
      addEl.className = "shader-viewer-v2-btn shader-viewer-v2-btn--subtle";
      addEl.textContent = text(state, "layout.highlightSettings.sections.savedCustom.addButton");
      addEl.disabled = state.highlightAnalysisBusy;
      addEl.addEventListener("click", (event) => {
        event.stopPropagation();
        submitDraft();
      });

      inputRowEl.appendChild(inputEl);
      inputRowEl.appendChild(addEl);
      controlsEl.appendChild(inputRowEl);
      sectionEl.appendChild(controlsEl);
    }

    if (sectionId === "current-context" && state.highlightContextSourceFileIds.length > 0) {
      const sourceSummaryEl = document.createElement("p");
      sourceSummaryEl.className = "shader-viewer-v2-highlight-settings-macro-group-meta";
      sourceSummaryEl.textContent = text(state, "layout.highlightSettings.sections.currentContext.sources", {
        count: state.highlightContextSourceFileIds.length,
        files: state.highlightContextSourceFileIds.join(", "),
      });
      sectionEl.appendChild(sourceSummaryEl);
    }

    if (macroNames.length === 0) {
      if (sectionId === "current-context" || sectionId === "saved-custom") {
        const emptyEl = document.createElement("p");
        emptyEl.className = "shader-viewer-v2-highlight-settings-empty";
        emptyEl.textContent = text(state, HIGHLIGHT_SECTION_EMPTY_KEY_BY_ID[sectionId]);
        sectionEl.appendChild(emptyEl);
      }
      sectionsEl.appendChild(sectionEl);
      continue;
    }

    const listEl = document.createElement("div");
    listEl.className = "shader-viewer-v2-highlight-settings-macro-list";
    const rowDescription = text(state, HIGHLIGHT_MACRO_ROW_DESCRIPTION_KEY_BY_SECTION_ID[sectionId]);
    for (const macroName of macroNames) {
      const rowEl = document.createElement("div");
      rowEl.className = "shader-viewer-v2-highlight-settings-macro-row";

      const copyEl = document.createElement("div");
      copyEl.className = "shader-viewer-v2-highlight-settings-copy";
      const rowTitleEl = document.createElement("p");
      rowTitleEl.className = "shader-viewer-v2-highlight-settings-row-title";
      rowTitleEl.textContent = macroName;
      const rowDescriptionEl = document.createElement("p");
      rowDescriptionEl.className = "shader-viewer-v2-highlight-settings-row-description";
      rowDescriptionEl.textContent = rowDescription;
      copyEl.appendChild(rowTitleEl);
      copyEl.appendChild(rowDescriptionEl);

      const enabled = state.highlightEnabledMacros.has(macroName);
      const toggleEl = createHighlightSettingsSwitch(
        state,
        text,
        enabled,
        state.highlightAnalysisBusy,
        text(state, "layout.highlightSettings.macros.toggle.aria", { macro: macroName }),
        () => callbacks.onToggleHighlightMacro(macroName),
      );

      rowEl.appendChild(copyEl);
      if (sectionId === "saved-custom") {
        const actionsEl = document.createElement("div");
        actionsEl.className = "shader-viewer-v2-highlight-settings-macro-row-actions";
        const removeEl = document.createElement("button");
        removeEl.type = "button";
        removeEl.className = "shader-viewer-v2-btn shader-viewer-v2-btn--subtle";
        removeEl.textContent = text(state, "layout.highlightSettings.sections.savedCustom.remove");
        removeEl.disabled = state.highlightAnalysisBusy;
        removeEl.addEventListener("click", (event) => {
          event.stopPropagation();
          void callbacks.onRemoveCustomHighlightMacro(macroName);
        });
        actionsEl.appendChild(toggleEl);
        actionsEl.appendChild(removeEl);
        rowEl.appendChild(actionsEl);
      } else {
        rowEl.appendChild(toggleEl);
      }
      listEl.appendChild(rowEl);
    }
    sectionEl.appendChild(listEl);
    sectionsEl.appendChild(sectionEl);
  }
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
    const resetSettingsButton = state.layout.highlightSettingsResetSettingsEl;
    const resetWorkspaceButton = state.layout.highlightSettingsResetWorkspaceEl;
    const popover = state.layout.highlightSettingsPopoverEl;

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
    resetSettingsButton.disabled = state.highlightAnalysisBusy;
    resetWorkspaceButton.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsPresetSelectEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsExportEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsImportEl.disabled = state.highlightAnalysisBusy;
    state.layout.highlightSettingsImportInputEl.disabled = state.highlightAnalysisBusy;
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

    state.layout.highlightSettingsClearSymbolCacheEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onClearProjectSymbolCaches();
    });

    state.layout.highlightSettingsClearCacheEl.addEventListener("click", (event) => {
      event.stopPropagation();
      void callbacks.onClearHighlightAnalysisCaches();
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
      const nextPresetId = state.layout.highlightSettingsPresetSelectEl.value as HighlightMacroPresetId;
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

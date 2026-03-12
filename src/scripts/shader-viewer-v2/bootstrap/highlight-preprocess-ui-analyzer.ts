import { DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID } from "./constants";
import type { AnalysisBridgeResolvedState, RuntimeState } from "./runtime-state";
import type {
  HighlightPreprocessUiCallbacks,
  HighlightTextFn,
} from "./highlight-preprocess-ui";

export const ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE = "__all__";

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

export function renderAnalysisBridgeControls(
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

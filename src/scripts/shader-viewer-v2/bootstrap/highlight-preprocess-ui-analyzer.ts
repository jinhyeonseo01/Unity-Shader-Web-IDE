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
    && !resolved.settings.includeAllHostPrograms;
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

function buildProgramSelectLabel(
  state: RuntimeState,
  text: HighlightTextFn,
  resolved: AnalysisBridgeResolvedState,
): string {
  if (resolved.hostProgramResolution === "none") {
    return text(state, "layout.highlightSettings.analyzer.program.none");
  }
  if (resolved.hostProgramResolution === "auto") {
    if (resolved.hostProgramBlockIds.length > 1) {
      return text(state, "layout.highlightSettings.analyzer.program.autoValueShared", {
        count: resolved.hostProgramBlockIds.length,
      });
    }
    return text(state, "layout.highlightSettings.analyzer.program.autoValue", {
      program: resolved.hostProgramOptions.find(
        (option) => option.blockId === resolved.hostProgramBlockId,
      )?.label || resolved.hostProgramOptions[0]?.label || resolved.hostProgramBlockId || "",
    });
  }
  return text(state, "layout.highlightSettings.analyzer.program.auto");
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
    });
  }
  if (resolved.hostShaderFileId && resolved.hostProgramResolution === "auto" && resolved.hostProgramBlockIds.length > 1) {
    return text(state, "layout.highlightSettings.analyzer.summary.boundAutoShared", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId,
      count: resolved.hostProgramBlockIds.length,
    });
  }
  if (resolved.hostShaderFileId && resolved.hostProgramBlockId) {
    const selectedProgramLabel = resolved.hostProgramOptions.find(
      (option) => option.blockId === resolved.hostProgramBlockId,
    )?.label || resolved.hostProgramBlockId;
    return text(state, "layout.highlightSettings.analyzer.summary.bound", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId,
      program: selectedProgramLabel,
    });
  }
  if (resolved.hostShaderFileId) {
    return text(state, "layout.highlightSettings.analyzer.summary.hostOnly", {
      host: resolved.hostShaderDisplayPath || resolved.hostShaderFileId,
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

  const hasProgramChoices = !disabled && !!resolved?.hostShaderFileId && resolved.hostProgramOptions.length > 0;
  const programOptions = !resolved?.hostShaderFileId
    ? [{ value: "", label: text(state, "layout.highlightSettings.analyzer.program.selectHostFirst") }]
    : !hasProgramChoices
      ? [{ value: "", label: text(state, "layout.highlightSettings.analyzer.program.none") }]
      : [
          { value: "", label: buildProgramSelectLabel(state, text, resolved) },
          // No "all programs" entry (plan §9 R5, 2026-11-27): the new core
          // analyzes one profile, so it gave the same result as auto.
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
  programSelectEl.disabled = !hasProgramChoices;

  resetEl.disabled = disabled || isDefaultBridgeSettings(resolved);
}

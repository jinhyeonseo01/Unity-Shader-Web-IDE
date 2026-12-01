import { DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID } from "./constants";
import type { AnalysisBridgeSettings, RuntimeState } from "./runtime-state";

export function normalizeAnalysisBridgeSettings(
  settings: Partial<AnalysisBridgeSettings> | null | undefined,
): AnalysisBridgeSettings {
  return {
    hostShaderFileId: String(settings?.hostShaderFileId || "").trim() || null,
    hostProgramBlockId: String(settings?.hostProgramBlockId || "").trim() || null,
    includeAllHostPrograms: false, // option removed (plan §9 R5); old stored values read as auto
    // Old stored `manualExtraFileIds` lists (removed in R6) are dropped here.
  };
}

export function createDefaultAnalysisBridgeSettings(): AnalysisBridgeSettings {
  return {
    hostShaderFileId: DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID,
    hostProgramBlockId: null,
    includeAllHostPrograms: false,
  };
}

export function isAnalysisBridgeSettingsEmpty(
  settings: Partial<AnalysisBridgeSettings> | AnalysisBridgeSettings | null | undefined,
): boolean {
  const normalized = normalizeAnalysisBridgeSettings(settings);
  const defaults = createDefaultAnalysisBridgeSettings();
  return normalized.hostShaderFileId === defaults.hostShaderFileId
    && normalized.hostProgramBlockId === defaults.hostProgramBlockId
    && normalized.includeAllHostPrograms === defaults.includeAllHostPrograms;
}

export function resolveAnalysisBridgeSettings(
  state: Pick<RuntimeState, "analysisBridgeSettingsByFileId">,
  fileId: string,
): AnalysisBridgeSettings {
  return normalizeAnalysisBridgeSettings(
    state.analysisBridgeSettingsByFileId.get(fileId) || createDefaultAnalysisBridgeSettings(),
  );
}

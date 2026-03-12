import {
  DEFAULT_EDITOR_FONT_SIZE_PX,
  DEFAULT_EDITOR_ZOOM_PERCENT,
  DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID,
  DEFAULT_BACKGROUND_PRECISE_PREPARATION,
  DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING,
  DEFAULT_INACTIVE_SEMANTIC_DIMMING,
  ANALYSIS_BRIDGE_SETTINGS_STORAGE_KEY_PREFIX,
  DEFAULT_PRECISE_BRANCH_TRACKING,
  EDITOR_ZOOM_STORAGE_KEY,
  BACKGROUND_PRECISE_PREPARATION_STORAGE_KEY,
  INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY,
  INACTIVE_SEMANTIC_DIM_STORAGE_KEY,
  MAX_EDITOR_ZOOM_PERCENT,
  MIN_EDITOR_FONT_SIZE_PX,
  MIN_EDITOR_ZOOM_PERCENT,
  PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY,
} from "./constants";
import {
  DEFAULT_HIGHLIGHT_MACRO_PRESET_ID,
  detectHighlightMacroPresetId,
  HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION,
  HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY,
  isBuiltInHighlightMacro,
  normalizeMacroTokenList,
  resolveHighlightPresetMacros,
  type PersistedHighlightMacroSettings,
} from "../highlight-macro-controls";
import { parseCollapsedDataset } from "../state/ui-state";
import type { AnalysisBridgeSettings, StoredHighlightMacroSettings } from "./runtime-state";

export type BootstrapSettings = {
  preciseBranchTrackingEnabled: boolean;
  backgroundPrecisePreparationEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  storedHighlightMacroSettings: StoredHighlightMacroSettings;
  storedAnalysisBridgeSettings: Map<string, AnalysisBridgeSettings>;
  initialZoomPercent: number;
};

type PersistedAnalysisBridgeSettings = {
  schemaVersion: 1 | 2;
  files: Record<string, {
    hostShaderFileId?: string | null;
    hostProgramBlockId?: string | null;
    includeAllHostPrograms?: boolean;
    manualExtraFileIds?: string[];
  }>;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalizeHighlightMacroSet(values: Iterable<unknown> | null | undefined): Set<string> {
  return new Set<string>(normalizeMacroTokenList(values));
}

export function normalizeEditorZoomPercent(raw: unknown): number {
  if (raw === null || raw === undefined) return DEFAULT_EDITOR_ZOOM_PERCENT;
  if (typeof raw === "string" && raw.trim().length === 0) return DEFAULT_EDITOR_ZOOM_PERCENT;
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_EDITOR_ZOOM_PERCENT;
  return clamp(Math.round(parsed), MIN_EDITOR_ZOOM_PERCENT, MAX_EDITOR_ZOOM_PERCENT);
}

export function editorFontSizeFromZoomPercent(percent: number): number {
  return Math.max(
    MIN_EDITOR_FONT_SIZE_PX,
    Math.round((DEFAULT_EDITOR_FONT_SIZE_PX * percent) / DEFAULT_EDITOR_ZOOM_PERCENT),
  );
}

function createDefaultHighlightMacroSettings(): StoredHighlightMacroSettings {
  const defaultMacros = resolveHighlightPresetMacros(DEFAULT_HIGHLIGHT_MACRO_PRESET_ID);
  return {
    presetId: DEFAULT_HIGHLIGHT_MACRO_PRESET_ID,
    enabledMacros: new Set<string>(defaultMacros),
    savedCustomMacros: new Set<string>(),
  };
}

function buildAnalysisBridgeStorageKey(versionDir: string): string {
  return `${ANALYSIS_BRIDGE_SETTINGS_STORAGE_KEY_PREFIX}${String(versionDir || "")}`;
}

function normalizeAnalysisBridgeSettings(
  input: Partial<AnalysisBridgeSettings> | null | undefined,
): AnalysisBridgeSettings {
  return {
    hostShaderFileId: String(input?.hostShaderFileId || "").trim() || null,
    hostProgramBlockId: String(input?.hostProgramBlockId || "").trim() || null,
    includeAllHostPrograms: !!input?.includeAllHostPrograms,
    manualExtraFileIds: [...new Set(
      (Array.isArray(input?.manualExtraFileIds) ? input?.manualExtraFileIds : [])
        .map((fileId) => String(fileId || "").trim())
        .filter(Boolean),
    )],
  };
}

function createDefaultAnalysisBridgeSettings(): AnalysisBridgeSettings {
  return {
    hostShaderFileId: DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID,
    hostProgramBlockId: null,
    includeAllHostPrograms: false,
    manualExtraFileIds: [],
  };
}

function isDefaultAnalysisBridgeSettings(
  input: AnalysisBridgeSettings | null | undefined,
): boolean {
  const normalized = normalizeAnalysisBridgeSettings(input);
  const defaults = createDefaultAnalysisBridgeSettings();
  return normalized.hostShaderFileId === defaults.hostShaderFileId
    && normalized.hostProgramBlockId === defaults.hostProgramBlockId
    && normalized.includeAllHostPrograms === defaults.includeAllHostPrograms
    && JSON.stringify(normalized.manualExtraFileIds) === JSON.stringify(defaults.manualExtraFileIds);
}

export function readStoredAnalysisBridgeSettings(versionDir: string): Map<string, AnalysisBridgeSettings> {
  try {
    const raw = window.localStorage.getItem(buildAnalysisBridgeStorageKey(versionDir));
    if (!raw) {
      return new Map();
    }
    const parsed = JSON.parse(raw) as PersistedAnalysisBridgeSettings | null;
    const files = parsed?.files && typeof parsed.files === "object" ? parsed.files : {};
    const out = new Map<string, AnalysisBridgeSettings>();
    for (const [fileId, value] of Object.entries(files)) {
      const normalizedFileId = String(fileId || "").trim();
      if (!normalizedFileId) continue;
      const normalized = normalizeAnalysisBridgeSettings(value);
      if (isDefaultAnalysisBridgeSettings(normalized)) {
        continue;
      }
      out.set(normalizedFileId, normalized);
    }
    return out;
  } catch {
    return new Map();
  }
}

export function persistAnalysisBridgeSettings(
  versionDir: string,
  settingsByFileId: Map<string, AnalysisBridgeSettings>,
): void {
  const files: PersistedAnalysisBridgeSettings["files"] = {};
  for (const [fileId, settings] of settingsByFileId) {
    const normalizedFileId = String(fileId || "").trim();
    if (!normalizedFileId) continue;
    const normalized = normalizeAnalysisBridgeSettings(settings);
    if (isDefaultAnalysisBridgeSettings(normalized)) {
      continue;
    }
    files[normalizedFileId] = normalized;
  }
  try {
    window.localStorage.setItem(
      buildAnalysisBridgeStorageKey(versionDir),
      JSON.stringify({
        schemaVersion: 2,
        files,
      } satisfies PersistedAnalysisBridgeSettings),
    );
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

export function readStoredHighlightMacroSettings(): StoredHighlightMacroSettings {
  try {
    const raw = window.localStorage.getItem(HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY);
    if (!raw) {
      return createDefaultHighlightMacroSettings();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedHighlightMacroSettings> | null;
    const enabledMacros = normalizeHighlightMacroSet(parsed?.enabledMacros || []);
    const savedCustomMacros = normalizeMacroTokenList([
      ...(parsed?.savedCustomMacros || []),
      ...enabledMacros,
    ]);
    const schemaVersion = Number(parsed?.schemaVersion || 0);
    const detectedPresetId = detectHighlightMacroPresetId(enabledMacros);
    const shouldMigrateLegacyEmptyState = schemaVersion > 0
      && schemaVersion < HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION
      && enabledMacros.size === 0
      && savedCustomMacros.length === 0;
    const shouldPromoteRemovedDefaultPreset = detectedPresetId === "default-engine"
      && savedCustomMacros.length === 0;
    if (shouldMigrateLegacyEmptyState || shouldPromoteRemovedDefaultPreset) {
      return createDefaultHighlightMacroSettings();
    }
    return {
      presetId: detectedPresetId,
      enabledMacros,
      savedCustomMacros: new Set(
        [...savedCustomMacros].filter((name) => !isBuiltInHighlightMacro(name)),
      ),
    };
  } catch {
    return createDefaultHighlightMacroSettings();
  }
}

export function resolvePreciseBranchTrackingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.preciseBranchTracking;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_PRECISE_BRANCH_TRACKING);
  }
  try {
    return parseCollapsedDataset(
      window.sessionStorage.getItem(PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY),
      DEFAULT_PRECISE_BRANCH_TRACKING,
    );
  } catch {
    return DEFAULT_PRECISE_BRANCH_TRACKING;
  }
}

export function persistPreciseBranchTrackingEnabled(enabled: boolean): void {
  try {
    window.sessionStorage.setItem(PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

export function resolveBackgroundPrecisePreparationEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.backgroundPrecisePreparation;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_BACKGROUND_PRECISE_PREPARATION);
  }
  try {
    return parseCollapsedDataset(
      window.localStorage.getItem(BACKGROUND_PRECISE_PREPARATION_STORAGE_KEY),
      DEFAULT_BACKGROUND_PRECISE_PREPARATION,
    );
  } catch {
    return DEFAULT_BACKGROUND_PRECISE_PREPARATION;
  }
}

export function persistBackgroundPrecisePreparationEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(BACKGROUND_PRECISE_PREPARATION_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

export function resolveInactiveSemanticDimmingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.semanticInactiveDimming;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_INACTIVE_SEMANTIC_DIMMING);
  }
  try {
    return parseCollapsedDataset(
      window.localStorage.getItem(INACTIVE_SEMANTIC_DIM_STORAGE_KEY),
      DEFAULT_INACTIVE_SEMANTIC_DIMMING,
    );
  } catch {
    return DEFAULT_INACTIVE_SEMANTIC_DIMMING;
  }
}

export function persistInactiveSemanticDimmingEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(INACTIVE_SEMANTIC_DIM_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

export function resolveInactiveBranchRangeDimmingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.inactiveBranchRangeDimming;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING);
  }
  try {
    return parseCollapsedDataset(
      window.localStorage.getItem(INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY),
      DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING,
    );
  } catch {
    return DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING;
  }
}

export function persistInactiveBranchRangeDimmingEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

export function loadStoredEditorZoomPercent(): number {
  try {
    return normalizeEditorZoomPercent(window.localStorage.getItem(EDITOR_ZOOM_STORAGE_KEY));
  } catch {
    return DEFAULT_EDITOR_ZOOM_PERCENT;
  }
}

export function storeEditorZoomPercent(percent: number): void {
  try {
    window.localStorage.setItem(EDITOR_ZOOM_STORAGE_KEY, String(normalizeEditorZoomPercent(percent)));
  } catch {
    // Ignore storage errors in private mode/restricted environments.
  }
}

export function resolveBootstrapSettings(root: HTMLElement): BootstrapSettings {
  const versionDir = String(root.dataset.svv2VersionDir || "").trim();
  return {
    preciseBranchTrackingEnabled: resolvePreciseBranchTrackingEnabled(root),
    backgroundPrecisePreparationEnabled: resolveBackgroundPrecisePreparationEnabled(root),
    inactiveSemanticDimmingEnabled: resolveInactiveSemanticDimmingEnabled(root),
    inactiveBranchRangeDimmingEnabled: resolveInactiveBranchRangeDimmingEnabled(root),
    storedHighlightMacroSettings: readStoredHighlightMacroSettings(),
    storedAnalysisBridgeSettings: readStoredAnalysisBridgeSettings(versionDir),
    initialZoomPercent: loadStoredEditorZoomPercent(),
  };
}

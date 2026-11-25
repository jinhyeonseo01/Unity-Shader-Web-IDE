import {
  BACKGROUND_PRECISE_PREPARATION_STORAGE_KEY,
  DEFAULT_BACKGROUND_PRECISE_PREPARATION,
  DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING,
  DEFAULT_INACTIVE_SEMANTIC_DIMMING,
  DEFAULT_PRECISE_BRANCH_TRACKING,
  INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY,
  INACTIVE_SEMANTIC_DIM_STORAGE_KEY,
  PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY,
} from "./constants";
import {
  DEFAULT_HIGHLIGHT_MACRO_PRESET_ID,
  detectHighlightMacroPresetId,
  HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION,
  HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY,
  getHighlightPresetDescriptor,
  isBuiltInHighlightMacro,
  LEGACY_NON_KEYWORD_MACROS,
  normalizeMacroTokenList,
  resolveHighlightPresetMacros,
  type HighlightMacroPresetId,
  type PersistedHighlightMacroSettings,
} from "../highlight-macro-controls";
import { parseCollapsedDataset } from "../state/ui-state";
import type { StoredHighlightMacroSettings } from "./runtime-state";
import { normalizeHighlightMacroSet } from "./highlight-macro-state";

function createDefaultHighlightMacroSettings(): StoredHighlightMacroSettings {
  const defaultMacros = resolveHighlightPresetMacros(DEFAULT_HIGHLIGHT_MACRO_PRESET_ID);
  return {
    presetId: DEFAULT_HIGHLIGHT_MACRO_PRESET_ID,
    enabledMacros: new Set<string>(defaultMacros),
    savedCustomMacros: new Set<string>(),
  };
}

export function readStoredHighlightMacroSettings(): StoredHighlightMacroSettings {
  try {
    const raw = window.localStorage.getItem(HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY);
    if (!raw) {
      return createDefaultHighlightMacroSettings();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedHighlightMacroSettings> | null;
    const schemaVersion = Number(parsed?.schemaVersion || 0);
    // Schema 2 presets carried platform defines and conflicting options of one
    // keyword group: a stored preset takes its current definition, and names
    // that are not keywords are dropped.
    if (schemaVersion > 0 && schemaVersion < 3) {
      const storedPresetId = String(parsed?.selectedPresetId || "") as HighlightMacroPresetId;
      // "default-engine" (platform defines only, removed) -> the default preset
      if (String(storedPresetId) === "default-engine") return createDefaultHighlightMacroSettings();
      const stored = getHighlightPresetDescriptor(storedPresetId);
      if (stored) {
        return {
          presetId: stored.presetId,
          enabledMacros: new Set(resolveHighlightPresetMacros(stored.presetId)),
          savedCustomMacros: new Set(normalizeMacroTokenList(parsed?.savedCustomMacros || [])
            .filter((name) => !isBuiltInHighlightMacro(name) && !LEGACY_NON_KEYWORD_MACROS.has(name))),
        };
      }
    }
    const isKeyword = (name: unknown) => !LEGACY_NON_KEYWORD_MACROS.has(String(name));
    const enabledMacros = normalizeHighlightMacroSet((parsed?.enabledMacros || []).filter(isKeyword));
    const savedCustomMacros = normalizeMacroTokenList([
      ...(parsed?.savedCustomMacros || []).filter(isKeyword),
      ...enabledMacros,
    ]);
    const detectedPresetId = detectHighlightMacroPresetId(enabledMacros);
    const shouldMigrateLegacyEmptyState = schemaVersion > 0
      && schemaVersion < HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION
      && enabledMacros.size === 0
      && savedCustomMacros.length === 0;
    if (shouldMigrateLegacyEmptyState) {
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
    window.sessionStorage.setItem(
      PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY,
      enabled ? "true" : "false",
    );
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
    window.localStorage.setItem(
      BACKGROUND_PRECISE_PREPARATION_STORAGE_KEY,
      enabled ? "true" : "false",
    );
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
    window.localStorage.setItem(
      INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY,
      enabled ? "true" : "false",
    );
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

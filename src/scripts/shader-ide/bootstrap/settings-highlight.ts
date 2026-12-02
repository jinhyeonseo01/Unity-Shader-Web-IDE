import {
  DEFAULT_INACTIVE_DIMMING,
  INACTIVE_DIM_STORAGE_KEY,
  LEGACY_INACTIVE_DIM_STORAGE_KEYS,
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

function readInactiveDimmingEnabled(): boolean {
  try {
    const stored = window.localStorage.getItem(INACTIVE_DIM_STORAGE_KEY);
    if (stored !== null) return parseCollapsedDataset(stored, DEFAULT_INACTIVE_DIMMING);
    // Carry the old line-fade choice over (it was the visible default-on one).
    const legacy = window.localStorage.getItem(LEGACY_INACTIVE_DIM_STORAGE_KEYS[0]);
    const enabled = parseCollapsedDataset(legacy, DEFAULT_INACTIVE_DIMMING);
    if (legacy !== null) window.localStorage.setItem(INACTIVE_DIM_STORAGE_KEY, enabled ? "true" : "false");
    for (const key of LEGACY_INACTIVE_DIM_STORAGE_KEYS) window.localStorage.removeItem(key);
    return enabled;
  } catch {
    return DEFAULT_INACTIVE_DIMMING;
  }
}

function persistInactiveDimmingEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(INACTIVE_DIM_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

// Both dimming paths share the one "Dim inactive code" setting.
export function resolveInactiveSemanticDimmingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.semanticInactiveDimming;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_INACTIVE_DIMMING);
  }
  return readInactiveDimmingEnabled();
}

export const persistInactiveSemanticDimmingEnabled = persistInactiveDimmingEnabled;

export function resolveInactiveBranchRangeDimmingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.inactiveBranchRangeDimming;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_INACTIVE_DIMMING);
  }
  return readInactiveDimmingEnabled();
}

export const persistInactiveBranchRangeDimmingEnabled = persistInactiveDimmingEnabled;

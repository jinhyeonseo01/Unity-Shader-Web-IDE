import type { AnalysisBridgeSettings, StoredHighlightMacroSettings } from "./runtime-state";
import {
  loadStoredEditorZoomPercent,
  normalizeEditorZoomPercent,
  editorFontSizeFromZoomPercent,
  storeEditorZoomPercent,
} from "./settings-editor";
import {
  persistAnalysisBridgeSettings,
  readStoredAnalysisBridgeSettings,
} from "./settings-analysis-bridge";
import {
  persistDisablePersistedPreprocessCacheEnabled,
  persistDisableSymbolCacheEnabled,
  resolveDisablePersistedPreprocessCacheEnabled,
  resolveDisableSymbolCacheEnabled,
  resolvePreprocessSnapshotVerifyDebugEnabled,
  resolveRuntimeTraceEnabled,
} from "./settings-debug";
import {
  persistBackgroundPrecisePreparationEnabled,
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  persistPreciseBranchTrackingEnabled,
  readStoredHighlightMacroSettings,
  resolveBackgroundPrecisePreparationEnabled,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
  resolvePreciseBranchTrackingEnabled,
} from "./settings-highlight";

export type BootstrapSettings = {
  runtimeTraceEnabled: boolean;
  disableSymbolCacheEnabled: boolean;
  disablePersistedPreprocessCacheEnabled: boolean;
  preciseBranchTrackingEnabled: boolean;
  backgroundPrecisePreparationEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  storedHighlightMacroSettings: StoredHighlightMacroSettings;
  storedAnalysisBridgeSettings: Map<string, AnalysisBridgeSettings>;
  initialZoomPercent: number;
};

export {
  editorFontSizeFromZoomPercent,
  loadStoredEditorZoomPercent,
  normalizeEditorZoomPercent,
  persistAnalysisBridgeSettings,
  persistDisablePersistedPreprocessCacheEnabled,
  persistDisableSymbolCacheEnabled,
  persistBackgroundPrecisePreparationEnabled,
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  persistPreciseBranchTrackingEnabled,
  readStoredAnalysisBridgeSettings,
  readStoredHighlightMacroSettings,
  resolveBackgroundPrecisePreparationEnabled,
  resolveDisablePersistedPreprocessCacheEnabled,
  resolveDisableSymbolCacheEnabled,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
  resolvePreprocessSnapshotVerifyDebugEnabled,
  resolvePreciseBranchTrackingEnabled,
  resolveRuntimeTraceEnabled,
  storeEditorZoomPercent,
};

export function resolveBootstrapSettings(root: HTMLElement): BootstrapSettings {
  const versionDir = String(root.dataset.svv2VersionDir || "").trim();
  return {
    runtimeTraceEnabled: resolveRuntimeTraceEnabled(),
    disableSymbolCacheEnabled: resolveDisableSymbolCacheEnabled(),
    disablePersistedPreprocessCacheEnabled: resolveDisablePersistedPreprocessCacheEnabled(),
    preciseBranchTrackingEnabled: resolvePreciseBranchTrackingEnabled(root),
    backgroundPrecisePreparationEnabled: resolveBackgroundPrecisePreparationEnabled(root),
    inactiveSemanticDimmingEnabled: resolveInactiveSemanticDimmingEnabled(root),
    inactiveBranchRangeDimmingEnabled: resolveInactiveBranchRangeDimmingEnabled(root),
    storedHighlightMacroSettings: readStoredHighlightMacroSettings(),
    storedAnalysisBridgeSettings: readStoredAnalysisBridgeSettings(versionDir),
    initialZoomPercent: loadStoredEditorZoomPercent(),
  };
}

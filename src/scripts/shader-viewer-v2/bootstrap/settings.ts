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
  persistBackgroundPrecisePreparationEnabled,
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  persistPreciseBranchTrackingEnabled,
  readStoredAnalysisBridgeSettings,
  readStoredHighlightMacroSettings,
  resolveBackgroundPrecisePreparationEnabled,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
  resolvePreciseBranchTrackingEnabled,
  storeEditorZoomPercent,
};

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

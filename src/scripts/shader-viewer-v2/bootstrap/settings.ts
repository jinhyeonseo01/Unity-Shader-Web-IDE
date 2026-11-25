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
  resolveRuntimeTraceEnabled,
} from "./settings-debug";
import {
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  persistPreciseBranchTrackingEnabled,
  readStoredHighlightMacroSettings,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
  resolvePreciseBranchTrackingEnabled,
} from "./settings-highlight";

export type BootstrapSettings = {
  runtimeTraceEnabled: boolean;
  preciseBranchTrackingEnabled: boolean;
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
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  persistPreciseBranchTrackingEnabled,
  readStoredAnalysisBridgeSettings,
  readStoredHighlightMacroSettings,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
  resolvePreciseBranchTrackingEnabled,
  resolveRuntimeTraceEnabled,
  storeEditorZoomPercent,
};

export function resolveBootstrapSettings(root: HTMLElement): BootstrapSettings {
  const versionDir = String(root.dataset.svv2VersionDir || "").trim();
  return {
    runtimeTraceEnabled: resolveRuntimeTraceEnabled(),
    preciseBranchTrackingEnabled: resolvePreciseBranchTrackingEnabled(root),
    inactiveSemanticDimmingEnabled: resolveInactiveSemanticDimmingEnabled(root),
    inactiveBranchRangeDimmingEnabled: resolveInactiveBranchRangeDimmingEnabled(root),
    storedHighlightMacroSettings: readStoredHighlightMacroSettings(),
    storedAnalysisBridgeSettings: readStoredAnalysisBridgeSettings(versionDir),
    initialZoomPercent: loadStoredEditorZoomPercent(),
  };
}

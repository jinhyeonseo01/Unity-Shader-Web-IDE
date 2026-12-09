import type { AnalysisBridgeSettings, StoredHighlightMacroSettings } from "./runtime-state";
import {
  clearStoredEditorZoomPercents,
  defaultEditorZoomPercent,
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
  readStoredHighlightMacroSettings,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
} from "./settings-highlight";

export type BootstrapSettings = {
  runtimeTraceEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  storedHighlightMacroSettings: StoredHighlightMacroSettings;
  storedAnalysisBridgeSettings: Map<string, AnalysisBridgeSettings>;
  initialZoomPercent: number;
};

export {
  clearStoredEditorZoomPercents,
  defaultEditorZoomPercent,
  editorFontSizeFromZoomPercent,
  loadStoredEditorZoomPercent,
  normalizeEditorZoomPercent,
  persistAnalysisBridgeSettings,
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  readStoredAnalysisBridgeSettings,
  readStoredHighlightMacroSettings,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
  resolveRuntimeTraceEnabled,
  storeEditorZoomPercent,
};

export function resolveBootstrapSettings(root: HTMLElement): BootstrapSettings {
  const versionDir = String(root.dataset.ideVersionDir || "").trim();
  return {
    runtimeTraceEnabled: resolveRuntimeTraceEnabled(),
      inactiveSemanticDimmingEnabled: resolveInactiveSemanticDimmingEnabled(root),
    inactiveBranchRangeDimmingEnabled: resolveInactiveBranchRangeDimmingEnabled(root),
    storedHighlightMacroSettings: readStoredHighlightMacroSettings(),
    storedAnalysisBridgeSettings: readStoredAnalysisBridgeSettings(versionDir),
    initialZoomPercent: loadStoredEditorZoomPercent(),
  };
}

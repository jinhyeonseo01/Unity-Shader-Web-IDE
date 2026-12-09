import type { AnalysisBridgeSettings, StoredHighlightMacroSettings } from "./runtime-state";
import {
  clearStoredEditorZoomPercents,
  defaultEditorZoomPercent,
  loadStoredEditorZoomPercent,
  minEditorZoomPercent,
  normalizeEditorZoomPercent,
  editorFontFromZoomPercent,
  storeEditorZoomPercent,
} from "./settings-editor";
import {
  persistAnalysisBridgeSettings,
  readStoredAnalysisBridgeSettings,
} from "./settings-analysis-bridge";
import { isRuntimeTraceEnabled } from "../runtime-trace";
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
  editorFontFromZoomPercent,
  loadStoredEditorZoomPercent,
  minEditorZoomPercent,
  normalizeEditorZoomPercent,
  persistAnalysisBridgeSettings,
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  readStoredAnalysisBridgeSettings,
  readStoredHighlightMacroSettings,
  resolveInactiveBranchRangeDimmingEnabled,
  resolveInactiveSemanticDimmingEnabled,
  storeEditorZoomPercent,
};

export function resolveBootstrapSettings(root: HTMLElement): BootstrapSettings {
  const versionDir = String(root.dataset.ideVersionDir || "").trim();
  return {
    runtimeTraceEnabled: isRuntimeTraceEnabled(),
    inactiveSemanticDimmingEnabled: resolveInactiveSemanticDimmingEnabled(root),
    inactiveBranchRangeDimmingEnabled: resolveInactiveBranchRangeDimmingEnabled(root),
    storedHighlightMacroSettings: readStoredHighlightMacroSettings(),
    storedAnalysisBridgeSettings: readStoredAnalysisBridgeSettings(versionDir),
    initialZoomPercent: loadStoredEditorZoomPercent(),
  };
}

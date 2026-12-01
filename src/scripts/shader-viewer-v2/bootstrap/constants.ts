import type { ViewerV2LoadingPopupOwner } from "../viewer/loading-status";
import { listVirtualWorkspaceSupportedExtensions } from "../state/virtual-workspace-state";

// Editor zoom (2026-12-01): phones start smaller so more of a line fits.
// The buttons, Ctrl+wheel and the shortcuts step along the presets.
export const DEFAULT_EDITOR_ZOOM_PERCENT = 100;
export const NARROW_DEFAULT_EDITOR_ZOOM_PERCENT = 65;
export const EDITOR_ZOOM_PRESETS = [50, 65, 75, 85, 100, 110, 125, 150, 175, 200] as const;
export const MIN_EDITOR_ZOOM_PERCENT = EDITOR_ZOOM_PRESETS[0];
export const MAX_EDITOR_ZOOM_PERCENT = EDITOR_ZOOM_PRESETS[EDITOR_ZOOM_PRESETS.length - 1];
export const DEFAULT_EDITOR_FONT_SIZE_PX = 13;
export const MIN_EDITOR_FONT_SIZE_PX = 8;
export const CODE_VIEWER_TAB_SIZE = 2;
export const WORKSPACE_EDITOR_TAB_SIZE = 4;

export const EDITOR_ZOOM_STORAGE_KEY = "shader-viewer-v2.editor.zoomPercent.v2";
// Narrow screens keep their own zoom, so a desktop choice does not follow to a phone.
export const EDITOR_ZOOM_NARROW_STORAGE_KEY = "shader-viewer-v2.editor.zoomPercent.narrow.v1";
// "Dim inactive code" (plan §9 R5, 2026-11-27): one user setting drives both
// the symbol colors (semantic `.inactive`) and the line fade (range decoration).
export const INACTIVE_DIM_STORAGE_KEY = "shader-viewer-v2.editor.dimInactive.v1";
// Keys before the merge; read once to carry the choice over, then removed.
export const LEGACY_INACTIVE_DIM_STORAGE_KEYS = [
  "shader-viewer-v2.editor.dimInactiveBranchRanges.v1",
  "shader-viewer-v2.editor.dimInactiveSemantic.v1",
] as const;
export const ANALYSIS_BRIDGE_SETTINGS_STORAGE_KEY_PREFIX = "shader-viewer-v2.analysisBridgeSettings.v1:";
export const DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID = "<URP>/Shaders/Lit.shader";
export const DEFAULT_INACTIVE_DIMMING = true;
export const DEFAULT_INACTIVE_SEMANTIC_DIMMING = DEFAULT_INACTIVE_DIMMING;
export const DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING = DEFAULT_INACTIVE_DIMMING;
export const WORKSPACE_FILE_EXTENSIONS = listVirtualWorkspaceSupportedExtensions();
export const WORKSPACE_IMPORT_EXTENSIONS = new Set<string>(WORKSPACE_FILE_EXTENSIONS);
export const DEFINITION_NAV_COMMAND_IDS = [
  "editor.action.revealDefinition",
  "editor.action.revealDefinitionAside",
  "editor.action.revealDeclaration",
  "editor.action.revealDeclarationAside",
  "editor.action.goToDeclaration",
  "editor.action.openDeclarationToTheSide",
] as const;
export const PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS = 3000;
export const PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS = 1200;
export const LOADING_POPUP_OWNER_PREPROCESS_ANALYSIS: ViewerV2LoadingPopupOwner = "preprocess-analysis";
export const PREPROCESS_TASK_PRIORITY_BACKGROUND = 10;
export const PREPROCESS_TASK_PRIORITY_USER_VISIBLE = 20;
export const PREPROCESS_TASK_PRIORITY_USER_BLOCKING = 30;

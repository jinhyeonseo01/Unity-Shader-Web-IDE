import type { ViewerV2LoadingPopupOwner } from "../viewer/loading-status";
import { listVirtualWorkspaceSupportedExtensions } from "../state/virtual-workspace-state";

export const SEMANTIC_TOKEN_LEGEND = {
  tokenTypes: [
    "namespace",
    "type",
    "struct",
    "function",
    "variable",
    "parameter",
    "property",
    "macro",
    "keyword",
    "string",
    "number",
  ],
  tokenModifiers: ["declaration", "readonly", "static", "defaultLibrary", "inactive"],
} as const;

export const DEFAULT_EDITOR_ZOOM_PERCENT = 100;
export const MIN_EDITOR_ZOOM_PERCENT = 25;
export const MAX_EDITOR_ZOOM_PERCENT = 200;
export const EDITOR_ZOOM_STEP_PERCENT = 8;
export const DEFAULT_EDITOR_FONT_SIZE_PX = 13;
export const MIN_EDITOR_FONT_SIZE_PX = 8;
export const CODE_VIEWER_TAB_SIZE = 2;
export const WORKSPACE_EDITOR_TAB_SIZE = 4;

export const EDITOR_ZOOM_STORAGE_KEY = "shader-viewer-v2.editor.zoomPercent.v2";
export const PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY = "shader-viewer-v2.highlight.precisePreprocess.v1";
export const BACKGROUND_PRECISE_PREPARATION_STORAGE_KEY = "shader-viewer-v2.highlight.backgroundPrecisePreparation.v1";
export const INACTIVE_SEMANTIC_DIM_STORAGE_KEY = "shader-viewer-v2.editor.dimInactiveSemantic.v1";
export const INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY = "shader-viewer-v2.editor.dimInactiveBranchRanges.v1";
export const ANALYSIS_BRIDGE_SETTINGS_STORAGE_KEY_PREFIX = "shader-viewer-v2.analysisBridgeSettings.v1:";
export const DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID = "<URP>/Shaders/Lit.shader";
export const DEFAULT_PRECISE_BRANCH_TRACKING = true;
export const DEFAULT_BACKGROUND_PRECISE_PREPARATION = true;
export const DEFAULT_INACTIVE_SEMANTIC_DIMMING = false;
export const DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING = true;
export const WORKSPACE_FILE_EXTENSIONS = listVirtualWorkspaceSupportedExtensions();
export const WORKSPACE_IMPORT_EXTENSIONS = new Set<string>(WORKSPACE_FILE_EXTENSIONS);
export const INDEX_PAGE_MAX_VISIBLE_RESULTS = 420;
export const DEFINITION_NAV_DEBUG_STORAGE_KEY = "shader-viewer-v2.debug.definitionNavigation.v1";
export const PREPROCESS_SNAPSHOT_VERIFY_DEBUG_STORAGE_KEY = "shader-viewer-v2.debug.preprocessSnapshotVerify.v1";
export const DISABLE_SYMBOL_CACHE_DEBUG_STORAGE_KEY = "shader-viewer-v2.debug.disableSymbolCache.v1";
export const DISABLE_PERSISTED_PREPROCESS_CACHE_DEBUG_STORAGE_KEY = "shader-viewer-v2.debug.disablePersistedPreprocessCache.v1";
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
export const LOADING_POPUP_OWNER_PROJECT_SYMBOLS: ViewerV2LoadingPopupOwner = "project-symbols";
export const LOADING_POPUP_OWNER_PREPROCESS_ANALYSIS: ViewerV2LoadingPopupOwner = "preprocess-analysis";
export const PREPROCESS_TASK_PRIORITY_BACKGROUND = 10;
export const PREPROCESS_TASK_PRIORITY_USER_VISIBLE = 20;
export const PREPROCESS_TASK_PRIORITY_USER_BLOCKING = 30;

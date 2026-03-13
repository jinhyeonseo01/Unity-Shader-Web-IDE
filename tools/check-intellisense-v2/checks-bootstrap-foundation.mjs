import { assert, assertIncludesAll } from "./assertions.mjs";
import { loadSources } from "./load-sources.mjs";

const SOURCE_PATHS = [
  "src/scripts/shader-viewer-v2/bootstrap.ts",
  "src/scripts/shader-viewer-v2/bootstrap/runtime-state.ts",
  "src/scripts/shader-viewer-v2/bootstrap/runtime-state-types.ts",
  "src/scripts/shader-viewer-v2/bootstrap/runtime-state-factories.ts",
  "src/scripts/shader-viewer-v2/bootstrap/runtime-state-include-literals.ts",
  "src/scripts/shader-viewer-v2/bootstrap/settings.ts",
  "src/scripts/shader-viewer-v2/bootstrap/settings-editor.ts",
  "src/scripts/shader-viewer-v2/bootstrap/settings-highlight.ts",
  "src/scripts/shader-viewer-v2/bootstrap/settings-analysis-bridge.ts",
  "src/scripts/shader-viewer-v2/bootstrap/settings-debug.ts",
  "src/scripts/shader-viewer-v2/bootstrap/routing.ts",
  "src/scripts/shader-viewer-v2/bootstrap/routing-locale.ts",
  "src/scripts/shader-viewer-v2/bootstrap/routing-help-docs.ts",
  "src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts",
  "src/scripts/shader-viewer-v2/ui/layout.ts",
  "src/scripts/shader-viewer-v2/ui/layout-types.ts",
  "src/scripts/shader-viewer-v2/ui/layout-icons.ts",
  "src/scripts/shader-viewer-v2/ui/layout-markup.ts",
  "src/scripts/shader-viewer-v2/ui/layout-query.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workspace-dialog-controller.ts",
  "src/scripts/shader-viewer-v2/i18n.ts",
  "src/scripts/shader-viewer-v2/i18n-types.ts",
  "src/scripts/shader-viewer-v2/i18n-text-en.ts",
  "src/scripts/shader-viewer-v2/i18n-text-ko.ts",
  "src/scripts/shader-viewer-v2/i18n-text-zh.ts",
  "src/scripts/shader-viewer-v2/i18n-text-ja.ts",
];

export async function runBootstrapFoundationChecks(repoRoot) {
  const sources = await loadSources(repoRoot, SOURCE_PATHS);
  const bootstrapSource = sources["src/scripts/shader-viewer-v2/bootstrap.ts"];
  const runtimeStateSource = sources["src/scripts/shader-viewer-v2/bootstrap/runtime-state.ts"];
  const runtimeStateTypesSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/runtime-state-types.ts"];
  const runtimeStateFactoriesSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/runtime-state-factories.ts"];
  const runtimeStateIncludeSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/runtime-state-include-literals.ts"];
  const settingsSource = sources["src/scripts/shader-viewer-v2/bootstrap/settings.ts"];
  const settingsEditorSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/settings-editor.ts"];
  const settingsHighlightSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/settings-highlight.ts"];
  const settingsBridgeSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/settings-analysis-bridge.ts"];
  const settingsDebugSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/settings-debug.ts"];
  const routingSource = sources["src/scripts/shader-viewer-v2/bootstrap/routing.ts"];
  const routingLocaleSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/routing-locale.ts"];
  const routingHelpDocsSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/routing-help-docs.ts"];
  const startupFlowSource = sources["src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts"];
  const layoutSource = sources["src/scripts/shader-viewer-v2/ui/layout.ts"];
  const layoutTypesSource = sources["src/scripts/shader-viewer-v2/ui/layout-types.ts"];
  const layoutIconsSource = sources["src/scripts/shader-viewer-v2/ui/layout-icons.ts"];
  const layoutMarkupSource = sources["src/scripts/shader-viewer-v2/ui/layout-markup.ts"];
  const layoutQuerySource = sources["src/scripts/shader-viewer-v2/ui/layout-query.ts"];
  const workspaceDialogControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workspace-dialog-controller.ts"];
  const i18nSource = sources["src/scripts/shader-viewer-v2/i18n.ts"];
  const i18nTypesSource = sources["src/scripts/shader-viewer-v2/i18n-types.ts"];
  const i18nEnSource = sources["src/scripts/shader-viewer-v2/i18n-text-en.ts"];
  const i18nKoSource = sources["src/scripts/shader-viewer-v2/i18n-text-ko.ts"];
  const i18nZhSource = sources["src/scripts/shader-viewer-v2/i18n-text-zh.ts"];
  const i18nJaSource = sources["src/scripts/shader-viewer-v2/i18n-text-ja.ts"];

  assertIncludesAll(
    bootstrapSource,
    [
      "resolveBootstrapRouting",
      "resolveBootstrapSettings",
      "createRuntimeState",
    ],
    "bootstrap.ts must keep using the routing/settings/runtime-state facades",
  );

  assertIncludesAll(
    runtimeStateSource,
    [
      "export type {",
      "markPreciseAnalysisState",
      "createRuntimeState(args: CreateRuntimeStateArgs)",
      "createRuntimeModelState()",
      "buildIncludeLiteralTargetIndex",
      "createProjectSymbolState()",
      "createHighlightSettingsState(args)",
      "createPreprocessRuntimeState()",
      "createWorkspaceUiState(",
    ],
    "runtime-state.ts must stay a thin facade over extracted type/include/factory helpers",
  );
  assert(
    !runtimeStateSource.includes("export type RuntimeState = {")
      && !runtimeStateSource.includes("function normalizeIncludeLiteral(")
      && !runtimeStateSource.includes("function createMonacoEventEmitter<"),
    "runtime-state.ts must not re-inline the extracted type or helper bodies",
  );

  assertIncludesAll(
    runtimeStateTypesSource,
    [
      "export type RuntimeState = {",
      "export type CreateRuntimeStateArgs = {",
      "export type AnalysisBridgeSettings = {",
      "export type PreciseDemandCompletenessState = {",
      'export type VisiblePreprocessPresentationStage = "fast" | "precise" | "strict";',
      "export type VisiblePreprocessPresentationState = {",
      "export type PreparedVisiblePreprocessPresentation = {",
      "highlightMacroSearchQuery: string;",
      "visiblePreprocessPresentationEpochSequence: number;",
      "visiblePreprocessPresentationState: VisiblePreprocessPresentationState | null;",
      "preparedVisiblePreprocessPresentation: PreparedVisiblePreprocessPresentation | null;",
      "export type ViewerV2LocaleRouteMap = Record<",
    ],
    "runtime-state-types.ts must own the runtime-state type surface, including visible preprocess presentation staging state",
  );

  assertIncludesAll(
    runtimeStateIncludeSource,
    [
      "export function normalizeIncludeLiteral",
      "export function buildIncludeLiteralTargetIndex",
    ],
    "runtime-state-include-literals.ts must own include literal normalization/index helpers",
  );

  assertIncludesAll(
    runtimeStateFactoriesSource,
    [
      "export function createMonacoEventEmitter",
      "export function createRuntimeModelState",
      "export function createProjectSymbolState",
      "export function createHighlightSettingsState",
      'highlightSettingsActiveTab: "analyzer" as const',
      'highlightMacroSearchQuery: ""',
      "export function createPreprocessRuntimeState",
      "visiblePreprocessPresentationEpochSequence: 0,",
      "visiblePreprocessPresentationState: null,",
      "preparedVisiblePreprocessPresentation: null,",
      "export function createWorkspaceUiState",
    ],
    "runtime-state-factories.ts must own runtime-state slice construction helpers, including visible preprocess presentation defaults",
  );
  assert(
    !runtimeStateFactoriesSource.includes('highlightSettingsActiveTab: "general" as const'),
    "highlight settings must initialize on the analyzer tab by default",
  );

  assertIncludesAll(
    settingsSource,
    [
      "export type BootstrapSettings = {",
      "resolveBootstrapSettings(root: HTMLElement)",
      "resolveRuntimeTraceEnabled",
      "resolveDisableSymbolCacheEnabled",
      "resolveDisablePersistedPreprocessCacheEnabled",
      "readStoredHighlightMacroSettings()",
      "readStoredAnalysisBridgeSettings(versionDir)",
      "loadStoredEditorZoomPercent()",
      "export {",
    ],
    "settings.ts must stay a composition facade over editor/highlight/bridge helpers",
  );
  assert(
    !settingsSource.includes("function createDefaultHighlightMacroSettings(")
      && !settingsSource.includes("function buildAnalysisBridgeStorageKey(")
      && !settingsSource.includes("function clamp("),
    "settings.ts must not re-inline extracted editor/highlight/bridge helper bodies",
  );

  assertIncludesAll(
    settingsEditorSource,
    [
      "export function normalizeEditorZoomPercent",
      "export function editorFontSizeFromZoomPercent",
      "export function loadStoredEditorZoomPercent",
      "export function storeEditorZoomPercent",
    ],
    "settings-editor.ts must own zoom normalization and persistence",
  );

  assertIncludesAll(
    settingsHighlightSource,
    [
      "function createDefaultHighlightMacroSettings()",
      "export function readStoredHighlightMacroSettings",
      "export function resolvePreciseBranchTrackingEnabled",
      "export function persistPreciseBranchTrackingEnabled",
      "export function resolveBackgroundPrecisePreparationEnabled",
      "export function resolveInactiveSemanticDimmingEnabled",
      "export function resolveInactiveBranchRangeDimmingEnabled",
    ],
    "settings-highlight.ts must own highlight/toggle restore and persistence",
  );

  assertIncludesAll(
    settingsBridgeSource,
    [
      "export function buildAnalysisBridgeStorageKey",
      "export function readStoredAnalysisBridgeSettings",
      "export function persistAnalysisBridgeSettings",
    ],
    "settings-analysis-bridge.ts must own analysis bridge storage helpers",
  );

  assertIncludesAll(
    settingsDebugSource,
    [
      "export function resolveRuntimeTraceEnabled",
      "export function resolveDisableSymbolCacheEnabled",
      "export function persistDisableSymbolCacheEnabled",
      "export function resolveDisablePersistedPreprocessCacheEnabled",
      "export function persistDisablePersistedPreprocessCacheEnabled",
      "export function resolvePreprocessSnapshotVerifyDebugEnabled",
    ],
    "settings-debug.ts must own runtime-trace and cache-disable debug settings helpers",
  );

  assertIncludesAll(
    routingSource,
    [
      "export type BootstrapRouting = {",
      "export {",
      "parseDeepLinkStateFromUrl",
      "resolveConfiguredSiteOrigin",
      "resolveBootstrapRouting(root: HTMLElement)",
      "buildHelpDocsById(helpCatalog)",
      "resolveInitialActiveHelpDocId(helpCatalog, deepLinkHelpDocId)",
    ],
    "routing.ts must stay a composition facade over locale/help-doc helpers",
  );
  assert(
    !routingSource.includes("function normalizeRoutePath(")
      && !routingSource.includes("function parsePreloadedHelpCatalog(")
      && !routingSource.includes("function buildHelpDocsById("),
    "routing.ts must not re-inline the extracted locale/help-doc helper bodies",
  );

  assertIncludesAll(
    routingLocaleSource,
    [
      "export function normalizeRoutePath",
      "export function parseViewerLocale",
      "export function resolveLocaleRouteMap",
    ],
    "routing-locale.ts must own locale parsing and route normalization",
  );

  assertIncludesAll(
    routingHelpDocsSource,
    [
      "export function parseHelpDocIdFromUrl",
      "export function parsePreloadedHelpCatalog",
      "export async function loadHelpCatalogFallback",
      "export function buildHelpDocsById",
      "export function resolveInitialActiveHelpDocId",
    ],
    "routing-help-docs.ts must own help catalog parsing and doc selection",
  );

  assertIncludesAll(
    startupFlowSource,
    [
      "import type { BootstrapRouting } from \"./routing\";",
      "routing: BootstrapRouting;",
      "const hasExplicitDeepLinkLocation =",
      "routing.deepLinkHelpDocId",
      "workbenchController.restoreRecentHistoryForCurrentPage();",
    ],
    "startup-flow.ts must keep consuming the stable routing facade type and restore recent history only when startup is not already pinned by an explicit deep link or workspace share location",
  );

  assertIncludesAll(
    layoutSource,
    [
      "export type { ViewerV2Layout } from \"./layout-types\";",
      "renderViewerV2LayoutMarkup",
      "mountLayoutIcons",
      "queryViewerV2Layout",
      "mountViewerV2Layout(root: HTMLElement, locale: ViewerV2Locale)",
    ],
    "ui/layout.ts must stay a thin facade over extracted layout helpers",
  );
  assert(
    !layoutSource.includes("root.innerHTML = `")
      && !layoutSource.includes("function createLucideIcon(")
      && !layoutSource.includes("root.querySelector<"),
    "ui/layout.ts must not re-inline icon, markup, or query helper bodies",
  );

  assertIncludesAll(
    layoutTypesSource,
    [
      "export type ViewerV2Layout = {",
      "highlightSettingsMacroSearchInputEl: HTMLInputElement;",
      "highlightSettingsClearRecentHistoryEl: HTMLButtonElement;",
      "highlightSettingsRuntimeTraceToggleEl: HTMLButtonElement;",
      "highlightSettingsDisableSymbolCacheToggleEl: HTMLButtonElement;",
      "highlightSettingsDisablePreprocessCacheToggleEl: HTMLButtonElement;",
      "workspaceDialogEl: HTMLElement;",
      "workspaceDialogInputEl: HTMLInputElement;",
      "workspaceDialogSelectEl: HTMLSelectElement;",
      "workspaceContextMenuEl: HTMLElement;",
    ],
    "ui/layout-types.ts must own the ViewerV2Layout type surface",
  );

  assertIncludesAll(
    layoutIconsSource,
    [
      "export function createSvgElement",
      "export function createLucideIcon",
      "export function mountLayoutIcons",
      "[data-svv2-icon-highlight-settings]",
    ],
    "ui/layout-icons.ts must own Lucide icon mounting helpers",
  );

  assertIncludesAll(
    layoutMarkupSource,
    [
      "export function renderViewerV2LayoutMarkup",
      "data-svv2-highlight-settings-tab-general",
      "data-svv2-highlight-settings-tab-analyzer",
      "data-svv2-highlight-settings-macro-search",
      "data-svv2-highlight-settings-clear-recent-history",
      "data-svv2-highlight-settings-runtime-trace-toggle",
      "data-svv2-highlight-settings-disable-symbol-cache-toggle",
      "data-svv2-highlight-settings-disable-preprocess-cache-toggle",
      "data-svv2-workspace-dialog",
      "data-svv2-workspace-dialog-input",
      "data-svv2-workspace-dialog-select",
      "data-svv2-workspace-context",
    ],
    "ui/layout-markup.ts must own the IDE shell markup contract",
  );

  assertIncludesAll(
    layoutQuerySource,
    [
      "export function queryViewerV2Layout",
      "highlightSettingsMacroSearchInputEl:",
      "highlightSettingsClearRecentHistoryEl:",
      "highlightSettingsRuntimeTraceToggleEl:",
      "highlightSettingsDisableSymbolCacheToggleEl:",
      "highlightSettingsDisablePreprocessCacheToggleEl:",
      "workspaceDialogEl:",
      "workspaceDialogInputEl:",
      "workspaceDialogSelectEl:",
      "workspaceContextMenuEl:",
    ],
    "ui/layout-query.ts must own DOM query collection for ViewerV2Layout",
  );

  assertIncludesAll(
    workspaceDialogControllerSource,
    [
      "createWorkspaceDialogController",
      "openInput(request: WorkspaceDialogInputRequest)",
      "openSelect(request: WorkspaceDialogSelectRequest)",
      "openConfirm(request: WorkspaceDialogConfirmRequest)",
      "openAlert(request: WorkspaceDialogAlertRequest)",
      "layout.workspaceDialogEl.addEventListener(\"keydown\"",
    ],
    "workspace-dialog-controller.ts must own the reusable workspace modal dialog runtime",
  );

  assertIncludesAll(
    i18nSource,
    [
      "export type { ViewerV2Locale } from \"./i18n-types\";",
      "const TEXT_BY_LOCALE",
      "getViewerV2Text(",
      "getViewerV2WorkbenchPages(locale: ViewerV2Locale)",
      "EN_TEXT",
    ],
    "i18n.ts must stay a stable facade over locale catalogs and shared text helpers",
  );
  assert(
    !i18nSource.includes("const EN_TEXT = {")
      && !i18nSource.includes("const KO_TEXT: Record<ViewerV2TextKey, string> = {")
      && !i18nSource.includes("type ViewerV2TextKey = keyof typeof EN_TEXT;"),
    "i18n.ts must not re-inline locale catalogs or text key/type declarations",
  );

  assertIncludesAll(
    i18nTypesSource,
    [
      "export type ViewerV2Locale = \"ko\" | \"en\" | \"zh\" | \"ja\";",
      "export type ViewerV2TextKey = keyof typeof EN_TEXT;",
      "export type ViewerV2TextParams = Record<string, string | number>;",
    ],
    "i18n-types.ts must own viewer locale/text typing",
  );

  assertIncludesAll(
    i18nEnSource,
    [
      "export const EN_TEXT = {",
      "\"workbench.docs.label\": \"Documents\"",
      "\"layout.highlightSettings.recentHistory.title\": \"Recent history\"",
      "\"status.highlightSettings.recentHistory.cleared\":",
      "\"layout.highlightSettings.debug.runtimeTrace.title\": \"Runtime Trace\"",
      "} as const;",
    ],
    "i18n-text-en.ts must keep the canonical English text catalog",
  );

  assertIncludesAll(
    i18nKoSource,
    [
      "export const KO_TEXT: Record<ViewerV2TextKey, string> = {",
      "\"layout.highlightSettings.button.label\": \"상세 설정\"",
    ],
    "i18n-text-ko.ts must keep the Korean locale catalog",
  );

  assertIncludesAll(
    i18nZhSource,
    [
      "import { EN_TEXT } from \"./i18n-text-en\";",
      "export const ZH_TEXT: Record<ViewerV2TextKey, string> = {",
      "...EN_TEXT,",
    ],
    "i18n-text-zh.ts must keep the Simplified Chinese locale catalog over the English base",
  );

  assertIncludesAll(
    i18nJaSource,
    [
      "import { EN_TEXT } from \"./i18n-text-en\";",
      "export const JA_TEXT: Record<ViewerV2TextKey, string> = {",
      "...EN_TEXT,",
    ],
    "i18n-text-ja.ts must keep the Japanese locale catalog over the English base",
  );
}

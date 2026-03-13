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
  "src/scripts/shader-viewer-v2/bootstrap/routing.ts",
  "src/scripts/shader-viewer-v2/bootstrap/routing-locale.ts",
  "src/scripts/shader-viewer-v2/bootstrap/routing-help-docs.ts",
  "src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts",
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
  const routingSource = sources["src/scripts/shader-viewer-v2/bootstrap/routing.ts"];
  const routingLocaleSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/routing-locale.ts"];
  const routingHelpDocsSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/routing-help-docs.ts"];
  const startupFlowSource = sources["src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts"];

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
    ],
    "startup-flow.ts must keep consuming the stable routing facade type",
  );
}

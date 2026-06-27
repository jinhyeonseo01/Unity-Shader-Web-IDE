import { assert, assertExcludesAll, assertSourceOrder } from "./assertions.mjs";
import { loadSources } from "./load-sources.mjs";

const SOURCE_PATHS = [
  "src/content.config.ts",
  "src/scripts/shader-viewer-v2/bootstrap.ts",
  "src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui.ts",
  "src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui-analyzer.ts",
  "src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui-macros.ts",
  "src/scripts/shader-viewer-v2/bootstrap/highlight-macro-state.ts",
  "src/scripts/shader-viewer-v2/bootstrap/preprocess-overlay-state.ts",
  "src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-state.ts",
  "src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts",
  "src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts",
  "src/scripts/shader-viewer-v2/bootstrap/runtime-state-types.ts",
  "src/scripts/shader-viewer-v2/bootstrap/interactive-accuracy-router.ts",
  "src/scripts/shader-viewer-v2/bootstrap/strict-navigation-readiness.ts",
  "src/scripts/shader-viewer-v2/bootstrap/strict-navigation-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/visible-convergence-stage.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workbench-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workbench-pages-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workbench-pages-session.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workbench-pages-surface.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workbench-pages-actions.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workspace-dialog-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-selection-context.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-sync.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-transfer.ts",
  "src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-mutations.ts",
  "src/scripts/shader-viewer-v2/state/recent-history-storage.ts",
  "src/scripts/shader-viewer-v2/state/virtual-workspace-state.ts",
  "src/scripts/shader-viewer-v2/bootstrap/editor-document-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/monaco-registration-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/monaco-provider-registry.ts",
  "src/scripts/shader-viewer-v2/bootstrap/document-source-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/model-lifecycle-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/model-registry.ts",
  "src/scripts/shader-viewer-v2/bootstrap/interactive-progressive-session.ts",
  "src/scripts/shader-viewer-v2/bootstrap/interactive-request-executor.ts",
  "src/scripts/shader-viewer-v2/bootstrap/interactive-status-overlay.ts",
  "src/scripts/shader-viewer-v2/bootstrap/project-symbol-hydration-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/semantic-environment.ts",
  "src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts",
  "src/scripts/shader-viewer-v2/bootstrap/progressive-interaction-controller.ts",
  "src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge.ts",
  "src/scripts/shader-viewer-v2/bootstrap/analysis-bridge-settings.ts",
  "src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge-candidates.ts",
  "src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge-derive.ts",
  "src/scripts/shader-viewer-v2/bootstrap/worker-clients.ts",
  "src/scripts/shader-viewer-v2/runtime-trace.ts",
  "src/scripts/shader-viewer-v2/types.ts",
  "src/scripts/shader-viewer-v2/viewer/loading-status.ts",
  "src/scripts/shader-viewer-v2/i18n.ts",
  "src/scripts/shader-viewer-v2/i18n-text-en.ts",
  "src/scripts/shader-viewer-v2/ui/layout.ts",
  "src/scripts/shader-viewer-v2/ui/layout-markup.ts",
  "src/scripts/shader-viewer-v2/workspace/file-templates.ts",
  "src/scripts/shader-viewer-v2/workspace/file-prompts.ts",
  "src/scripts/shader-viewer-v2/highlight-macro-controls.ts",
  "src/scripts/shader-viewer-v2/ls/protocol.ts",
  "src/scripts/shader-viewer-v2/docs/help-docs.ts",
  "src/scripts/shader-viewer-v2/symbol-index-loader.ts",
  "src/scripts/shader-viewer-v2/symbol-index-loader-shared.ts",
  "src/scripts/shader-viewer-v2/symbol-index-loader-checkpoint.ts",
  "src/scripts/shader-viewer-v2/symbol-index-loader-cache.ts",
  "src/scripts/shader-viewer-v2/symbol-index-loader-transport.ts",
  "src/scripts/shader-viewer-v2/worker/ls-worker.ts",
  "src/scripts/shader-viewer-v2/worker/ls-worker-router.ts",
  "src/scripts/shader-viewer-v2/worker/document-store-controller.ts",
  "src/scripts/shader-viewer-v2/worker/diagnostics-controller.ts",
  "src/scripts/shader-viewer-v2/worker/highlight-analysis-progress.ts",
  "src/scripts/shader-viewer-v2/worker/types.ts",
  "src/scripts/shader-viewer-v2/worker/worker-document-shared.ts",
  "src/scripts/shader-viewer-v2/worker/precise-analysis-worker.ts",
  "src/scripts/shader-viewer-v2/worker/hlsl-parser.ts",
  "src/scripts/shader-viewer-v2/worker/hlsl-parser-shared.ts",
  "src/scripts/shader-viewer-v2/worker/hlsl-parser-signatures.ts",
  "src/scripts/shader-viewer-v2/worker/hlsl-parser-declarations.ts",
  "src/scripts/shader-viewer-v2/worker/hlsl-parser-usage.ts",
  "src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts",
  "src/scripts/shader-viewer-v2/worker/preprocess/directive-program-cache.ts",
  "src/scripts/shader-viewer-v2/worker/preprocess/define-table.ts",
  "src/scripts/shader-viewer-v2/worker/preprocess/directive-evaluator.ts",
  "src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts",
  "src/scripts/shader-viewer-v2/worker/preprocess/reachable-source-fingerprint.ts",
  "src/scripts/shader-viewer-v2/worker/semantic/request-context.ts",
  "src/scripts/shader-viewer-v2/worker/semantic/merged-semantic-context.ts",
  "src/scripts/shader-viewer-v2/worker/semantic/intellisense-context.ts",
  "src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts",
  "src/scripts/shader-viewer-v2/worker/semantic/interactive-query-session.ts",
  "src/scripts/shader-viewer-v2/worker/semantic/symbol-visibility.ts",
  "src/scripts/shader-viewer-v2/worker/router/context-heuristics.ts",
  "src/scripts/shader-viewer-v2/worker/providers/diagnostics.ts",
  "src/scripts/shader-viewer-v2/worker/providers/diagnostics/shared.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/hover-resolver.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/definition-resolver.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/completion-resolver.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/reference-resolver.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/semantic-token-resolver.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/classification.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/classification-session.ts",
  "src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/scanner.ts",
  "src/scripts/reference-graph/reference-graph.ts",
  "src/scripts/reference-graph/reference-graph-controls.ts",
  "src/scripts/reference-graph/reference-graph-interactions.ts",
  "src/scripts/reference-graph/reference-graph-persisted-state.ts",
  "tools/generate-shader-viewer-index-v2.mjs",
  "tools/collect-unity-language-catalog.mjs",
  "tools/_lib/viewer-v2-bootstrap-inputs.mjs",
  "tools/_lib/viewer-v2-generator-publish.mjs",
  "tools/checks/check-clean-deploy-generator.mjs",
];

export async function runRuntimeContractChecks(repoRoot) {
  const sources = await loadSources(repoRoot, SOURCE_PATHS);
  const contentConfigSource = sources["src/content.config.ts"];
  const bootstrapSource = sources["src/scripts/shader-viewer-v2/bootstrap.ts"];
  const highlightControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-controller.ts"];
  const highlightUiSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui.ts"];
  const highlightUiAnalyzerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui-analyzer.ts"];
  const highlightUiMacrosSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/highlight-preprocess-ui-macros.ts"];
  const highlightMacroStateSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/highlight-macro-state.ts"];
  const preprocessOverlayStateSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/preprocess-overlay-state.ts"];
  const preprocessControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/preprocess-analysis-controller.ts"];
  const preprocessPresentationControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-controller.ts"];
  const preprocessPresentationStateSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-state.ts"];
  const preprocessTaskQueueSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/preprocess-task-queue.ts"];
  const preciseSnapshotSyncSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/precise-snapshot-sync.ts"];
  const runtimeStateTypesSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/runtime-state-types.ts"];
  const accuracyRouterSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/interactive-accuracy-router.ts"];
  const strictNavigationReadinessSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/strict-navigation-readiness.ts"];
  const strictNavigationControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/strict-navigation-controller.ts"];
  const visibleConvergenceStageSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/visible-convergence-stage.ts"];
  const workbenchControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workbench-controller.ts"];
  const workbenchPagesControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workbench-pages-controller.ts"];
  const workbenchPagesSessionSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workbench-pages-session.ts"];
  const workbenchPagesSurfaceSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workbench-pages-surface.ts"];
  const workbenchPagesActionsSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workbench-pages-actions.ts"];
  const workspaceDialogControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workspace-dialog-controller.ts"];
  const workspaceRuntimeControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-controller.ts"];
  const workspaceRuntimeSelectionContextSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-selection-context.ts"];
  const workspaceRuntimeSyncSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-sync.ts"];
  const workspaceRuntimeTransferSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-transfer.ts"];
  const workspaceRuntimeMutationsSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/workspace-runtime-mutations.ts"];
  const recentHistoryStorageSource =
    sources["src/scripts/shader-viewer-v2/state/recent-history-storage.ts"];
  const virtualWorkspaceStateSource =
    sources["src/scripts/shader-viewer-v2/state/virtual-workspace-state.ts"];
  const editorDocumentControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/editor-document-controller.ts"];
  const monacoRegistrationControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/monaco-registration-controller.ts"];
  const monacoProviderRegistrySource =
    sources["src/scripts/shader-viewer-v2/bootstrap/monaco-provider-registry.ts"];
  const documentSourceControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/document-source-controller.ts"];
  const modelLifecycleControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/model-lifecycle-controller.ts"];
  const modelRegistrySource =
    sources["src/scripts/shader-viewer-v2/bootstrap/model-registry.ts"];
  const interactiveProgressiveSessionSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/interactive-progressive-session.ts"];
  const interactiveRequestExecutorSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/interactive-request-executor.ts"];
  const projectSymbolHydrationControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/project-symbol-hydration-controller.ts"];
  const semanticEnvironmentSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/semantic-environment.ts"];
  const startupFlowSource = sources["src/scripts/shader-viewer-v2/bootstrap/startup-flow.ts"];
  const progressiveInteractionControllerSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/progressive-interaction-controller.ts"];
  const analysisContextBridgeSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge.ts"];
  const analysisBridgeSettingsSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/analysis-bridge-settings.ts"];
  const analysisContextBridgeCandidatesSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge-candidates.ts"];
  const analysisContextBridgeDeriveSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/analysis-context-bridge-derive.ts"];
  const workerClientsSource =
    sources["src/scripts/shader-viewer-v2/bootstrap/worker-clients.ts"];
  const runtimeTraceSource = sources["src/scripts/shader-viewer-v2/runtime-trace.ts"];
  const viewerTypesSource = sources["src/scripts/shader-viewer-v2/types.ts"];
  const loadingStatusSource = sources["src/scripts/shader-viewer-v2/viewer/loading-status.ts"];
  const i18nEnSource = sources["src/scripts/shader-viewer-v2/i18n-text-en.ts"];
  const layoutMarkupSource = sources["src/scripts/shader-viewer-v2/ui/layout-markup.ts"];
  const workspaceFileTemplatesSource =
    sources["src/scripts/shader-viewer-v2/workspace/file-templates.ts"];
  const workspaceFilePromptsSource =
    sources["src/scripts/shader-viewer-v2/workspace/file-prompts.ts"];
  const macroControlsSource =
    sources["src/scripts/shader-viewer-v2/highlight-macro-controls.ts"];
  const lsProtocolSource = sources["src/scripts/shader-viewer-v2/ls/protocol.ts"];
  const helpDocsSource = sources["src/scripts/shader-viewer-v2/docs/help-docs.ts"];
  const symbolIndexLoaderSource =
    sources["src/scripts/shader-viewer-v2/symbol-index-loader.ts"];
  const symbolIndexLoaderSharedSource =
    sources["src/scripts/shader-viewer-v2/symbol-index-loader-shared.ts"];
  const symbolIndexLoaderCheckpointSource =
    sources["src/scripts/shader-viewer-v2/symbol-index-loader-checkpoint.ts"];
  const symbolIndexLoaderCacheSource =
    sources["src/scripts/shader-viewer-v2/symbol-index-loader-cache.ts"];
  const symbolIndexLoaderTransportSource =
    sources["src/scripts/shader-viewer-v2/symbol-index-loader-transport.ts"];
  const workerSource = sources["src/scripts/shader-viewer-v2/worker/ls-worker.ts"];
  const workerRouterSource =
    sources["src/scripts/shader-viewer-v2/worker/ls-worker-router.ts"];
  const documentStoreControllerSource =
    sources["src/scripts/shader-viewer-v2/worker/document-store-controller.ts"];
  const diagnosticsControllerSource =
    sources["src/scripts/shader-viewer-v2/worker/diagnostics-controller.ts"];
  const highlightProgressSource =
    sources["src/scripts/shader-viewer-v2/worker/highlight-analysis-progress.ts"];
  const workerTypesSource =
    sources["src/scripts/shader-viewer-v2/worker/types.ts"];
  const workerDocumentSharedSource =
    sources["src/scripts/shader-viewer-v2/worker/worker-document-shared.ts"];
  const preciseWorkerSource =
    sources["src/scripts/shader-viewer-v2/worker/precise-analysis-worker.ts"];
  const parserSource = sources["src/scripts/shader-viewer-v2/worker/hlsl-parser.ts"];
  const parserSharedSource =
    sources["src/scripts/shader-viewer-v2/worker/hlsl-parser-shared.ts"];
  const parserSignaturesSource =
    sources["src/scripts/shader-viewer-v2/worker/hlsl-parser-signatures.ts"];
  const parserDeclarationsSource =
    sources["src/scripts/shader-viewer-v2/worker/hlsl-parser-declarations.ts"];
  const parserUsageSource =
    sources["src/scripts/shader-viewer-v2/worker/hlsl-parser-usage.ts"];
  const preprocessSource =
    sources["src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts"];
  const directiveProgramCacheSource =
    sources["src/scripts/shader-viewer-v2/worker/preprocess/directive-program-cache.ts"];
  const defineTableSource =
    sources["src/scripts/shader-viewer-v2/worker/preprocess/define-table.ts"];
  const directiveEvaluatorSource =
    sources["src/scripts/shader-viewer-v2/worker/preprocess/directive-evaluator.ts"];
  const precisePreprocessRuntimeSource =
    sources["src/scripts/shader-viewer-v2/worker/preprocess/precise-preprocess-runtime.ts"];
  const reachableFingerprintSource =
    sources["src/scripts/shader-viewer-v2/worker/preprocess/reachable-source-fingerprint.ts"];
  const requestContextSource =
    sources["src/scripts/shader-viewer-v2/worker/semantic/request-context.ts"];
  const mergedSemanticContextSource =
    sources["src/scripts/shader-viewer-v2/worker/semantic/merged-semantic-context.ts"];
  const intellisenseContextSource =
    sources["src/scripts/shader-viewer-v2/worker/semantic/intellisense-context.ts"];
  const queryEngineSource =
    sources["src/scripts/shader-viewer-v2/worker/semantic/query-engine.ts"];
  const interactiveQuerySessionSource =
    sources["src/scripts/shader-viewer-v2/worker/semantic/interactive-query-session.ts"];
  const symbolVisibilitySource =
    sources["src/scripts/shader-viewer-v2/worker/semantic/symbol-visibility.ts"];
  const contextHeuristicsSource =
    sources["src/scripts/shader-viewer-v2/worker/router/context-heuristics.ts"];
  const diagnosticsProviderSource =
    sources["src/scripts/shader-viewer-v2/worker/providers/diagnostics.ts"];
  const diagnosticsSharedSource =
    sources["src/scripts/shader-viewer-v2/worker/providers/diagnostics/shared.ts"];
  const hoverResolverSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/hover-resolver.ts"];
  const definitionResolverSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/definition-resolver.ts"];
  const completionResolverSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/completion-resolver.ts"];
  const referenceResolverSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/reference-resolver.ts"];
  const semanticTokenResolverSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/semantic-token-resolver.ts"];
  const semanticTokenClassificationSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/classification.ts"];
  const semanticTokenClassificationSessionSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/classification-session.ts"];
  const semanticTokenScannerSource =
    sources["src/scripts/shader-viewer-v2/worker/resolver/semantic-tokens/scanner.ts"];
  const referenceGraphSource = sources["src/scripts/reference-graph/reference-graph.ts"];
  const referenceGraphControlsSource = sources["src/scripts/reference-graph/reference-graph-controls.ts"];
  const referenceGraphInteractionsSource = sources["src/scripts/reference-graph/reference-graph-interactions.ts"];
  const referenceGraphPersistedStateSource =
    sources["src/scripts/reference-graph/reference-graph-persisted-state.ts"];
  const generatorSource = sources["tools/generate-shader-viewer-index-v2.mjs"];
  const languageCatalogGeneratorSource = sources["tools/collect-unity-language-catalog.mjs"];
  const generatorBootstrapInputsSource = sources["tools/_lib/viewer-v2-bootstrap-inputs.mjs"];
  const generatorPublishSource = sources["tools/_lib/viewer-v2-generator-publish.mjs"];
  const cleanDeployGeneratorCheckSource = sources["tools/checks/check-clean-deploy-generator.mjs"];

  assert(
    contentConfigSource.includes('pattern: [')
      && contentConfigSource.includes('"ko/*.md"')
      && contentConfigSource.includes('"en/*.md"')
      && contentConfigSource.includes('"zh/*.md"')
      && contentConfigSource.includes('"ja/*.md"')
      && helpDocsSource.includes('import.meta.glob<HelpMarkdownModule>([')
      && helpDocsSource.includes('"./content/ko/*.md"')
      && helpDocsSource.includes('"./content/en/*.md"')
      && helpDocsSource.includes('"./content/zh/*.md"')
      && helpDocsSource.includes('"./content/ja/*.md"')
      && helpDocsSource.includes("assertUniqueLocalizedHelpDocIds(")
      && helpDocsSource.includes("Duplicate localized help doc id:")
      && helpDocsSource.includes("const localizedId = `${entry.locale}/${entry.docId}`;"),
    "IDE help docs must load through explicit locale-scoped globs and fail fast when the same locale/docId pair appears twice, instead of relying on broad recursive markdown collection paths that can duplicate localized content ids silently",
  );

  assert(
    highlightControllerSource.includes("createHighlightPreprocessController")
      && highlightControllerSource.includes("registerWorkerListeners")
      && highlightControllerSource.includes("clearProjectSymbolCachesFromUi")
      && highlightControllerSource.includes("applyRuntimeTraceEnabledSetting")
      && highlightControllerSource.includes("applyDisableSymbolCacheSetting")
      && highlightControllerSource.includes("syncRuntimeTraceEnabledToWorkers(state)")
      && highlightControllerSource.includes("analysis.applyPersistedPreprocessCacheDisableSetting")
      && highlightControllerSource.includes("resetDetailedSettingsToDefaults")
      && highlightControllerSource.includes('analysis.setHighlightSettingsActiveTab("analyzer");')
      && highlightControllerSource.includes('state.highlightMacroSearchQuery = "";')
      && highlightUiSource.includes("createHighlightPreprocessUi")
      && highlightUiSource.includes("renderAnalysisBridgeControls")
      && highlightUiSource.includes("renderHighlightMacroControls")
      && highlightUiAnalyzerSource.includes("renderAnalysisBridgeControls")
      && highlightUiMacrosSource.includes("renderHighlightMacroControls")
      && highlightMacroStateSource.includes("persistHighlightMacroSettings"),
    "highlight settings runtime must stay split across controller, composition root, analyzer UI, macros UI, and shared macro-state helpers, and reset must restore the analyzer-first tab default",
  );

  assert(
    highlightUiSource.includes("highlightSettingsRuntimeTraceToggleEl")
      && highlightUiSource.includes("highlightSettingsDisableSymbolCacheToggleEl")
      && highlightUiSource.includes("highlightSettingsDisablePreprocessCacheToggleEl")
      && highlightUiSource.includes("onToggleRuntimeTrace")
      && highlightUiSource.includes("onToggleDisableSymbolCache")
      && highlightUiSource.includes("onToggleDisablePersistedPreprocessCache")
      && layoutMarkupSource.includes("data-svv2-highlight-settings-runtime-trace-toggle")
      && layoutMarkupSource.includes("data-svv2-highlight-settings-disable-symbol-cache-toggle")
      && layoutMarkupSource.includes("data-svv2-highlight-settings-disable-preprocess-cache-toggle")
      && i18nEnSource.includes('"layout.highlightSettings.debug.title"'),
    "general detailed-settings tab must expose debug controls for runtime trace and cache-disable toggles through the shared highlight settings UI contract",
  );

  assert(
    highlightUiSource.includes("highlightSettingsMacroSearchInputEl")
      && highlightUiSource.includes('state.highlightMacroSearchQuery = "";')
      && highlightUiMacrosSource.includes("const normalizedFilter = state.highlightMacroSearchQuery.trim().toLowerCase();")
      && highlightUiMacrosSource.includes('text(state, "layout.highlightSettings.macros.search.emptyFiltered")')
      && layoutMarkupSource.includes("data-svv2-highlight-settings-macro-search")
      && i18nEnSource.includes('"layout.highlightSettings.macros.search.placeholder"')
      && i18nEnSource.includes('"layout.highlightSettings.macros.search.emptyFiltered"'),
    "individual macro controls must expose a top search input, keep its query in runtime state only, clear it on close/reset, and filter macro rows by name",
  );

  assertSourceOrder(
    highlightUiMacrosSource,
    [
      '{ presetId: "baseline-none" as HighlightMacroPresetId',
      '{ presetId: "custom" as HighlightMacroPresetId',
      '{ presetId: "lit-default" as HighlightMacroPresetId',
    ],
    "macro preset picker must keep visible presets in none -> custom -> lit order",
  );

  assert(
    preprocessControllerSource.includes("createInteractiveAccuracyRouter")
      && preprocessControllerSource.includes("createPreciseSnapshotSyncController")
      && preprocessControllerSource.includes("createPreprocessPresentationController")
      && preprocessControllerSource.includes("createPreprocessTaskQueueController")
      && preprocessControllerSource.includes("requestPreciseAnalysisWarmupForFile: (fileId, options) => taskQueue.requestPreciseAnalysisWarmupForFile(fileId, options)")
      && preprocessControllerSource.includes("presentation.activateVisibleFile")
      && preprocessControllerSource.includes("presentation.resetVisibleCurrentFileState")
      && !preprocessControllerSource.includes("deferredVisiblePreciseCommitAnalysisKeyByFileId")
      && preprocessControllerSource.includes('forceRecompute: true')
      && !preprocessControllerSource.includes("computePrecisePreprocessSnapshot")
      && preprocessPresentationControllerSource.includes("createPreprocessPresentationController")
      && preprocessPresentationControllerSource.includes("visible-presentation-epoch-start")
      && preprocessPresentationControllerSource.includes("visible-presentation-stage-prepared")
      && preprocessPresentationControllerSource.includes("visible-presentation-commit")
      && preprocessPresentationControllerSource.includes("visible-presentation-drop-stale")
      && preprocessPresentationControllerSource.includes("visible-presentation-defer-followup")
      && preprocessPresentationControllerSource.includes("state.semanticTokenCacheByFileId.set(params.fileId, encodedSemanticTokens);")
      && preprocessPresentationControllerSource.includes("applyInactiveBranchRangeDecorationsForFile(params.fileId, inactiveRangesPayload);")
      && preprocessPresentationControllerSource.includes("deps.refreshSemanticTokensForActiveModel(state);")
      && preprocessTaskQueueSource.includes("queueLengthAtEnqueue")
      && preprocessTaskQueueSource.includes("demandCompleteness")
      && preprocessTaskQueueSource.includes("forceRecompute")
      && preciseSnapshotSyncSource.includes("exactMissingRoundCount")
      && preciseSnapshotSyncSource.includes("scheduleCurrentFileStrictFollowupWarmup")
      && preciseSnapshotSyncSource.includes("shouldScheduleAutomaticStrictFollowupWarmup")
      && preciseSnapshotSyncSource.includes("precise-warmup-incomplete-current-followup-scheduled")
      && preciseSnapshotSyncSource.includes("precise-visible-commit-deferred-for-strict-followup")
      && preciseSnapshotSyncSource.includes("callbacks.markVisibleCurrentFileCommitDeferred(fileId, analysisKey, result.version);")
      && preciseSnapshotSyncSource.includes("await callbacks.commitVisibleCurrentFilePresentation({")
      && preciseSnapshotSyncSource.includes("state.semanticTokenCacheByFileId.delete(fileId);")
      && preciseSnapshotSyncSource.includes('demandCompleteness: "strict-complete"')
      && !preciseSnapshotSyncSource.includes("applyInactiveBranchRangeDecorationsForFile(")
      && accuracyRouterSource.includes("buildStrictRootPreciseDecision")
      && strictNavigationReadinessSource.includes("resolveStrictRootPreciseGate"),
    "preprocess runtime must stay split across controller, presentation controller, queue, precise snapshot sync, strict accuracy routing, and strict navigation readiness helpers, and visible current-file semantic-token/inactive-range commits must be staged through one presentation owner while incomplete current-file warmup can still escalate to a background strict-complete follow-up with deferred visible repaint until the follow-up commit is ready",
  );

  assert(
    preprocessControllerSource.includes("applyPersistedPreprocessCacheDisableSetting")
      && preprocessControllerSource.includes("syncPreprocessSnapshotCacheDebugModeToWorkers")
      && preprocessControllerSource.includes("clearPersistedSnapshots: false")
      && preprocessControllerSource.includes("persistDisablePersistedPreprocessCacheEnabled")
      && workerClientsSource.includes("worker-runtime-trace-sync")
      && workerClientsSource.includes("worker-preprocess-cache-debug-sync")
      && workerClientsSource.includes('request("setRuntimeTraceEnabled"')
      && workerClientsSource.includes("disablePersistedPreciseSnapshots")
      && runtimeTraceSource.includes("setRuntimeTraceEnabled(enabled: boolean)")
      && workerRouterSource.includes('case "setRuntimeTraceEnabled"')
      && preciseWorkerSource.includes('case "setRuntimeTraceEnabled"')
      && documentStoreControllerSource.includes("disablePersistedPreciseSnapshotsEnabled")
      && precisePreprocessRuntimeSource.includes("disablePersistedPreciseSnapshotsEnabled?: boolean"),
    "runtime debug controls must live-toggle runtime trace across main thread + both workers and propagate preprocess cache-disable state through the worker control plane",
  );

  assert(
    workerClientsSource.includes('return new Worker(new URL("../worker/ls-worker.ts", import.meta.url), { type: "module" });')
      && workerClientsSource.includes('return new Worker(new URL("../worker/precise-analysis-worker.ts", import.meta.url), {')
      && workerClientsSource.includes('type: "module",')
      && !workerClientsSource.includes("createWorkerUrl("),
    "worker clients must instantiate workers through direct static new URL(..., import.meta.url) expressions so build/preview emits bundled worker chunks instead of requesting source /worker/*.ts paths",
  );

  assert(
    symbolIndexLoaderCacheSource.includes("resolveDisableSymbolCacheEnabled")
      && symbolIndexLoaderCacheSource.includes("if (resolveDisableSymbolCacheEnabled()) return null;")
      && symbolIndexLoaderCheckpointSource.includes("resolveDisableSymbolCacheEnabled")
      && symbolIndexLoaderCheckpointSource.includes("if (resolveDisableSymbolCacheEnabled()) {")
      && projectSymbolHydrationControllerSource.includes("loadProjectSymbolsWithCache")
      && highlightControllerSource.includes("persistDisableSymbolCacheEnabled")
      && highlightControllerSource.includes("requestProjectSymbolHydration()"),
    "symbol cache debug disable must bypass cache/checkpoint reads and writes while forcing the next project-symbol hydration down the cold path",
  );

  assert(
    preprocessControllerSource.includes("initialStrictBackgroundWarmupScheduled")
      && preprocessControllerSource.includes("initial-active-file-strict-warmup-scheduled")
      && /initial-active-file-strict-warmup-scheduled[\s\S]*popupPolicy: "none"[\s\S]*demandCompleteness: "strict-complete"/.test(preprocessControllerSource)
      && /function scheduleCurrentFileStrictFollowupWarmup[\s\S]*popupPolicy: "none"[\s\S]*demandCompleteness: "strict-complete"/.test(preciseSnapshotSyncSource)
      && /function scheduleActiveFilePrecisePreparation[\s\S]*popupPolicy: "none"/.test(preprocessTaskQueueSource),
    "automatic current-file strict warmup, strict follow-up, and background precise preparation must continue running without surfacing blocking preprocess popup tasks",
  );

  assert(
    preprocessControllerSource.includes("state.lsClient.onDiagnostics((fileId, diagnostics) => {")
      && preprocessControllerSource.includes("deps.applyDiagnosticsForFile(state, fileId);")
      && !preprocessControllerSource.includes("inactive-ranges-refresh-deferred-for-current-followup")
      && !preprocessControllerSource.includes('traceRuntime("highlight", "inactive-ranges-refresh-deferred'),
    "diagnostics listeners must publish markers only; current-file inactive-range presentation refresh is owned by the presentation controller rather than diagnostics callbacks",
  );

  assert(
    accuracyRouterSource.includes("strict-root-precise-retry")
      && accuracyRouterSource.includes('const attemptPopupModes: Array<"immediate" | "auto"> = ["immediate", "auto"];')
      && accuracyRouterSource.includes('demandCompleteness: "strict-complete"'),
    "strict definition/reference root readiness must allow one immediate same-action retry after the first strict-complete warmup still reports not-ready",
  );

  assert(
    preprocessOverlayStateSource.includes("precise-ready-analysis-key-reconciled")
      && preprocessOverlayStateSource.includes('markPreciseAnalysisState(state, fileId, "precise-ready", analysisKey')
      && preprocessOverlayStateSource.includes("resolvePreciseDemandCompletenessState(state, fileId, analysisKey)")
      && preprocessOverlayStateSource.includes("activeIncludeTargetsState?.analysisKey === analysisKey"),
    "strict root readiness must reconcile a lagging precise-ready marker when the current analysis key already has finalized companion precise artifacts",
  );

  assertExcludesAll(
    preprocessOverlayStateSource,
    [
      "export function buildStrictRootPreciseDecision(",
      "export function isStrictRootPreciseReadyForFile(",
    ],
    "preprocess overlay state must stay focused on current-key precise state/overlay selectors instead of re-owning strict navigation policy",
  );

  assert(
    strictNavigationReadinessSource.includes("export function buildStrictRootPreciseDecision(")
      && strictNavigationReadinessSource.includes("resolveStrictRootPreciseGate")
      && strictNavigationReadinessSource.includes("resolveBridgeAmbiguitySafeQueryPlan")
      && strictNavigationReadinessSource.includes('reason: gate.bridgeVetoDetail || "bridge-warming"')
      && strictNavigationReadinessSource.includes('"bridge-warming" | "bridge-ambiguous"')
      && strictNavigationReadinessSource.includes('reason: "root-not-ready"')
      && strictNavigationReadinessSource.includes('reason: "bridge-ready"'),
    "strict root gate and bridge ambiguity safe-query policy must stay centralized behind strict-navigation-readiness helpers",
  );

  assert(
    strictNavigationControllerSource.includes("strict-navigation-not-ready-replay")
      && strictNavigationControllerSource.includes("STRICT_NAVIGATION_NOT_READY_REPLAY_DELAY_MS = 240")
      && strictNavigationControllerSource.includes('decision.meta.fallbackReason === "not-ready"')
      && strictNavigationControllerSource.includes("strict-navigation-safe-bridge-query")
      && strictNavigationControllerSource.includes('bridgeSafetyMode: "safe-under-bridge-ambiguity"')
      && strictNavigationControllerSource.includes("resolveBridgeAmbiguitySafeQueryPlan(state, fileId")
      && strictNavigationControllerSource.includes("resolveReferenceLocationsAtPosition")
      && !strictNavigationControllerSource.includes("isStrictRootPreciseReadyForFile(state, fileId, analysisKey)")
      && !strictNavigationControllerSource.includes("isStrictAnalysisBridgeReady(state, fileId)"),
    "strict definition/reference requests must allow one short delayed same-action replay while delegating bridge ambiguity fallback to one shared safe-query path",
  );

  assert(
    preprocessTaskQueueSource.includes("captureTaskDependency")
      && preprocessTaskQueueSource.includes("await dependency.promise;")
      && !preprocessTaskQueueSource.includes("state.preprocessTaskByKey.get(dependencyKey)"),
    "preprocess task dependencies must capture the enqueued promise directly so later same-key re-enqueue cannot deadlock a running task behind mutable task-key lookup",
  );

  assert(
    analysisContextBridgeSource.includes("refreshAnalysisBridgeState")
      && analysisContextBridgeSource.includes("resolveAnalysisBridgeOverlay")
      && analysisBridgeSettingsSource.includes("DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID")
      && analysisContextBridgeCandidatesSource.includes("collectRecursiveIncludeTargets")
      && analysisContextBridgeCandidatesSource.includes("collectBridgeIncludeChains")
      && analysisContextBridgeDeriveSource.includes("collectCommonShortestAutoBridgeSignatures")
      && analysisContextBridgeDeriveSource.includes("buildCollapsedCommonBridgeIncludeChains")
      && analysisContextBridgeDeriveSource.includes("extractBlockMacroBuckets"),
    "analysis bridge runtime must stay split across settings, candidate discovery, derive helpers, and the public facade",
  );

  assertSourceOrder(
    analysisContextBridgeDeriveSource,
    [
      "export function extractBlockMacros(source: string, block: ViewerV2BlockMapEntry): string[] {",
      "const macroBuckets = extractBlockMacroBuckets(source, block);",
      "...macroBuckets.definedMacros,",
      "...macroBuckets.helperDerivedMacros,",
    ],
    "analysis bridge active macros must be derived from real defines plus include_with_pragmas helpers only",
  );

  assertExcludesAll(
    analysisContextBridgeDeriveSource,
    [
      "...macroBuckets.variantKeywordMacros",
    ],
    "analysis bridge active macros must not include host-pass variant keywords",
  );

  assert(
    workbenchControllerSource.includes("createWorkbenchController")
      && workbenchPagesControllerSource.includes("createWorkbenchPagesController")
      && workbenchControllerSource.includes("primeRecentHistoryState: () => pages.primeRecentHistoryState()")
      && workbenchPagesControllerSource.includes("primeRecentHistoryState: () => session.primeRecentHistoryState()")
      && workbenchPagesSessionSource.includes("persistSessionSnapshot")
      && workbenchPagesSessionSource.includes("function primeRecentHistoryState(): boolean {")
      && workbenchPagesSessionSource.includes("applyGraphRecentHistorySnapshot(snapshot)")
      && workbenchPagesSessionSource.includes("writeReferenceGraphOverlaySettingsDataset(")
      && workbenchPagesSessionSource.includes("readReferenceGraphOverlaySettingsDataset(state.layout.graphRootEl)")
      && workbenchControllerSource.includes("persistSessionSnapshot: (pageId, options) => pages.persistSessionSnapshot(pageId, options)")
      && workbenchPagesControllerSource.includes("persistSessionSnapshot: (pageId, options) => session.persistSessionSnapshot(pageId, options)")
      && workbenchPagesControllerSource.includes("restoreRecentHistoryForCurrentPage")
      && workbenchPagesControllerSource.includes("clearRecentHistory")
      && workbenchPagesSessionSource.includes("let persistenceSuspended = false;")
      && workbenchPagesSessionSource.includes("function clearPersistedWorkbenchHistory(): void {")
      && workbenchPagesSessionSource.includes("clearWorkbenchRecentHistorySnapshot(state.manifest.versionDir);")
      && workbenchPagesSessionSource.includes("function readValidatedRecentHistorySnapshot(): WorkbenchRecentHistorySnapshotV1 | null {")
      && workbenchPagesSessionSource.includes("if (options?.resume) {")
      && workbenchPagesSessionSource.includes("if (persistenceSuspended) {")
      && workbenchPagesSessionSource.includes("persistRecentHistorySnapshotForCurrentState();")
      && workbenchPagesSessionSource.includes("safeSessionStorageRemove(key);")
      && workbenchPagesSessionSource.includes("state.activeHelpDocId = snapshot.activeHelpDocId;")
      && workbenchPagesSessionSource.includes("state.indexQuery = snapshot.indexQuery;")
      && workbenchPagesSessionSource.includes("state.indexKindFilter = snapshot.indexKindFilter || \"all\";")
      && workbenchPagesSessionSource.includes("persistenceSuspended = true;")
      && workbenchPagesActionsSource.includes("deps.session.persistSessionSnapshot(undefined, { resume: true });")
      && !workbenchPagesActionsSource.includes("state.graphSelectedFileId = fileId;")
      && workbenchPagesActionsSource.includes("if (deps.session.isGraphPageActive()) {")
      && workbenchPagesSurfaceSource.includes("deps.session.persistSessionSnapshot(undefined, { resume: true });")
      && workbenchPagesSurfaceSource.includes("const isGraphPage = deps.session.isGraphPageActive();")
      && workbenchPagesSurfaceSource.includes("state.layout.exportButtonEl.disabled = isGraphPage;")
      && workbenchPagesSurfaceSource.includes('"files.mode.graph.exportDisabledTitle"')
      && !workbenchPagesSurfaceSource.includes("|| state.documentState.currentFileId")
      && workbenchPagesSurfaceSource.includes("|| resolveGraphRootDatasetFileId()")
      && !workbenchPagesSurfaceSource.includes("|| state.root.dataset.fileId")
      && workspaceRuntimeSyncSource.includes("deps.persistSessionSnapshot(undefined, { resume: true });")
      && startupFlowSource.includes("workbenchController.primeRecentHistoryState();")
      && startupFlowSource.includes("workbenchController.restoreRecentHistoryForCurrentPage();")
      && startupFlowSource.includes('const datasetInitialFileId = decodeFileIdDatasetValue(state.root.dataset.fileId || "").trim();')
      && startupFlowSource.includes('const hasDatasetInitialFileRequest = state.root.dataset.initialAutoOpen === "true"')
      && startupFlowSource.includes("&& state.documentState.filesById.has(datasetInitialFileId);")
      && startupFlowSource.includes("function decodeFileIdDatasetValue(value: string): string {")
      && startupFlowSource.includes("workbenchController.syncActiveFileQueryParam(datasetInitialFileId);")
      && startupFlowSource.includes("const hasExplicitDeepLinkLocation =")
      && startupFlowSource.includes("|| !!routing.deepLinkHelpDocId")
      && startupFlowSource.includes("|| hasDatasetInitialFileRequest;")
      && startupFlowSource.includes("const routeInitialFileId = preferredValidFileId")
      && startupFlowSource.includes("|| (hasDatasetInitialFileRequest ? datasetInitialFileId : null);")
      && startupFlowSource.includes("? (routeInitialFileId || preferredTabFileId || resolveInitialFileId(null))")
      && highlightControllerSource.includes("clearRecentHistoryFromUi")
      && highlightControllerSource.includes("deps.clearRecentHistory();")
      && highlightControllerSource.includes('"status.highlightSettings.recentHistory.cleared"')
      && layoutMarkupSource.includes("data-svv2-highlight-settings-clear-recent-history")
      && i18nEnSource.includes('"layout.highlightSettings.recentHistory.title"')
      && i18nEnSource.includes('"status.highlightSettings.recentHistory.cleared"')
      && i18nEnSource.includes('"files.mode.graph.exportDisabledTitle"')
      && recentHistoryStorageSource.includes('const WORKBENCH_RECENT_HISTORY_STORAGE_KEY_PREFIX = "shader-viewer-v2.workbench-recent-history.v1"')
      && recentHistoryStorageSource.includes("export function buildWorkbenchRecentHistorySnapshot(")
      && recentHistoryStorageSource.includes("export function parseWorkbenchRecentHistorySnapshot(")
      && recentHistoryStorageSource.includes("graphOverlaySettings: ReferenceGraphOverlaySettingsSnapshot | null;")
      && recentHistoryStorageSource.includes("parseReferenceGraphOverlaySettingsValue(parsed.graphOverlaySettings)")
      && recentHistoryStorageSource.includes("parseWorkbenchSessionSnapshotValue(rawEditorSnapshots.code, \"code\")")
      && recentHistoryStorageSource.includes("parseWorkbenchSessionSnapshotValue(rawEditorSnapshots.edit, \"edit\")")
      && referenceGraphSource.includes("readReferenceGraphOverlaySettingsDataset(root)")
      && referenceGraphSource.includes("syncReferenceGraphPersistedDatasetState(state);")
      && referenceGraphControlsSource.includes("syncReferenceGraphPersistedDatasetState(state);")
      && referenceGraphInteractionsSource.includes("syncReferenceGraphPersistedDatasetState(state);")
      && referenceGraphPersistedStateSource.includes("OVERLAY_SETTINGS_DATASET_KEY = \"rgOverlaySettings\"")
      && referenceGraphPersistedStateSource.includes("root.dataset.fileId = state.selectedRootId;")
      && referenceGraphPersistedStateSource.includes("writeReferenceGraphOverlaySettingsDataset(")
      && workbenchPagesSurfaceSource.includes("renderIndexPage")
      && workbenchPagesActionsSource.includes("buildShareUrl")
      && workspaceDialogControllerSource.includes("createWorkspaceDialogController")
      && workspaceDialogControllerSource.includes("openInput(")
      && workspaceDialogControllerSource.includes("openSelect(")
      && workspaceDialogControllerSource.includes("openConfirm(")
      && workspaceDialogControllerSource.includes("openAlert(")
      && workspaceFilePromptsSource.includes("promptWorkspaceTextInput")
      && workspaceFilePromptsSource.includes("confirmWorkspaceDanger")
      && workspaceFilePromptsSource.includes("promptWorkspaceFileNameWithTemplate")
      && workspaceFilePromptsSource.includes("promptWorkspaceImportExtensions")
      && workspaceRuntimeControllerSource.includes("createWorkspaceRuntimeController")
      && workspaceRuntimeControllerSource.includes("confirmWorkspaceDanger({")
      && workspaceRuntimeSelectionContextSource.includes("renderWorkspaceFilesPanel")
      && workspaceRuntimeSyncSource.includes("syncVirtualWorkspaceRuntime")
      && workspaceRuntimeSyncSource.includes("await deps.refreshWorkspaceIncludeGraph();")
      && workspaceRuntimeTransferSource.includes("importWorkspaceZip")
      && workspaceRuntimeTransferSource.includes("promptWorkspaceImportExtensionsCore(")
      && workspaceRuntimeTransferSource.includes("deps.dialogApi")
      && workspaceRuntimeTransferSource.includes("await deps.refreshWorkspaceIncludeGraph(state);")
      && workspaceRuntimeMutationsSource.includes("runWorkspaceContextAction")
      && workspaceRuntimeMutationsSource.includes("promptWorkspaceFileNameWithTemplateCore(")
      && workspaceRuntimeMutationsSource.includes("listWorkspaceFileTemplates()")
      && workspaceRuntimeMutationsSource.includes("buildWorkspaceFileTemplate(input.fileName, input.templateId)")
      && workspaceRuntimeMutationsSource.includes("promptWorkspaceTextInput({")
      && workspaceRuntimeMutationsSource.includes("confirmWorkspaceDanger({")
      && virtualWorkspaceStateSource.includes('resolveUniqueFilePath(state, parent, baseName, "create")')
      && workspaceFileTemplatesSource.includes('"LightMode" = "UniversalForwardOnly"')
      && workspaceFileTemplatesSource.includes('"LightMode" = "DepthNormalsOnly"')
      && workspaceFileTemplatesSource.includes("#pragma multi_compile _ _CLUSTER_LIGHT_LOOP")
      && workspaceFileTemplatesSource.includes("GetMainLight(TransformWorldToShadowCoord(surface.positionWS))")
      && workspaceFileTemplatesSource.includes("SHADERGRAPH_PREVIEW")
      && workspaceFileTemplatesSource.includes("hlsl-shadergraph-custom-function")
      && workspaceFileTemplatesSource.includes("#pragma fragment StarterMetaFragment")
      && !workspaceRuntimeControllerSource.includes("window.confirm(")
      && !workspaceRuntimeTransferSource.includes("window.prompt(")
      && !workspaceRuntimeTransferSource.includes("window.confirm(")
      && !workspaceRuntimeTransferSource.includes("window.alert(")
      && !workspaceRuntimeMutationsSource.includes("window.prompt(")
      && !workspaceRuntimeMutationsSource.includes("window.confirm(")
      && !workspaceRuntimeMutationsSource.includes("window.alert(")
      && !bootstrapSource.includes("function renderIndexPage(")
      && !bootstrapSource.includes("function syncVirtualWorkspaceRuntime("),
    "bootstrap must keep workbench and workspace orchestration behind extracted controllers, recent-history preservation must flow through the shared workbench session controller with explicit resume-after-clear semantics and mismatch-triggered cache evaporation, graph state must stay independent from ordinary editor file opens, graph root plus overlay settings must round-trip through the graph-root dataset and recent-history snapshot, startup must prime that independent graph state even when the current page has an explicit deep link, shader-file entry routes must count as explicit startup requests, graph page export must stay explicitly disabled in both toolbar state and click handling, workspace mutations that change the virtual file set/path must refresh the include graph before open/diagnostics/highlighting continue, duplicate create collisions must auto-suffix via the virtual workspace state helper, and workspace starter templates must stay on the Unity 6 / URP 17.5 baseline with an explicit shader-graph custom-function HLSL option instead of native browser prompt/confirm/alert APIs or deprecated shader keywords",
  );

  assert(
    editorDocumentControllerSource.includes("createEditorDocumentController")
      && editorDocumentControllerSource.includes("syncDocumentToWorkerTarget")
      && editorDocumentControllerSource.includes("await deps.highlight.handleActiveFileChanged(fileId, {")
      && editorDocumentControllerSource.includes("deps.highlight.detachVisiblePresentationOwner();")
      && !editorDocumentControllerSource.includes("await deps.highlight.refreshInactiveRangesForActiveFile();")
      && documentSourceControllerSource.includes("createDocumentSourceController")
      && documentSourceControllerSource.includes("resolveVirtualFilePayloadSource")
      && documentSourceControllerSource.includes("getLiveModelForFile(state, file.fileId)")
      && documentSourceControllerSource.includes("safeSessionStorageGet(state.documentState.sessionStoragePrefix + file.fileId)")
      && documentSourceControllerSource.includes('reason: "live-model"')
      && documentSourceControllerSource.includes('reason: "session"')
      && documentSourceControllerSource.includes('reason: "workspace-state"')
      && documentSourceControllerSource.includes('traceRuntime("document", "virtual-payload-source"')
      && modelLifecycleControllerSource.includes("createModelLifecycleController")
      && !modelLifecycleControllerSource.includes("handleActiveFileChanged(")
      && !modelLifecycleControllerSource.includes("refreshInactiveRangesForActiveFile(")
      && monacoRegistrationControllerSource.includes("createMonacoRegistrationController")
      && modelRegistrySource.includes("getLiveModelForFile")
      && modelRegistrySource.includes("trackModelForFile")
      && !bootstrapSource.includes("function openFile(")
      && !bootstrapSource.includes("function registerProviders("),
    "bootstrap must keep document-source, model lifecycle, editor flow, and Monaco registration behind extracted controllers; virtual workspace payload reads must prefer live Monaco source over session or persisted workspace state, and only the openFile path may activate visible current-file highlight presentation",
  );

  assert(
    monacoProviderRegistrySource.includes("consumePreparedVisibleSemanticTokens")
      && monacoProviderRegistrySource.includes("semantic-tokens-provider-prepared")
      && monacoProviderRegistrySource.includes("semantic-provider-await-visible")
      && monacoProviderRegistrySource.includes("semantic-provider-direct-request")
      && monacoProviderRegistrySource.includes("awaitVisibleSemanticTokensForCurrentFile")
      && monacoProviderRegistrySource.includes("state.documentState.currentFileId === fileId")
      && preprocessPresentationControllerSource.includes("beginVisiblePresentationEpochState")
      && preprocessPresentationControllerSource.includes("markVisiblePresentationDeferredState")
      && preprocessPresentationControllerSource.includes("resolveVisibleSemanticRequestEnvironment")
      && preprocessPresentationControllerSource.includes("visible-semantic-request-start")
      && preprocessPresentationControllerSource.includes("visible-semantic-request-reuse")
      && preprocessPresentationControllerSource.includes("visible-semantic-request-upgrade")
      && preprocessPresentationControllerSource.includes("visible-semantic-request-drop-stale")
      && preprocessPresentationControllerSource.includes("detachVisiblePresentationOwner")
      && preprocessPresentationControllerSource.includes("visible-owner-detached")
      && preprocessPresentationControllerSource.includes("visible-owner-detached-settled-request")
      && preprocessPresentationControllerSource.includes("background-semantic-continuation-start")
      && preprocessPresentationControllerSource.includes("background-semantic-continuation-complete")
      && preprocessPresentationControllerSource.includes("background-semantic-continuation-drop-stale")
      && preprocessPresentationControllerSource.includes("popup-task-demote-background")
      && preprocessPresentationControllerSource.includes("createVisibleSemanticTokenRequestState(")
      && preprocessPresentationControllerSource.includes("getVisibleSemanticRequestMismatchReason(")
      && preprocessPresentationControllerSource.includes("upgradeVisibleSemanticTokenRequestToCommitVisible(")
      && preprocessPresentationControllerSource.includes("settleVisibleSemanticTokenRequest(state, requestState)")
      && preprocessPresentationControllerSource.includes("rebindVisibleSemanticTokenRequestIdentity(")
      && preprocessPresentationControllerSource.includes("isVisibleSemanticTokenRequestSettled(")
      && preprocessPresentationControllerSource.includes("setVisibleConvergenceStage(")
      && preprocessPresentationControllerSource.includes("resolveVisibleConvergenceStageDetail(")
      && preprocessPresentationControllerSource.includes('"visible-presentation-commit"')
      && preprocessPresentationControllerSource.includes('"semantic-tokens"')
      && preprocessPresentationControllerSource.includes('"inactive-ranges"')
      && preprocessPresentationControllerSource.includes('"semantic-ready"')
      && preprocessPresentationStateSource.includes("export function beginVisiblePresentationEpochState")
      && preprocessPresentationStateSource.includes("export function createVisibleSemanticTokenRequestState")
      && preprocessPresentationStateSource.includes("export function clearVisibleSemanticTokenRequestStateIf")
      && preprocessPresentationStateSource.includes("export function getVisibleSemanticRequestMismatchReason")
      && preprocessPresentationStateSource.includes("export function upgradeVisibleSemanticTokenRequestToCommitVisible")
      && preprocessPresentationStateSource.includes("export function settleVisibleSemanticTokenRequest")
      && preprocessPresentationStateSource.includes("export function moveVisibleSemanticRequestToBackground")
      && preprocessPresentationStateSource.includes("export function consumeReusableBackgroundSemanticRequest")
      && preprocessPresentationStateSource.includes("export function rebindVisibleSemanticTokenRequestIdentity")
      && preprocessPresentationStateSource.includes("export function consumePreparedVisibleSemanticTokens")
      && preprocessPresentationStateSource.includes('return requestState?.lifecycle === "settled";')
      && preprocessPresentationStateSource.includes('requestState.lifecycle = "settled";')
      && preprocessPresentationStateSource.includes("prepared.semanticEnvironmentSignature !== getCurrentSemanticEnvironment(state, fileId).key")
      && preprocessPresentationControllerSource.includes('requestKey = `semantic-tokens:${params.fileId}`')
      && preprocessPresentationStateSource.includes("state.preparedVisiblePreprocessPresentation = null;")
      && preprocessPresentationControllerSource.includes("semanticEnvironmentSignature: semanticEnvironment.key")
      && preprocessPresentationControllerSource.includes("getStableSemanticEnvironment(state, params.fileId)")
      && visibleConvergenceStageSource.includes("export function setVisibleConvergenceStage(")
      && visibleConvergenceStageSource.includes("export function clearVisibleConvergenceStage(")
      && visibleConvergenceStageSource.includes("export function clearVisibleConvergenceStageForFile(")
      && visibleConvergenceStageSource.includes("export function resolveVisibleConvergenceStageDetail(")
      && visibleConvergenceStageSource.includes('"precise-root-ready"')
      && visibleConvergenceStageSource.includes('"strict-root-ready"')
      && runtimeStateTypesSource.includes("export type VisibleConvergenceStageId =")
      && runtimeStateTypesSource.includes("visibleConvergenceStageState: VisibleConvergenceStageState | null;")
      && preciseSnapshotSyncSource.includes("callbacks.setVisibleConvergenceStage(")
      && preprocessTaskQueueSource.includes("resolveVisibleConvergenceStageDetail(")
      && preprocessTaskQueueSource.includes("stageDetail || visibleConvergenceDetail ||")
      && i18nEnSource.includes('"loading.popup.visibleConvergenceStage.semanticReady"')
      && !monacoProviderRegistrySource.includes("state.preparedVisiblePreprocessPresentation = null;")
      && !monacoProviderRegistrySource.includes("visible-semantic-tokens:")
      && !preprocessPresentationControllerSource.includes("visible-semantic-tokens:")
      && !preprocessPresentationControllerSource.includes("function resolveVisibleSemanticRequestMismatchReason(")
      && !preprocessPresentationControllerSource.includes("projectConfigEpoch: state.projectConfigEpoch"),
    "current visible-file semantic tokens must stay behind shared preprocess-presentation-state helpers and a single presentation-owned semantic request lane, with provider consumption and staged commit keyed by semantic-environment signatures instead of a separate visible-semantic request key or coarse project-config epochs; visible convergence stage detail must stay on the same presentation-owned state, feed the existing popup cards, and clear on file-switch detachment instead of creating a second popup ownership model",
  );

  assert(
    semanticEnvironmentSource.includes("buildProjectSymbolSnapshotId")
      && semanticEnvironmentSource.includes("loaded.buildVersion")
      && semanticEnvironmentSource.includes("loaded.versionDir")
      && projectSymbolHydrationControllerSource.includes("snapshotId = buildProjectSymbolSnapshotId(loaded)")
      && bootstrapSource.includes("state.semanticWorkerConfigInFlight = true;")
      && bootstrapSource.includes("projectSnapshotId,")
      && lsProtocolSource.includes("projectSnapshotId?: string | null;")
      && workerTypesSource.includes("projectSnapshotId?: string | null;")
      && diagnosticsControllerSource.includes("projectSnapshotId: string | null;")
      && diagnosticsControllerSource.includes("entry.projectSnapshotId === store.getProjectSnapshotId()")
      && diagnosticsControllerSource.includes("projectSnapshotId: store.getProjectSnapshotId()")
      && symbolIndexLoaderSharedSource.includes("buildVersion: string;")
      && symbolIndexLoaderSharedSource.includes("versionDir: string;")
      && !diagnosticsControllerSource.includes("diagnosticsProjectRevision")
      && !interactiveRequestExecutorSource?.includes?.("projectConfigEpoch")
      && !interactiveProgressiveSessionSource.includes("projectConfigEpoch"),
    "installed project snapshots must flow through semantic-environment, worker configureProject payloads, and diagnostics freshness; snapshot identity should follow the installed build identity instead of count-only fingerprints, and semantic/interactive invalidation must stay off coarse project-config epochs",
  );

  assert(
    intellisenseContextSource.includes("store.getProjectSnapshotId()")
      && intellisenseContextSource.includes("store.getIncludeGraphRevision()")
      && intellisenseContextSource.includes("normalizeMacroTokenList(store.getExternalMacros())")
      && !intellisenseContextSource.includes("`project:${store.getProjectRevision()}`"),
    "reachable intellisense caches must key off installed project snapshots and include-graph revisions, keeping external-macro invalidation only where macro name sets actually depend on it instead of using a coarse project-revision key",
  );

  assert(
    projectSymbolHydrationControllerSource.includes("projectSymbolRefreshFailed")
      && projectSymbolHydrationControllerSource.includes("projectSymbolLastFailureKind")
      && projectSymbolHydrationControllerSource.includes("servedTreeMismatch")
      && bootstrapSource.includes('getViewerV2Text(nextState.locale, "loading.popup.projectDetail")')
      && i18nEnSource.includes('"loading.popup.projectDetail"')
      && symbolIndexLoaderSource.includes("loadProjectSymbolsWithCache")
      && symbolIndexLoaderSharedSource.includes("servedTreeMismatch")
      && symbolIndexLoaderCheckpointSource.includes("checkpoint")
      && symbolIndexLoaderCacheSource.includes("caches.open")
      && symbolIndexLoaderTransportSource.includes("fetch"),
    "project symbol hydration must stay split across controller plus loader shared/checkpoint/cache/transport helpers, and the popup contract must describe the semantic-highlighting accuracy upgrade path explicitly",
  );

  assertSourceOrder(
    startupFlowSource,
    [
      "await initializeWorkers();",
      "workbenchController.registerVirtualWorkspaceFiles();",
      "highlightController.registerWorkerListeners();",
      "await configureEmptyProjectState();",
      "await registerRuntime();",
      "scheduleProjectSymbolHydration();",
    ],
    "startup flow must keep worker init, restore, registration, and hydration in the documented order",
  );

  assert(
    !monacoRegistrationControllerSource.includes("state.modelState.")
      && !preprocessControllerSource.includes("state.modelState.")
      && !editorDocumentControllerSource.includes("state.modelState.")
      && !workspaceRuntimeSyncSource.includes("state.modelState."),
    "only runtime-state, model-registry, and model-lifecycle should touch state.modelState directly",
  );

  assert(
    runtimeTraceSource.includes("shader-viewer-v2.debug.runtimeTrace.v1")
      && runtimeTraceSource.includes("svv2Trace")
      && runtimeTraceSource.includes("__SVV2_RUNTIME_TRACE_EVENTS__")
      && runtimeTraceSource.includes("traceRuntime("),
    "runtime tracing must stay behind the shared runtime-trace wrapper",
  );

  assert(
    loadingStatusSource.includes("export type ViewerV2LoadingPopupPresetId =")
      && loadingStatusSource.includes("export function upsertLoadingPopupTask(")
      && loadingStatusSource.includes("export function removeLoadingPopupTask(")
      && loadingStatusSource.includes("export function listLoadingPopupTaskIds(")
      && loadingStatusSource.includes("shader-viewer-v2-loading-card")
      && loadingStatusSource.includes("shader-viewer-v2-loading-title")
      && loadingStatusSource.includes("shader-viewer-v2-loading-detail")
      && loadingStatusSource.includes("shader-viewer-v2-loading-meta")
      && preprocessTaskQueueSource.includes("upsertLoadingPopupTask(")
      && preprocessTaskQueueSource.includes("listLoadingPopupTaskIds(")
      && preprocessControllerSource.includes("upsertLoadingPopupTask(")
      && bootstrapSource.includes("PROJECT_SYMBOL_HYDRATION_POPUP_TASK_ID")
      && bootstrapSource.includes("upsertLoadingPopupTask("),
    "loading popup runtime must stay preset-backed and task-pooled so async background work can stack without a single owner card serializing all popup state, while keeping the structured VS-dark card hierarchy intact",
  );

  assert(
    highlightProgressSource.includes("setHighlightAnalysisProgressStage(")
      && highlightProgressSource.includes("stageId: reporter.stageId")
      && precisePreprocessRuntimeSource.includes('setStage(stageId: LSHighlightAnalysisProgressStageId): void;')
      && precisePreprocessRuntimeSource.includes('params.progressReporter?.setStage("scan-reachable-source");')
      && precisePreprocessRuntimeSource.includes('params.progressReporter?.setStage("compute-composite");')
      && precisePreprocessRuntimeSource.includes('params.progressReporter?.setStage("write-persisted-cache");')
      && preprocessControllerSource.includes("highlightAnalysisProgressByToken")
      && preprocessControllerSource.includes("resolveHighlightAnalysisStageDetail(")
      && preprocessControllerSource.includes("taskQueue.syncQueuedPreprocessTaskPopup();")
      && preprocessTaskQueueSource.includes("createPreprocessTaskProgressToken(")
      && preprocessTaskQueueSource.includes("state.highlightAnalysisProgressByToken.get(task.progressToken)")
      && i18nEnSource.includes('"loading.popup.highlightAnalysisStage.computeComposite"'),
    "highlight-analysis progress must carry throttled stage-aware updates from worker preprocess runtime into both explicit busy popups and queued current-file preprocess popup cards",
  );

  assert(
    workerSource.includes("createDocumentStoreController")
      && workerSource.includes("createDiagnosticsController")
      && workerRouterSource.includes("createLsWorkerRouter")
      && documentStoreControllerSource.includes("applyPrecisePreprocessSnapshot")
      && diagnosticsControllerSource.includes("function publishDiagnostics("),
    "interactive worker must stay split across composition root, router, document store, and diagnostics controller",
  );

  assert(
    preciseWorkerSource.includes("toPreciseProgressReporter")
      && preciseWorkerSource.includes("shouldIgnoreIncomingDocument")
      && highlightProgressSource.includes("createHighlightAnalysisProgressReporter")
      && highlightProgressSource.includes("toPreciseProgressReporter")
      && workerDocumentSharedSource.includes("normalizeWorkerDocumentSource")
      && workerDocumentSharedSource.includes("shouldIgnoreIncomingDocument"),
    "interactive and precise workers must keep shared control-plane helpers for progress and document rules",
  );

  assert(
    parserSource.includes("parseHlslWithFallback")
      && parserSource.includes("scanTopLevelConstructs")
      && parserSharedSource.includes("makeRange")
      && parserSharedSource.includes("normalizeSymbolTypeName")
      && parserSignaturesSource.includes("parseFunction(")
      && parserDeclarationsSource.includes("parseVariableDeclarationAtLine")
      && parserUsageSource.includes("resolveCallUsageSymbol"),
    "HLSL parser must stay split across shared, signature, declaration, and usage helper modules",
  );

  assert(
    preprocessSource.includes("preprocessHlslSourceComposite")
      && preprocessSource.includes("preprocessHlslSourceCompositeWithMetadata")
      && directiveProgramCacheSource.includes("clearLocalDirectiveProgramCache")
      && defineTableSource.includes("createInitialDefineState")
      && directiveEvaluatorSource.includes("evaluateDirectiveProgram")
      && precisePreprocessRuntimeSource.includes("reachable-source-fingerprint")
      && reachableFingerprintSource.includes("buildReachableSourceFingerprintResult"),
    "preprocess runtime must stay split across directive cache, define-table, evaluator, and reachable fingerprint helpers",
  );

  assert(
    directiveEvaluatorSource.includes("collectReferencedMacroNames")
      && directiveEvaluatorSource.includes("isIncludeSensitiveUnknownConditional")
      && directiveEvaluatorSource.includes("resolveConditionalBranchState")
      && directiveEvaluatorSource.includes("activeEarlierIncludeCount")
      && directiveEvaluatorSource.includes('if (branchState === "unknown")')
      && documentStoreControllerSource.includes("applyPrecisePreprocessSnapshot")
      && hoverResolverSource.includes("symbol.branchState !== \"active\"")
      && diagnosticsControllerSource.includes("inactiveLines")
      && diagnosticsSharedSource.includes('engine.lineBranchState(lineNo) === "inactive"')
      && semanticTokenResolverSource.includes('engine.lineBranchState(line) === "inactive"')
      && symbolVisibilitySource.includes('return symbol.branchState !== "inactive";'),
    "fast preprocess must be allowed to emit include-sensitive unknown branch truth while downstream consumers continue to special-case only inactive and leave bridge semantics out of ordinary include-derived truth",
  );

  assert(
    requestContextSource.includes("get mergedSemanticContext()")
      && requestContextSource.includes("buildMergedSemanticContext({")
      && mergedSemanticContextSource.includes("export function buildMergedSemanticContext")
      && mergedSemanticContextSource.includes("store.getExternalMacros()")
      && mergedSemanticContextSource.includes("analysisOverlay?.extraMacros")
      && intellisenseContextSource.includes("collectReachableTypeNameBuckets")
      && intellisenseContextSource.includes("collectReachableMacroNameSet")
      && diagnosticsProviderSource.includes("mergedSemanticContext")
      && semanticTokenResolverSource.includes("mergedSemanticContext"),
    "semantic tokens and diagnostics must consume one merged type/macro truth assembled through a shared semantic-context helper instead of drifting apart or re-inlining overlay/direct-macro merging rules",
  );

  assert(
    viewerTypesSource.includes("export type ViewerV2CompletionItemLabelDetails = {")
      && viewerTypesSource.includes("labelDetails?: ViewerV2CompletionItemLabelDetails;")
      && completionResolverSource.includes('labelDetails: {')
      && completionResolverSource.includes('description: "member"')
      && interactiveQuerySessionSource.includes("const normalizedMemberName = String(memberName || \"\").trim();")
      && interactiveQuerySessionSource.includes("&& (!normalizedMemberName || symbol.name === normalizedMemberName)")
      && progressiveInteractionControllerSource.includes("label: item.labelDetails")
      && progressiveInteractionControllerSource.includes("description: item.labelDetails.description")
      && completionResolverSource.includes('documentation: `domain=member`'),
    "member-access completions must stay on a dedicated member-only branch, allow empty-prefix `value.` member lists, and surface an explicit member marker through the completion item contract",
  );

  assertSourceOrder(
    completionResolverSource,
    [
      'if (context.kind === "MemberAccess" && context.memberExpression) {',
      'await control?.yieldCheckpoint("completion:member-access");',
      "return collectMemberCandidates(engine, context.memberExpression, context.activePrefix, position.line, position.col);",
      'if (context.kind === "TypePos") {',
    ],
    "member-access completion must early-return before generic type/value completion pools are considered",
  );

  assert(
    interactiveQuerySessionSource.includes("resolvePrimaryTargetAtPosition")
      && interactiveQuerySessionSource.includes('"default" | "safe-under-bridge-ambiguity"')
      && interactiveQuerySessionSource.includes("querySafetyMode")
      && symbolVisibilitySource.includes("getSymbolVisibilityProvenance")
      && symbolVisibilitySource.includes("isSymbolSafeUnderBridgeAmbiguity")
      && hoverResolverSource.includes("resolvePrimaryTargetAtPosition")
      && definitionResolverSource.includes("resolvePrimaryTargetAtPosition")
      && referenceResolverSource.includes("resolvePrimaryTargetAtPosition")
      && semanticTokenResolverSource.includes("applyResolvedTypeTokens")
      && semanticTokenResolverSource.includes("createSemanticTokenClassificationSession(engine)")
      && semanticTokenClassificationSessionSource.includes("engine.resolveIdentifierQueryFacts(")
      && interactiveQuerySessionSource.includes("resolveBindingAtLine")
      && interactiveQuerySessionSource.includes("resolveVisibleIdentifierCandidatesAtLine")
      && semanticTokenClassificationSessionSource.includes("facts.getPrimaryTarget()")
      && semanticTokenClassificationSessionSource.includes("facts.getIdentifierCandidates()")
      && semanticTokenClassificationSessionSource.includes("facts.getCallResolution()")
      && semanticTokenClassificationSessionSource.includes("engine.resolveBindingAtLine(")
      && semanticTokenClassificationSessionSource.includes("engine.resolveVisibleIdentifierCandidatesAtLine(")
      && semanticTokenClassificationSessionSource.includes("resolveIdentifierBinding(")
      && semanticTokenClassificationSessionSource.includes("primeFacts(tokens")
      && semanticTokenScannerSource.includes("typePositionCandidate:")
      && semanticTokenScannerSource.includes("memberAccessCandidate:")
      && contextHeuristicsSource.includes("export function isLikelyTypePositionContext(")
      && semanticTokenClassificationSource.includes("shouldAttemptResolvedTypeClassification")
      && semanticTokenClassificationSource.includes("classifyResolvedTypeTarget")
      && semanticTokenClassificationSource.includes("classifyDirectiveMacroToken")
      && semanticTokenClassificationSource.includes("classifyBindingFallbackToken")
      && definitionResolverSource.includes('querySafetyMode: options?.bridgeSafetyMode === "safe-under-bridge-ambiguity"')
      && referenceResolverSource.includes('querySafetyMode: options?.bridgeSafetyMode === "safe-under-bridge-ambiguity"')
      && semanticTokenResolverSource.includes('phase: "scan-ready"')
      && semanticTokenResolverSource.includes('phase: "cheap-classification-ready"')
      && semanticTokenResolverSource.includes('phase: "expensive-facts-ready"')
      && semanticTokenResolverSource.includes('phase: "expensive-type-ready"')
      && semanticTokenResolverSource.includes('phase: "expensive-binding-ready"')
      && semanticTokenResolverSource.includes('phase: "expensive-classification-ready"')
      && semanticTokenResolverSource.includes('phase: "finalize-ready"')
      && semanticTokenResolverSource.includes('yieldCheckpoint("semantic-tokens:semantic-scan-ready")')
      && semanticTokenResolverSource.includes('yieldCheckpoint("semantic-tokens:cheap-classification-ready")')
      && semanticTokenResolverSource.includes('yieldCheckpoint("semantic-tokens:semantic-expensive-facts-ready")')
      && semanticTokenResolverSource.includes('yieldCheckpoint("semantic-tokens:semantic-expensive-type-ready")')
      && semanticTokenResolverSource.includes('yieldCheckpoint("semantic-tokens:semantic-expensive-binding-ready")')
      && semanticTokenResolverSource.includes('yieldCheckpoint("semantic-tokens:semantic-expensive-classification-ready")')
      && semanticTokenResolverSource.includes('yieldCheckpoint("semantic-tokens:finalize-ready")')
      && !hoverResolverSource.includes("sortHoverFallbackCandidates")
      && !referenceResolverSource.includes("resolveIdentifierCandidates(position, wordInfo?.word)[0]")
      && !semanticTokenResolverSource.includes("safe-under-bridge-ambiguity")
      && !semanticTokenResolverSource.includes("strict-navigation-readiness"),
    "hover, definition, references, and type-position semantic tokens must keep using one shared primary-target selection path while semantic tokens stay off the strict bridge-navigation orchestration path and use request-local classification-session caching, shared identifier-query facts reuse, ordinary line+name binding/candidate helpers, and explicit phase checkpoints",
  );

  assert(
    generatorSource.includes("loadBootstrapFilePayloadPlans(")
      && generatorSource.includes("loadBootstrapDomainSymbols(")
      && generatorSource.includes("loadBootstrapTableEntries({")
      && generatorSource.includes("rebuildIncludeGraph(filePayloadPlans)")
      && generatorSource.includes('from "./_lib/viewer-v2-bootstrap-inputs.mjs"')
      && generatorSource.includes('from "./_lib/viewer-v2-generator-publish.mjs"')
      && generatorBootstrapInputsSource.includes("export async function loadBootstrapFilePayloadPlans")
      && generatorBootstrapInputsSource.includes("export function rebuildIncludeGraph")
      && generatorBootstrapInputsSource.includes("export async function loadBootstrapDomainSymbols")
      && generatorBootstrapInputsSource.includes("export async function loadBootstrapTableEntries")
      && generatorPublishSource.includes("export function buildStableViewerV2PublishPaths")
      && generatorPublishSource.includes("export async function publishStableViewerV2Root")
      && generatorSource.includes("refusing to publish empty viewer-v2 manifest")
      && languageCatalogGeneratorSource.includes("outputRoot")
      && cleanDeployGeneratorCheckSource.includes('viewer-v2", "builds')
      && cleanDeployGeneratorCheckSource.includes("verifyVersion(tempGeneratedRoot, versionDir)")
      && cleanDeployGeneratorCheckSource.includes("synthetic clean-deploy manifest is empty"),
    "viewer-v2 generation must rebuild from flat bootstrap payloads, refuse empty manifest publish, and keep a synthetic clean-deploy regression check",
  );

  assertExcludesAll(
    generatorSource,
    [
      "for (const file of sourceManifest.files || [])",
      "includeGraph: Array.isArray(sourceManifest.includeGraph) ? sourceManifest.includeGraph : []",
    ],
    "viewer-v2 generator must not depend on live manifest files/includeGraph as the sole regeneration source",
  );

  assert(
    queryEngineSource.includes("createInteractiveQuerySession")
      && interactiveQuerySessionSource.includes("resolveCallAtIdentifier")
      && interactiveQuerySessionSource.includes("resolvePrimaryTargetAtPosition")
      && interactiveQuerySessionSource.includes("sortOverloads"),
    "query-engine must keep overload-aware callsite ranking on one shared path",
  );

  assert(
    macroControlsSource.includes('DEFAULT_HIGHLIGHT_MACRO_PRESET_ID = "lit-default"')
      && macroControlsSource.includes("shader-viewer-v2.highlight.externalMacros.v1")
      && macroControlsSource.includes("INSTANCING_ON")
      && macroControlsSource.includes("_REFLECTION_PROBE_ATLAS")
      && workerClientsSource.includes("setExternalMacros")
      && layoutMarkupSource.includes("data-svv2-highlight-settings-tab-analyzer")
      && i18nEnSource.includes("\"layout.highlightSettings.tabs.analyzer\""),
    "highlight macro catalog and analyzer-tab UI contract must stay aligned across controls, layout, worker sync, and i18n",
  );
}

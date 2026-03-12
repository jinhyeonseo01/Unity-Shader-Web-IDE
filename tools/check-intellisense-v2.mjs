import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  listViewerV2VersionDirs,
  toPosixPath,
} from "./_lib/viewer-v2-manifest-utils.mjs";

const DOMAIN_KINDS = ["macro", "include", "type", "value"];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertSourceOrder(source, markers, message) {
  let cursor = -1;
  for (const marker of markers) {
    const next = source.indexOf(marker, cursor + 1);
    if (next < 0) {
      throw new Error(`${message}: missing marker ${marker}`);
    }
    cursor = next;
  }
}

async function loadDomainPayload(publicRoot, indexPathRel) {
  const indexPath = path.join(publicRoot, String(indexPathRel || "").replace(/^\/+/, ""));
  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  const symbols = [];
  const references = [];
  for (const chunkEntry of index.chunks || []) {
    const chunkPath = path.join(publicRoot, String(chunkEntry.path || "").replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    symbols.push(...(chunk.symbols || []));
    references.push(...(chunk.references || []));
  }
  return { index, symbols, references };
}

function collectRefKindCounts(references) {
  const counts = new Map();
  for (const ref of references) {
    const kind = String(ref?.refKind || "unknown");
    counts.set(kind, Number(counts.get(kind) || 0) + 1);
  }
  return counts;
}

function countMissing(items, fieldName) {
  let missing = 0;
  for (const item of items) {
    const value = item?.[fieldName];
    if (typeof value !== "string" || value.trim().length === 0) missing += 1;
  }
  return missing;
}

function isCallableSymbolKind(kind) {
  return kind === "function" || kind === "intrinsic" || kind === "macro";
}

function formatReferenceExample(reference) {
  return `${reference.name}@${reference.fileId}:${reference.range?.start?.line || 0}:${reference.range?.start?.col || 0}`;
}

async function verifyRuntimeSource(repoRoot) {
  const semanticPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "resolver", "semantic-token-resolver.ts");
  const semanticScannerPath = path.join(
    repoRoot,
    "src",
    "scripts",
    "shader-viewer-v2",
    "worker",
    "resolver",
    "semantic-tokens",
    "scanner.ts",
  );
  const bootstrapPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap.ts");
  const bootstrapConstantsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "constants.ts");
  const bootstrapHighlightControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "highlight-preprocess-controller.ts");
  const bootstrapHighlightUiPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "highlight-preprocess-ui.ts");
  const bootstrapHighlightUiAnalyzerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "highlight-preprocess-ui-analyzer.ts");
  const bootstrapHighlightUiMacrosPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "highlight-preprocess-ui-macros.ts");
  const bootstrapHighlightMacroStatePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "highlight-macro-state.ts");
  const bootstrapPreprocessControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "preprocess-analysis-controller.ts");
  const bootstrapPreprocessTypesPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "preprocess-analysis-types.ts");
  const bootstrapPreprocessOverlayStatePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "preprocess-overlay-state.ts");
  const bootstrapPreprocessTaskQueuePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "preprocess-task-queue.ts");
  const bootstrapPreciseSnapshotSyncPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "precise-snapshot-sync.ts");
  const bootstrapInteractiveAccuracyRouterPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "interactive-accuracy-router.ts");
  const bootstrapWorkbenchControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workbench-controller.ts");
  const bootstrapWorkbenchPagesControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workbench-pages-controller.ts");
  const bootstrapWorkbenchPagesSessionPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workbench-pages-session.ts");
  const bootstrapWorkbenchPagesSurfacePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workbench-pages-surface.ts");
  const bootstrapWorkbenchPagesActionsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workbench-pages-actions.ts");
  const bootstrapWorkspaceRuntimeControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workspace-runtime-controller.ts");
  const bootstrapWorkspaceRuntimeSelectionContextPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workspace-runtime-selection-context.ts");
  const bootstrapWorkspaceRuntimeSyncPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workspace-runtime-sync.ts");
  const bootstrapWorkspaceRuntimeTransferPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workspace-runtime-transfer.ts");
  const bootstrapWorkspaceRuntimeMutationsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "workspace-runtime-mutations.ts");
  const bootstrapEditorDocumentControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "editor-document-controller.ts");
  const bootstrapMonacoRegistrationControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "monaco-registration-controller.ts");
  const bootstrapInteractiveRequestExecutorPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "interactive-request-executor.ts");
  const bootstrapStrictNavigationControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "strict-navigation-controller.ts");
  const bootstrapProgressiveInteractionControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "progressive-interaction-controller.ts");
  const bootstrapMonacoProviderRegistryPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "monaco-provider-registry.ts");
  const bootstrapMonacoEditorActionsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "monaco-editor-actions.ts");
  const bootstrapDocumentSourceControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "document-source-controller.ts");
  const bootstrapModelLifecycleControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "model-lifecycle-controller.ts");
  const bootstrapModelRegistryPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "model-registry.ts");
  const bootstrapInteractiveProgressiveSessionPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "interactive-progressive-session.ts");
  const bootstrapInteractiveStatusOverlayPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "interactive-status-overlay.ts");
  const bootstrapProjectSymbolHydrationControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "project-symbol-hydration-controller.ts");
  const bootstrapAnalysisContextBridgePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "analysis-context-bridge.ts");
  const bootstrapAnalysisBridgeSettingsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "analysis-bridge-settings.ts");
  const bootstrapAnalysisContextBridgeCandidatesPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "analysis-context-bridge-candidates.ts");
  const bootstrapAnalysisContextBridgeDerivePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "analysis-context-bridge-derive.ts");
  const bootstrapRuntimeStatePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "runtime-state.ts");
  const bootstrapSettingsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "settings.ts");
  const bootstrapWorkerClientsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "worker-clients.ts");
  const bootstrapStartupFlowPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap", "startup-flow.ts");
  const runtimeTracePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "runtime-trace.ts");
  const lsClientPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "ls", "client.ts");
  const protocolPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "ls", "protocol.ts");
  const generatorPath = path.join(repoRoot, "tools", "generate-shader-viewer-index-v2.mjs");
  const symbolIndexLoaderPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "symbol-index-loader.ts");
  const symbolIndexLoaderSharedPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "symbol-index-loader-shared.ts");
  const symbolIndexLoaderCheckpointPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "symbol-index-loader-checkpoint.ts");
  const symbolIndexLoaderCachePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "symbol-index-loader-cache.ts");
  const symbolIndexLoaderTransportPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "symbol-index-loader-transport.ts");
  const layoutPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "ui", "layout.ts");
  const i18nPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "i18n.ts");
  const parseDocumentPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "parse-document.ts");
  const parserBackendsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "ast", "parser-backends.ts");
  const parserPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "hlsl-parser.ts");
  const parserSharedPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "hlsl-parser-shared.ts");
  const parserSignaturesPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "hlsl-parser-signatures.ts");
  const parserDeclarationsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "hlsl-parser-declarations.ts");
  const parserUsagePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "hlsl-parser-usage.ts");
  const preprocessPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "hlsl-preprocessor.ts");
  const preprocessDirectiveProgramCachePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "directive-program-cache.ts");
  const preprocessDefineTablePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "define-table.ts");
  const preprocessDirectiveEvaluatorPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "directive-evaluator.ts");
  const preprocessPolicyPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "persisted-cache-policy.ts");
  const precisePreprocessRuntimePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "precise-preprocess-runtime.ts");
  const preprocessReachableFingerprintPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "reachable-source-fingerprint.ts");
  const preprocessSerializationPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "persisted-cache-serialization.ts");
  const preprocessStorePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "persisted-cache-store.ts");
  const workerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "ls-worker.ts");
  const workerRouterPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "ls-worker-router.ts");
  const workerIndexStorePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "index-store.ts");
  const workerDocumentStoreControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "document-store-controller.ts");
  const workerDiagnosticsControllerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "diagnostics-controller.ts");
  const workerHighlightProgressPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "highlight-analysis-progress.ts");
  const workerDocumentSharedPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "worker-document-shared.ts");
  const preciseWorkerPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "precise-analysis-worker.ts");
  const macroControlsPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "highlight-macro-controls.ts");
  const callableRankingCorePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "shared", "callable-ranking-core.js");
  const analysisBridgeHostContextPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "shared", "analysis-bridge-host-context.ts");
  const queryEnginePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "semantic", "query-engine.ts");
  const interactiveQuerySessionPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "semantic", "interactive-query-session.ts");
  const requestContextPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "semantic", "request-context.ts");
  const symbolVisibilityPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "semantic", "symbol-visibility.ts");
  const overloadResolverPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "semantic", "overload-resolver.ts");
  const hoverResolverPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "resolver", "hover-resolver.ts");
  const definitionResolverPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "resolver", "definition-resolver.ts");
  const referenceResolverPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "resolver", "reference-resolver.ts");
  const completionResolverPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "resolver", "completion-resolver.ts");
  const semanticSource = await fs.readFile(semanticPath, "utf8");
  const semanticScannerSource = await fs.readFile(semanticScannerPath, "utf8");
  const bootstrapSource = await fs.readFile(bootstrapPath, "utf8");
  const bootstrapConstantsSource = await fs.readFile(bootstrapConstantsPath, "utf8");
  const bootstrapHighlightControllerSource = await fs.readFile(bootstrapHighlightControllerPath, "utf8");
  const bootstrapHighlightUiSource = await fs.readFile(bootstrapHighlightUiPath, "utf8");
  const bootstrapHighlightUiAnalyzerSource = await fs.readFile(bootstrapHighlightUiAnalyzerPath, "utf8");
  const bootstrapHighlightUiMacrosSource = await fs.readFile(bootstrapHighlightUiMacrosPath, "utf8");
  const bootstrapHighlightMacroStateSource = await fs.readFile(bootstrapHighlightMacroStatePath, "utf8");
  const bootstrapPreprocessControllerSource = await fs.readFile(bootstrapPreprocessControllerPath, "utf8");
  const bootstrapPreprocessTypesSource = await fs.readFile(bootstrapPreprocessTypesPath, "utf8");
  const bootstrapPreprocessOverlayStateSource = await fs.readFile(bootstrapPreprocessOverlayStatePath, "utf8");
  const bootstrapPreprocessTaskQueueSource = await fs.readFile(bootstrapPreprocessTaskQueuePath, "utf8");
  const bootstrapPreciseSnapshotSyncSource = await fs.readFile(bootstrapPreciseSnapshotSyncPath, "utf8");
  const bootstrapInteractiveAccuracyRouterSource = await fs.readFile(bootstrapInteractiveAccuracyRouterPath, "utf8");
  const bootstrapWorkbenchControllerSource = await fs.readFile(bootstrapWorkbenchControllerPath, "utf8");
  const bootstrapWorkbenchPagesControllerSource = await fs.readFile(bootstrapWorkbenchPagesControllerPath, "utf8");
  const bootstrapWorkbenchPagesSessionSource = await fs.readFile(bootstrapWorkbenchPagesSessionPath, "utf8");
  const bootstrapWorkbenchPagesSurfaceSource = await fs.readFile(bootstrapWorkbenchPagesSurfacePath, "utf8");
  const bootstrapWorkbenchPagesActionsSource = await fs.readFile(bootstrapWorkbenchPagesActionsPath, "utf8");
  const bootstrapWorkspaceRuntimeControllerSource = await fs.readFile(bootstrapWorkspaceRuntimeControllerPath, "utf8");
  const bootstrapWorkspaceRuntimeSelectionContextSource = await fs.readFile(bootstrapWorkspaceRuntimeSelectionContextPath, "utf8");
  const bootstrapWorkspaceRuntimeSyncSource = await fs.readFile(bootstrapWorkspaceRuntimeSyncPath, "utf8");
  const bootstrapWorkspaceRuntimeTransferSource = await fs.readFile(bootstrapWorkspaceRuntimeTransferPath, "utf8");
  const bootstrapWorkspaceRuntimeMutationsSource = await fs.readFile(bootstrapWorkspaceRuntimeMutationsPath, "utf8");
  const bootstrapEditorDocumentControllerSource = await fs.readFile(bootstrapEditorDocumentControllerPath, "utf8");
  const bootstrapMonacoRegistrationControllerSource = await fs.readFile(bootstrapMonacoRegistrationControllerPath, "utf8");
  const bootstrapInteractiveRequestExecutorSource = await fs.readFile(bootstrapInteractiveRequestExecutorPath, "utf8");
  const bootstrapStrictNavigationControllerSource = await fs.readFile(bootstrapStrictNavigationControllerPath, "utf8");
  const bootstrapProgressiveInteractionControllerSource = await fs.readFile(bootstrapProgressiveInteractionControllerPath, "utf8");
  const bootstrapMonacoProviderRegistrySource = await fs.readFile(bootstrapMonacoProviderRegistryPath, "utf8");
  const bootstrapMonacoEditorActionsSource = await fs.readFile(bootstrapMonacoEditorActionsPath, "utf8");
  const bootstrapDocumentSourceControllerSource = await fs.readFile(bootstrapDocumentSourceControllerPath, "utf8");
  const bootstrapModelLifecycleControllerSource = await fs.readFile(bootstrapModelLifecycleControllerPath, "utf8");
  const bootstrapModelRegistrySource = await fs.readFile(bootstrapModelRegistryPath, "utf8");
  const bootstrapInteractiveProgressiveSessionSource = await fs.readFile(bootstrapInteractiveProgressiveSessionPath, "utf8");
  const bootstrapInteractiveStatusOverlaySource = await fs.readFile(bootstrapInteractiveStatusOverlayPath, "utf8");
  const bootstrapProjectSymbolHydrationControllerSource = await fs.readFile(bootstrapProjectSymbolHydrationControllerPath, "utf8");
  const bootstrapAnalysisContextBridgeSource = await fs.readFile(bootstrapAnalysisContextBridgePath, "utf8");
  const bootstrapAnalysisBridgeSettingsSource = await fs.readFile(bootstrapAnalysisBridgeSettingsPath, "utf8");
  const bootstrapAnalysisContextBridgeCandidatesSource = await fs.readFile(bootstrapAnalysisContextBridgeCandidatesPath, "utf8");
  const bootstrapAnalysisContextBridgeDeriveSource = await fs.readFile(bootstrapAnalysisContextBridgeDerivePath, "utf8");
  const bootstrapRuntimeStateSource = await fs.readFile(bootstrapRuntimeStatePath, "utf8");
  const bootstrapSettingsSource = await fs.readFile(bootstrapSettingsPath, "utf8");
  const bootstrapWorkerClientsSource = await fs.readFile(bootstrapWorkerClientsPath, "utf8");
  const bootstrapStartupFlowSource = await fs.readFile(bootstrapStartupFlowPath, "utf8");
  const runtimeTraceSource = await fs.readFile(runtimeTracePath, "utf8");
  const lsClientSource = await fs.readFile(lsClientPath, "utf8");
  const protocolSource = await fs.readFile(protocolPath, "utf8");
  const generatorSource = await fs.readFile(generatorPath, "utf8");
  const symbolIndexLoaderSource = await fs.readFile(symbolIndexLoaderPath, "utf8");
  const symbolIndexLoaderSharedSource = await fs.readFile(symbolIndexLoaderSharedPath, "utf8");
  const symbolIndexLoaderCheckpointSource = await fs.readFile(symbolIndexLoaderCheckpointPath, "utf8");
  const symbolIndexLoaderCacheSource = await fs.readFile(symbolIndexLoaderCachePath, "utf8");
  const symbolIndexLoaderTransportSource = await fs.readFile(symbolIndexLoaderTransportPath, "utf8");
  const layoutSource = await fs.readFile(layoutPath, "utf8");
  const i18nSource = await fs.readFile(i18nPath, "utf8");
  const parseDocumentSource = await fs.readFile(parseDocumentPath, "utf8");
  const parserBackendsSource = await fs.readFile(parserBackendsPath, "utf8");
  const parserSource = await fs.readFile(parserPath, "utf8");
  const parserSharedSource = await fs.readFile(parserSharedPath, "utf8");
  const parserSignaturesSource = await fs.readFile(parserSignaturesPath, "utf8");
  const parserDeclarationsSource = await fs.readFile(parserDeclarationsPath, "utf8");
  const parserUsageSource = await fs.readFile(parserUsagePath, "utf8");
  const preprocessSource = await fs.readFile(preprocessPath, "utf8");
  const preprocessDirectiveProgramCacheSource = await fs.readFile(preprocessDirectiveProgramCachePath, "utf8");
  const preprocessDefineTableSource = await fs.readFile(preprocessDefineTablePath, "utf8");
  const preprocessDirectiveEvaluatorSource = await fs.readFile(preprocessDirectiveEvaluatorPath, "utf8");
  const preprocessPolicySource = await fs.readFile(preprocessPolicyPath, "utf8");
  const precisePreprocessRuntimeSource = await fs.readFile(precisePreprocessRuntimePath, "utf8");
  const preprocessReachableFingerprintSource = await fs.readFile(preprocessReachableFingerprintPath, "utf8");
  const preprocessSerializationSource = await fs.readFile(preprocessSerializationPath, "utf8");
  const preprocessStoreSource = await fs.readFile(preprocessStorePath, "utf8");
  const workerSource = await fs.readFile(workerPath, "utf8");
  const workerRouterSource = await fs.readFile(workerRouterPath, "utf8");
  const workerIndexStoreSource = await fs.readFile(workerIndexStorePath, "utf8");
  const workerDocumentStoreControllerSource = await fs.readFile(workerDocumentStoreControllerPath, "utf8");
  const workerDiagnosticsControllerSource = await fs.readFile(workerDiagnosticsControllerPath, "utf8");
  const workerHighlightProgressSource = await fs.readFile(workerHighlightProgressPath, "utf8");
  const workerDocumentSharedSource = await fs.readFile(workerDocumentSharedPath, "utf8");
  const preciseWorkerSource = await fs.readFile(preciseWorkerPath, "utf8");
  const macroControlsSource = await fs.readFile(macroControlsPath, "utf8");
  const callableRankingCoreSource = await fs.readFile(callableRankingCorePath, "utf8");
  const analysisBridgeHostContextSource = await fs.readFile(analysisBridgeHostContextPath, "utf8");
  const queryEngineSource = await fs.readFile(queryEnginePath, "utf8");
  const interactiveQuerySessionSource = await fs.readFile(interactiveQuerySessionPath, "utf8");
  const requestContextSource = await fs.readFile(requestContextPath, "utf8");
  const symbolVisibilitySource = await fs.readFile(symbolVisibilityPath, "utf8");
  const overloadResolverSource = await fs.readFile(overloadResolverPath, "utf8");
  const hoverResolverSource = await fs.readFile(hoverResolverPath, "utf8");
  const definitionResolverSource = await fs.readFile(definitionResolverPath, "utf8");
  const referenceResolverSource = await fs.readFile(referenceResolverPath, "utf8");
  const completionResolverSource = await fs.readFile(completionResolverPath, "utf8");
  const bootstrapHighlightUiCompositeSource = [
    bootstrapHighlightUiSource,
    bootstrapHighlightUiAnalyzerSource,
    bootstrapHighlightUiMacrosSource,
  ].join("\n");
  const bootstrapAnalysisContextBridgeCompositeSource = [
    bootstrapAnalysisContextBridgeSource,
    bootstrapAnalysisBridgeSettingsSource,
    bootstrapAnalysisContextBridgeCandidatesSource,
    bootstrapAnalysisContextBridgeDeriveSource,
  ].join("\n");
  const interactiveWorkerSource = [
    workerSource,
    workerRouterSource,
    workerDocumentStoreControllerSource,
    workerDiagnosticsControllerSource,
    workerHighlightProgressSource,
    workerDocumentSharedSource,
  ].join("\n");
  const preprocessAnalysisRuntimeSource = [
    bootstrapPreprocessControllerSource,
    bootstrapPreprocessTypesSource,
    bootstrapPreprocessOverlayStateSource,
    bootstrapPreprocessTaskQueueSource,
    bootstrapPreciseSnapshotSyncSource,
    bootstrapInteractiveAccuracyRouterSource,
  ].join("\n");
  const monacoInteractiveRuntimeSource = [
    bootstrapMonacoRegistrationControllerSource,
    bootstrapInteractiveRequestExecutorSource,
    bootstrapStrictNavigationControllerSource,
    bootstrapProgressiveInteractionControllerSource,
    bootstrapMonacoProviderRegistrySource,
    bootstrapMonacoEditorActionsSource,
  ].join("\n");
  assert(semanticSource.includes("\"inactive\""), "semantic token resolver must expose 'inactive' modifier");
  assert(
    bootstrapConstantsSource.includes("\"inactive\""),
    "bootstrap semantic token legend must include 'inactive'",
  );
  assert(
    semanticSource.includes("isConditionalPreprocessorLine"),
    "semantic token resolver must support conditional preprocessor macro highlighting",
  );
  assert(
    semanticSource.includes("scanDocumentTokens")
      && semanticScannerSource.includes("isConditionalPreprocessorLine")
      && semanticScannerSource.includes("fallback scan for those lines"),
    "semantic token resolver must keep fallback conditional-preprocessor token scan",
  );
  assert(
    semanticSource.includes("knownStructTypeNames"),
    "semantic token resolver must keep struct-priority type overlays",
  );
  assert(
    queryEngineSource.includes("createInteractiveQuerySession")
      && queryEngineSource.includes("createInteractiveQuerySessionSync")
      && !queryEngineSource.includes("isSymbolVisibleInIncludeTargets")
      && interactiveQuerySessionSource.includes("isSymbolVisibleInRequestContext")
      && interactiveQuerySessionSource.includes("getSymbolVisibilityBucket")
      && interactiveQuerySessionSource.includes("getRequestScopeChain")
      && interactiveQuerySessionSource.includes("routeQueryContext")
      && interactiveQuerySessionSource.includes("inferCallArgumentsAtPosition")
      && interactiveQuerySessionSource.includes("resolvePrimaryTargetAtPosition")
      && interactiveQuerySessionSource.includes("resolveCallAtIdentifier")
      && interactiveQuerySessionSource.includes("resolveIdentifierCandidates")
      && interactiveQuerySessionSource.includes("resolveMemberCandidates")
      && interactiveQuerySessionSource.includes("rankOverloads")
      && interactiveQuerySessionSource.includes("toLocations"),
    "query-engine.ts must stay a thin facade while interactive-query-session.ts owns include-aware query assembly and callsite resolution",
  );
  assert(
    requestContextSource.includes("normalizeAnalysisBridgeHostContext")
      && requestContextSource.includes("bridgeAncestorEdgesByFileId")
      && requestContextSource.includes("bridgeVisiblePrefixLinesByFileId")
      && requestContextSource.includes("bridgeFileDistanceByFileId")
      && requestContextSource.includes("isBridgeAncestorFile(candidateFileId)"),
    "request-context.ts must derive bridge ancestor edge, prefix visibility, and distance metadata from host bridge overlays",
  );
  assert(
    symbolVisibilitySource.includes("isSymbolVisibleInRequestContext")
      && symbolVisibilitySource.includes("isDeclarationLineVisibleInRequestContext")
      && symbolVisibilitySource.includes("getBridgeVisiblePrefixLinesForFile")
      && symbolVisibilitySource.includes("getSymbolVisibilityBucket"),
    "symbol-visibility.ts must expose shared bridge-aware declaration visibility and ranking helpers",
  );
  assert(
    completionResolverSource.includes("isSymbolVisibleInRequestContext")
      && completionResolverSource.includes("getSymbolVisibilityBucket")
      && completionResolverSource.includes("collectDirectiveCandidates(engine")
      && completionResolverSource.includes("collectTypeCandidates(engine"),
    "completion-resolver.ts must consume the shared bridge-aware visibility contract instead of raw include membership only",
  );
  assert(
    callableRankingCoreSource.includes("function buildCallableRankResult(")
      && callableRankingCoreSource.includes("function selectBestCallableCandidate(")
      && callableRankingCoreSource.includes("function extractSameLineCallEvidence(")
      && callableRankingCoreSource.includes("function analyzeTypeCompatibility(")
      && overloadResolverSource.includes("sortCallableCandidates")
      && overloadResolverSource.includes("from \"../../shared/callable-ranking-core.js\""),
    "callable-ranking-core.js must own shared overload ranking and overload-resolver.ts must consume it",
  );
  assert(protocolSource.includes("setExternalMacros"), "LS protocol must expose setExternalMacros");
  assert(protocolSource.includes("setHighlightAnalysisMode"), "LS protocol must expose setHighlightAnalysisMode");
  assert(protocolSource.includes("setPreprocessSnapshotCacheDebugMode"), "LS protocol must expose preprocess snapshot cache debug configuration");
  assert(protocolSource.includes("getMacroControlCatalog"), "LS protocol must expose getMacroControlCatalog");
  assert(protocolSource.includes("getInactiveBranchRanges"), "LS protocol must expose getInactiveBranchRanges");
  assert(protocolSource.includes("documentSnapshot"), "LS protocol must expose snapshot-carrying interactive payloads");
  assert(protocolSource.includes("interactiveAccuracy"), "LS protocol must expose interactive accuracy hints and envelopes");
  assert(protocolSource.includes("applyPrecisePreprocessSnapshot"), "LS protocol must expose precise snapshot apply requests");
  assert(protocolSource.includes("analysisOverlay?: ViewerV2AnalysisContextOverlay | null;"), "LS protocol must carry analysisOverlay through precise snapshot payloads");
  assert(protocolSource.includes("applyMode"), "LS protocol must expose internal precise snapshot apply modes");
  assert(protocolSource.includes("computePrecisePreprocessSnapshot"), "LS protocol must expose precise snapshot compute requests");
  assert(protocolSource.includes("primeDocumentSourceCache"), "LS protocol must expose precise worker raw-source cache priming");
  assert(protocolSource.includes("reachableSourceComplete?: boolean"), "LS protocol must expose internal precise snapshot completeness metadata");
  assert(protocolSource.includes("reachableSourceMissingCount?: number"), "LS protocol must expose internal precise snapshot missing-source counts");
  assert(protocolSource.includes("requiredSourceComplete?: boolean"), "LS protocol must expose actual-demand precise snapshot completeness metadata");
  assert(protocolSource.includes("requiredSourceMissingCount?: number"), "LS protocol must expose actual-demand precise snapshot missing-source counts");
  assert(protocolSource.includes("requiredSourceFileIds?: string[]"), "LS protocol must expose actual-demand required source ids");
  assert(protocolSource.includes("missingRequiredSourceFileIds?: string[]"), "LS protocol must expose actual-demand missing source ids");
  assert(protocolSource.includes("highlightAnalysisProgress"), "LS protocol must expose highlightAnalysisProgress notifications");
  assert(parserBackendsSource.includes("parseHlslWithFallback"), "parser-backends must keep the parser entrypoint contract");
  assert(
    parserSource.includes("export function parseHlslWithFallback")
      && parserSource.includes("maskCommentsPreserveLayout")
      && !parserSource.includes("function parseFunction(")
      && !parserSource.includes("function parseVariableDeclarationAtLine(")
      && !parserSource.includes("function collectStructLikeFieldsFromLine(")
      && !parserSource.includes("function resolveUsageSymbol("),
    "hlsl-parser.ts must stay a thin parser facade over extracted helper ownership",
  );
  assert(
    parserSharedSource.includes("function makeRange(")
      && parserSharedSource.includes("function normalizeSymbolTypeName(")
      && parserSharedSource.includes("function hashString("),
    "hlsl-parser-shared.ts must own parser range/hash/type normalization helpers",
  );
  assert(
    parserSignaturesSource.includes("function parseFunction(")
      && parserSignaturesSource.includes("function parseFunctionParams(")
      && parserSignaturesSource.includes("findIdentifierInSignature"),
    "hlsl-parser-signatures.ts must own function signature and parameter parsing",
  );
  assert(
    parserDeclarationsSource.includes("function parseVariableDeclarationAtLine(")
      && parserDeclarationsSource.includes("function parseDefineDirectiveAtLine(")
      && parserDeclarationsSource.includes("function collectStructLikeFieldsFromLine(")
      && parserDeclarationsSource.includes("function parseTypedefStructAliasFromRange("),
    "hlsl-parser-declarations.ts must own declaration, define, and struct-like field parsing",
  );
  assert(
    parserUsageSource.includes("function resolveUsageSymbol(")
      && parserUsageSource.includes("function resolveCallUsageSymbol(")
      && parserUsageSource.includes("function inferAccessMode(")
      && parserUsageSource.includes("const IDENTIFIER_SKIP_SET")
      && parserUsageSource.includes("selectBestCallableCandidate")
      && parserUsageSource.includes("extractSameLineCallEvidence"),
    "hlsl-parser-usage.ts must own identifier scan plus the shared-core-backed parser call-resolution helpers",
  );
  assert(
    parserSource.includes("signatureHash: hashString(line.trim())")
      && parserSource.includes("resolveCallUsageSymbol({")
      && callableRankingCoreSource.includes("kind === \"macro\"")
      && parserUsageSource.includes("from \"../shared/callable-ranking-core.js\""),
    "runtime parser must hash macro symbols at creation time and route call refs through the shared callable-ranking core",
  );
  assert(
    parseDocumentSource.includes("resolvedOverloadKey: reference.resolvedOverloadKey || target?.signatureHash || null"),
    "parse-document.ts must keep callable overload-key normalization from target signature hashes",
  );
  assert(
    generatorSource.includes("signatureHash: hashString(trimmed)")
      && generatorSource.includes("resolveCallUsageSymbol({")
      && generatorSource.includes("from \"../src/scripts/shader-viewer-v2/shared/callable-ranking-core.js\"")
      && !generatorSource.includes("function resolveProjectCallableSymbol("),
    "generator fallback scan must hash macro symbols and use the shared callable-ranking core instead of bespoke callable sorting",
  );
  assert(
    preprocessSource.includes("externalDefines")
      && preprocessSource.includes("activeDefineTable")
      && preprocessSource.includes("preprocessHlslSourceComposite")
      && preprocessSource.includes("preprocessHlslSourceCompositeWithMetadata")
      && preprocessSource.includes("requiredSourceFileIds")
      && preprocessSource.includes("missingRequiredSourceFileIds")
      && !preprocessSource.includes("function evaluateIfExpression(")
      && !preprocessSource.includes("function fingerprintActiveDefineTable(")
      && !preprocessSource.includes("function evaluateDirectiveProgram("),
    "hlsl-preprocessor.ts must keep the public preprocess entrypoints while delegating evaluator internals to helpers",
  );
  assert(
    preprocessDirectiveProgramCacheSource.includes("function getLocalDirectiveProgram(")
      && preprocessDirectiveProgramCacheSource.includes("buildIncludeLookup")
      && preprocessDirectiveProgramCacheSource.includes("MAX_PREPROCESS_CACHE_ENTRIES"),
    "directive-program-cache.ts must own masked-source preparation and bounded directive program caching",
  );
  assert(
    preprocessDefineTableSource.includes("function createInitialDefineState(")
      && preprocessDefineTableSource.includes("function fingerprintActiveDefineTable(")
      && preprocessDefineTableSource.includes("function applyActiveDefine("),
    "define-table.ts must own preprocess define state cloning, mutation, and fingerprinting",
  );
  assert(
    preprocessDirectiveEvaluatorSource.includes("function evaluateIfExpression(")
      && preprocessDirectiveEvaluatorSource.includes("function evaluateDirectiveProgram(")
      && preprocessDirectiveEvaluatorSource.includes("resolveIncludeTargetFromLookup"),
    "directive-evaluator.ts must own conditional evaluation and directive-program execution",
  );
  assert(
    precisePreprocessRuntimeSource.includes("export async function resolvePrecisePreprocessState")
      && precisePreprocessRuntimeSource.includes("resolvePrecisePreprocessStateWithMetadata")
      && precisePreprocessRuntimeSource.includes("computeReachableSourceFingerprint")
      && precisePreprocessRuntimeSource.includes("CompositePreprocessDemandMetadata")
      && precisePreprocessRuntimeSource.includes("requiredSource")
      && precisePreprocessRuntimeSource.includes("extraMacros")
      && precisePreprocessRuntimeSource.includes("getCachedDocumentSource?.(")
      && precisePreprocessRuntimeSource.includes("reachableSource")
      && !precisePreprocessRuntimeSource.includes("function buildReachableSourceFingerprintResult(")
      && !precisePreprocessRuntimeSource.includes("function trimBoundedCache("),
    "precise-preprocess-runtime.ts must stay the persisted snapshot orchestration facade over extracted reachable fingerprint helpers",
  );
  assert(
    preprocessReachableFingerprintSource.includes("function buildReachableSourceFingerprintResult(")
      && preprocessReachableFingerprintSource.includes("MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES")
      && preprocessReachableFingerprintSource.includes("getCachedDocumentSource?")
      && preprocessReachableFingerprintSource.includes("getCachedDocumentSourceRevision?")
      && preprocessReachableFingerprintSource.includes("missingCount")
      && preprocessReachableFingerprintSource.includes("function computeReachableSourceFingerprint("),
    "reachable-source-fingerprint.ts must own reachable-source hash building and bounded cache logic",
  );
  assert(
    preprocessPolicySource.includes("isPersistedPrecisePreprocessEligible")
      && preprocessPolicySource.includes("buildPrecisePreprocessCacheKey")
      && preprocessSerializationSource.includes("serializePrecisePreprocessSnapshot")
      && preprocessSerializationSource.includes("deserializePrecisePreprocessSnapshot")
      && preprocessStoreSource.includes("writePersistedPrecisePreprocessSnapshot"),
    "preprocess persistence modules must split cache policy, snapshot serialization, and IndexedDB storage responsibilities",
  );
  assert(parseDocumentSource.includes("externalDefines"), "parseDocument must forward externalDefines");
  assert(
    workerSource.includes("createDiagnosticsController")
      && workerSource.includes("createDocumentStoreController")
      && workerSource.includes("createLsWorkerRouter")
      && workerSource.includes("router.handleWorkerMessage(event.data)")
      && !workerSource.includes("switch (message.method)")
      && !workerSource.includes("const activeRequests = new Map")
      && !workerSource.includes("const diagnosticsQueue")
      && !workerSource.includes("function materializeDocumentSnapshot("),
    "ls-worker.ts must stay a thin entrypoint over extracted router/document/diagnostics helpers",
  );
  assert(
    workerRouterSource.includes("const activeRequests = new Map")
      && workerRouterSource.includes("async function handleInteractiveRequest")
      && workerRouterSource.includes("switch (message.method)")
      && workerRouterSource.includes("documentSnapshot")
      && workerRouterSource.includes("resolveInteractiveMeta")
      && workerRouterSource.includes("analysisOverlay")
      && workerRouterSource.includes("cancelRequest")
      && workerRouterSource.includes("provideCompletions")
      && workerRouterSource.includes("getMacroControlCatalog")
      && workerRouterSource.includes("getInactiveBranchRanges")
      && workerRouterSource.includes("apply-precise-preprocess-snapshot-complete")
      && workerRouterSource.includes("diagnosticsPublished"),
    "ls-worker-router.ts must own request routing, cancel bookkeeping, and interactive snapshot wrapper",
  );
  assert(
    workerHighlightProgressSource.includes("function createHighlightAnalysisProgressReporter(")
      && workerHighlightProgressSource.includes("function publishHighlightAnalysisProgress(")
      && workerHighlightProgressSource.includes("function trackHighlightAnalysisVisit(")
      && workerHighlightProgressSource.includes("function flushHighlightAnalysisProgress(")
      && workerHighlightProgressSource.includes("function toPreciseProgressReporter("),
    "highlight-analysis-progress.ts must own shared progress reporter creation, publish, track, flush, and precise adapter helpers",
  );
  assert(
    workerDocumentSharedSource.includes("function normalizeWorkerDocumentSource(")
      && workerDocumentSharedSource.includes("function resolveWorkerIncludeGraph(")
      && workerDocumentSharedSource.includes("function resolveWorkerDocumentLanguage(")
      && workerDocumentSharedSource.includes("function shouldIgnoreIncomingDocument("),
    "worker-document-shared.ts must own source normalization, include-graph lookup, language fallback, and version-gating helpers",
  );
  assert(
    workerDocumentStoreControllerSource.includes("async function parseIncomingDocument")
      && workerDocumentStoreControllerSource.includes("async function materializeDocumentSnapshot")
      && workerDocumentStoreControllerSource.includes("async function reparseOpenDocumentSet")
      && workerDocumentStoreControllerSource.includes("async function upsertDocument")
      && workerDocumentStoreControllerSource.includes("async function refreshDocumentAnalysis")
      && workerDocumentStoreControllerSource.includes("async function applyPrecisePreprocessSnapshot")
      && workerDocumentStoreControllerSource.includes("hashPrecisePreprocessSource(previous.source)")
      && workerDocumentStoreControllerSource.includes("reachableSourceFingerprintCache")
      && workerDocumentStoreControllerSource.includes("apply-precise-preprocess-snapshot")
      && workerDocumentStoreControllerSource.includes("parseElapsedMs")
      && workerDocumentStoreControllerSource.includes("totalElapsedMs"),
    "document-store-controller.ts must own document parse/materialization, refresh, and precise snapshot apply",
  );
  assert(
    !workerDocumentStoreControllerSource.includes("function createHighlightAnalysisProgressReporter(")
      && !workerDocumentStoreControllerSource.includes("function publishHighlightAnalysisProgress(")
      && !workerDocumentStoreControllerSource.includes("function trackHighlightAnalysisVisit(")
      && !workerDocumentStoreControllerSource.includes("function flushHighlightAnalysisProgress(")
      && !workerDocumentStoreControllerSource.includes("function resolveIncludeGraph(")
      && !workerDocumentStoreControllerSource.includes("function shouldIgnoreIncomingDocument("),
    "document-store-controller.ts must consume shared control-plane helper ownership instead of redefining progress/include/version helpers",
  );
  assert(
    workerDiagnosticsControllerSource.includes("const diagnosticsQueue: string[] = []")
      && workerDiagnosticsControllerSource.includes("function enqueueDiagnosticsRefresh")
      && workerDiagnosticsControllerSource.includes("function drainDiagnosticsQueueTurn")
      && workerDiagnosticsControllerSource.includes("function publishDiagnostics")
      && workerDiagnosticsControllerSource.includes("function collectInactiveBranchRanges")
      && workerDiagnosticsControllerSource.includes("provideDiagnostics")
      && workerDiagnosticsControllerSource.includes("clearDiagnosticsComputationCache"),
    "diagnostics-controller.ts must own diagnostics caching, queue drain, publishing, and inactive-range queries",
  );
  assert(interactiveWorkerSource.includes("setExternalMacros"), "worker must handle setExternalMacros");
  assert(interactiveWorkerSource.includes("setHighlightAnalysisMode"), "worker must handle setHighlightAnalysisMode");
  assert(interactiveWorkerSource.includes("setPreprocessSnapshotCacheDebugMode"), "worker must handle preprocess snapshot cache debug configuration");
  assert(interactiveWorkerSource.includes("getMacroControlCatalog"), "worker must handle getMacroControlCatalog");
  assert(interactiveWorkerSource.includes("getInactiveBranchRanges"), "worker must handle getInactiveBranchRanges");
  assert(interactiveWorkerSource.includes("applyPrecisePreprocessSnapshot"), "interactive worker must apply precise preprocess snapshots");
  assert(interactiveWorkerSource.includes("message.payload.applyMode !== \"silent\""), "interactive worker must skip diagnostics publication for silent precise snapshot apply");
  assert(interactiveWorkerSource.includes("documentSnapshot"), "interactive worker must materialize document snapshots for interactive reads");
  assert(workerIndexStoreSource.includes("setAppliedAnalysisOverlay("), "interactive worker store must remember applied analysis overlays");
  assert(workerIndexStoreSource.includes("getAppliedAnalysisOverlay("), "interactive worker store must expose applied analysis overlays");
  assert(
    interactiveWorkerSource.includes("hashPrecisePreprocessSource(previous.source)"),
    "interactive worker must validate precise snapshot apply against the live document source hash",
  );
  assert(
    queryEngineSource.includes("store.getAppliedAnalysisOverlay(fileId)")
      && queryEngineSource.includes("analysisOverlay === undefined"),
    "query-engine construction must reuse applied analysis overlays when request-local overlay input is omitted",
  );
  assert(interactiveWorkerSource.includes("highlightAnalysisProgress"), "worker must publish highlightAnalysisProgress notifications");
  assert(preciseWorkerSource.includes("computePrecisePreprocessSnapshot"), "precise-analysis worker must compute precise preprocess snapshots");
  assert(preciseWorkerSource.includes("analysisOverlay?.extraMacros"), "precise-analysis worker must forward overlay macro hints into precise preprocess evaluation");
  assert(preciseWorkerSource.includes("setHighlightAnalysisMode"), "precise-analysis worker must accept highlight analysis mode sync");
  assert(preciseWorkerSource.includes("primeDocumentSourceCache"), "precise-analysis worker must accept raw include source cache priming");
  assert(preciseWorkerSource.includes("sourceCacheByFileId"), "precise-analysis worker must maintain a raw include source cache");
  assert(preciseWorkerSource.includes("createPrecisePreprocessStoreContext"), "precise-analysis worker must wrap store access for cached include source lookup");
  assert(preciseWorkerSource.includes("reachableSourceComplete: resolved.reachableSource.complete"), "precise-analysis worker must return precise snapshot completeness metadata");
  assert(preciseWorkerSource.includes("reachableSourceMissingCount: resolved.reachableSource.missingCount"), "precise-analysis worker must return precise snapshot missing-source counts");
  assert(preciseWorkerSource.includes("requiredSourceComplete: resolved.requiredSource.requiredSourceComplete"), "precise-analysis worker must return actual-demand completeness metadata");
  assert(preciseWorkerSource.includes("requiredSourceMissingCount: resolved.requiredSource.requiredSourceMissingCount"), "precise-analysis worker must return actual-demand missing-source counts");
  assert(preciseWorkerSource.includes("requiredSourceFileIds: resolved.requiredSource.requiredSourceFileIds"), "precise-analysis worker must return actual-demand required source ids");
  assert(preciseWorkerSource.includes("missingRequiredSourceFileIds: resolved.requiredSource.missingRequiredSourceFileIds"), "precise-analysis worker must return actual-demand missing source ids");
  assert(
    !preciseWorkerSource.includes("function createHighlightAnalysisProgressReporter(")
      && !preciseWorkerSource.includes("function publishHighlightAnalysisProgress(")
      && !preciseWorkerSource.includes("function trackHighlightAnalysisVisit(")
      && !preciseWorkerSource.includes("function flushHighlightAnalysisProgress(")
      && !preciseWorkerSource.includes("function resolveIncludeGraph(")
      && !preciseWorkerSource.includes("function shouldIgnoreIncomingDocument(")
      && preciseWorkerSource.includes("resolveWorkerIncludeGraph")
      && preciseWorkerSource.includes("normalizeWorkerDocumentSource")
      && preciseWorkerSource.includes("createHighlightAnalysisProgressReporter"),
    "precise-analysis-worker.ts must consume shared progress/document helpers while staying a single worker entrypoint",
  );
  assert(layoutSource.includes("data-svv2-highlight-settings-preset-select"), "layout must render preset-select host");
  assert(layoutSource.includes("data-svv2-highlight-settings-close"), "layout must render highlight-settings close button");
  assert(layoutSource.includes("data-svv2-highlight-settings-group-toggle"), "layout must render precision-toggle host");
  assert(layoutSource.includes("data-svv2-highlight-settings-background-toggle"), "layout must render background precise preparation toggle host");
  assert(layoutSource.includes("data-svv2-highlight-settings-range-toggle"), "layout must render inactive-branch-range toggle host");
  assert(layoutSource.includes("data-svv2-highlight-settings-clear-symbol-cache"), "layout must render symbol-cache clear action");
  assert(layoutSource.includes("data-svv2-highlight-settings-reset-settings"), "layout must render detailed-settings reset action");
  assert(layoutSource.includes("data-svv2-highlight-settings-reset-workspace"), "layout must render workspace-data reset action");
  assert(layoutSource.includes("shader-viewer-v2-highlight-settings-maintenance"), "layout must render bottom maintenance settings section");
  assert(layoutSource.includes("data-svv2-highlight-settings-macro-tab-presets"), "layout must render macro presets subtab");
  assert(layoutSource.includes("data-svv2-highlight-settings-macro-tab-individual"), "layout must render macro individual subtab");
  assert(layoutSource.includes("data-svv2-highlight-settings-macro-panel-presets"), "layout must render macro presets subpanel");
  assert(layoutSource.includes("data-svv2-highlight-settings-macro-panel-individual"), "layout must render macro individual subpanel");
  assert(layoutSource.includes("data-svv2-highlight-settings-bridge-manual-group"), "layout must render manual HLSL analyzer group");
  assert(layoutSource.includes("data-svv2-highlight-settings-macro-sections"), "layout must render macro-sections host");
  assert(layoutSource.includes("data-svv2-loading-stack"), "layout must render loading-stack host");
  assertSourceOrder(
    layoutSource,
    [
      "data-svv2-highlight-settings-group-toggle",
      "data-svv2-highlight-settings-background-toggle",
      "data-svv2-highlight-settings-range-toggle",
      "data-svv2-highlight-settings-clear-symbol-cache",
      "data-svv2-highlight-settings-clear-cache",
      "data-svv2-highlight-settings-reset-settings",
      "data-svv2-highlight-settings-reset-workspace",
    ],
    "general tab must keep maintenance rows grouped after the core highlight toggles",
  );
  assertSourceOrder(
    layoutSource,
    [
      "data-svv2-highlight-settings-bridge-host-select",
      "data-svv2-highlight-settings-bridge-manual-group",
      "data-svv2-highlight-settings-bridge-manual-select",
      "data-svv2-highlight-settings-macro-tab-presets",
      "data-svv2-highlight-settings-preset-select",
      "data-svv2-highlight-settings-macro-sections",
    ],
    "analyzer tab must keep host -> manual HLSL group -> macro tabs -> preset -> macro control order",
  );
  assert(
    bootstrapAnalysisContextBridgeCompositeSource.includes("listVirtualWorkspaceFiles(state.virtualWorkspace)")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("file.language !== \"shaderlab\"")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("isHlslFamilyFile(file.fileId, file.path)"),
    "analysis bridge must include virtual shader hosts and virtual HLSL-family files in bridge candidate collection",
  );
  assert(
    bootstrapSource.includes("composeIncludeGraph(state)")
      && bootstrapSource.includes("state.virtualIncludeEdgesBySource")
      && bootstrapEditorDocumentControllerSource.includes("updateVirtualFileSource(")
      && bootstrapEditorDocumentControllerSource.includes("persistVirtualWorkspaceState(state.virtualWorkspace)")
      && bootstrapEditorDocumentControllerSource.includes("deps.rebuildVirtualIncludeEdgesForFile(state, fileId)")
      && bootstrapEditorDocumentControllerSource.includes("await deps.syncIncludeGraphToWorker(state)")
      && bootstrapEditorDocumentControllerSource.includes("client: state.lsClient")
      && bootstrapEditorDocumentControllerSource.includes("client: state.preciseAnalysisClient"),
    "virtual file edits must rebuild merged include graph and sync both workers together",
  );
  assert(
    bootstrapHighlightUiSource.includes("onResetWorkspaceData")
      && bootstrapHighlightControllerSource.includes("resetWorkspaceDataFromUi")
      && bootstrapHighlightControllerSource.includes("deps.resetWorkspaceData()")
      && bootstrapWorkbenchControllerSource.includes("resetWorkspaceData: () => workspace.resetWorkspaceData()")
      && bootstrapWorkspaceRuntimeControllerSource.includes("async function resetWorkspaceData()")
      && bootstrapWorkspaceRuntimeControllerSource.includes("clearPersistedVirtualWorkspaceState(state.virtualWorkspace.storageKey)")
      && bootstrapWorkspaceRuntimeControllerSource.includes("resetVirtualWorkspaceState(state.virtualWorkspace)")
      && bootstrapWorkspaceRuntimeControllerSource.includes("persistAnalysisBridgeSettings(state.manifest.versionDir, state.analysisBridgeSettingsByFileId)")
      && bootstrapWorkspaceRuntimeControllerSource.includes("removedVirtualFileIds")
      && bootstrapWorkspaceRuntimeControllerSource.includes("safeSessionStorageRemove(toWorkbenchSessionStorageKey(state.manifest.versionDir, \"code\"))")
      && bootstrapWorkspaceRuntimeControllerSource.includes("safeSessionStorageRemove(toWorkbenchSessionStorageKey(state.manifest.versionDir, \"edit\"))"),
    "workspace reset must clear persisted virtual workspace state, virtual-file bridge settings, and workspace editor sessions through a single runtime flow",
  );
  assert(
    symbolIndexLoaderSource.includes("export async function loadProjectSymbolsWithCache")
      && symbolIndexLoaderSource.includes("const progressMessage =")
      && symbolIndexLoaderSource.includes("const tasks = buildChunkTasks")
      && symbolIndexLoaderSource.includes("aggregateChunkResults")
      && symbolIndexLoaderSource.includes("openSymbolTableCache")
      && !symbolIndexLoaderSource.includes("function readHydrationCheckpoint(")
      && !symbolIndexLoaderSource.includes("async function openCache(")
      && !symbolIndexLoaderSource.includes("async function readCachedJson(")
      && !symbolIndexLoaderSource.includes("async function loadIndexContext(")
      && !symbolIndexLoaderSource.includes("async function loadChunkForTask(")
      && !symbolIndexLoaderSource.includes("async function purgeStaleCacheEntries(")
      && !symbolIndexLoaderSource.includes("safeSessionStorageGet")
      && !symbolIndexLoaderSource.includes("fetchJsonWithRetry"),
    "symbol-index-loader.ts must stay a thin hydration facade over extracted shared/checkpoint/cache/transport helpers",
  );
  assert(
    symbolIndexLoaderSharedSource.includes("function buildIndexCacheKey(")
      && symbolIndexLoaderSharedSource.includes("function buildChunkCacheKey(")
      && symbolIndexLoaderSharedSource.includes("function resolveBuildVersion(")
      && symbolIndexLoaderSharedSource.includes("function validateChunkBuildIdentity(")
      && symbolIndexLoaderSharedSource.includes("function createEmptyDomainBuckets("),
    "symbol-index-loader-shared.ts must own loader types, cache-key builders, build-version resolution, and chunk validation helpers",
  );
  assert(
    symbolIndexLoaderCheckpointSource.includes("function readHydrationCheckpoint(")
      && symbolIndexLoaderCheckpointSource.includes("function writeHydrationCheckpoint(")
      && symbolIndexLoaderCheckpointSource.includes("function clearHydrationCheckpoint(")
      && symbolIndexLoaderCheckpointSource.includes("function isHydrationCheckpointCompatible(")
      && symbolIndexLoaderCheckpointSource.includes("function buildHydrationCheckpointChunkKey("),
    "symbol-index-loader-checkpoint.ts must own hydration checkpoint lifecycle helpers",
  );
  assert(
    symbolIndexLoaderCacheSource.includes("openSymbolTableCache")
      && symbolIndexLoaderCacheSource.includes("readCachedJson")
      && symbolIndexLoaderCacheSource.includes("writeCachedJson")
      && symbolIndexLoaderCacheSource.includes("purgeStaleCacheEntries")
      && symbolIndexLoaderCacheSource.includes("function isCacheExpired("),
    "symbol-index-loader-cache.ts must own cache API access, TTL handling, and stale cache purge",
  );
  assert(
    symbolIndexLoaderTransportSource.includes("loadIndexContext")
      && symbolIndexLoaderTransportSource.includes("loadIndexContextsByEntries")
      && symbolIndexLoaderTransportSource.includes("loadChunkPayloadForTask")
      && symbolIndexLoaderTransportSource.includes("mapWithConcurrency")
      && symbolIndexLoaderTransportSource.includes("fetchJsonWithRetry"),
    "symbol-index-loader-transport.ts must own retrying fetch, index-context loading, chunk loading, and bounded concurrency helpers",
  );
  assert(
    runtimeTraceSource.includes("traceRuntime")
      && runtimeTraceSource.includes("RUNTIME_TRACE_STORAGE_KEY")
      && runtimeTraceSource.includes("RUNTIME_TRACE_QUERY_PARAM")
      && runtimeTraceSource.includes("DEFAULT_RUNTIME_TRACE_ENABLED")
      && bootstrapSource.includes("function triggerFileDownload(")
      && bootstrapSource.includes("traceRuntime(\"bootstrap\", \"mount-start\")")
      && bootstrapWorkerClientsSource.includes("traceRuntime(\"bootstrap\", \"worker-init-start\"")
      && lsClientSource.includes("traceRuntime(\"worker-client\", \"request-dispatch\"")
      && preprocessAnalysisRuntimeSource.includes("traceRuntime(\"highlight\", \"ensure-interactive-accuracy-ready\"")
      && bootstrapEditorDocumentControllerSource.includes("traceRuntime(\"document\", \"open-file-start\"")
      && bootstrapInteractiveRequestExecutorSource.includes("traceRuntime(\"monaco\", \"interactive-request-start\"")
      && bootstrapInteractiveRequestExecutorSource.includes("traceRuntime(\"monaco\", \"interactive-request-complete\"")
      && bootstrapInteractiveRequestExecutorSource.includes("requestElapsedMs")
      && bootstrapInteractiveRequestExecutorSource.includes("totalElapsedMs")
      && bootstrapMonacoRegistrationControllerSource.includes("traceInteractiveAccuracy"),
    "runtime tracing must be centrally wrapped and wired through bootstrap, worker init, LS request flow, highlight orchestration, and document/Monaco entrypoints",
  );
  assert(
    bootstrapModelRegistrySource.includes("getLiveModelForFile")
      && bootstrapModelRegistrySource.includes("getTrackedModelVersion")
      && bootstrapModelRegistrySource.includes("getTrackedModelVersionEntries")
      && bootstrapDocumentSourceControllerSource.includes("captureStaticDocumentSnapshot")
      && bootstrapDocumentSourceControllerSource.includes("snapshot-payload-fallback")
      && bootstrapDocumentSourceControllerSource.includes("current-file-no-live-model")
      && bootstrapDocumentSourceControllerSource.includes("tracked-file-no-live-model")
      && bootstrapModelLifecycleControllerSource.includes("captureLiveModelSnapshot")
      && bootstrapModelLifecycleControllerSource.includes("registerEditorModelListeners")
      && bootstrapModelLifecycleControllerSource.includes("ensureModel")
      && bootstrapModelRegistrySource.includes("tryGetModelFileId")
      && bootstrapModelRegistrySource.includes("model-registry-repair")
      && bootstrapRuntimeStateSource.includes("modelState:")
      && bootstrapRuntimeStateSource.includes("versionByFileId")
      && bootstrapEditorDocumentControllerSource.includes("getTrackedModelFileIds")
      && bootstrapEditorDocumentControllerSource.includes("handleLiveModelContentChanged")
      && bootstrapEditorDocumentControllerSource.includes("captureStaticDocumentSnapshot")
      && bootstrapEditorDocumentControllerSource.includes("captureLiveModelSnapshot")
      && preprocessAnalysisRuntimeSource.includes("getLiveModelForFile")
      && preprocessAnalysisRuntimeSource.includes("captureLiveModelSnapshot")
      && bootstrapInteractiveRequestExecutorSource.includes("resolveModelFileIdFromUri")
      && bootstrapInteractiveRequestExecutorSource.includes("captureLiveModelSnapshot")
      && bootstrapWorkspaceRuntimeSyncSource.includes("disposeModelForFile")
      && bootstrapWorkbenchPagesActionsSource.includes("tryGetModelFileId")
      && !bootstrapEditorDocumentControllerSource.includes("function getLiveModelForFile(")
      && !bootstrapEditorDocumentControllerSource.includes("registerModelSync")
      && !bootstrapEditorDocumentControllerSource.includes("captureDocumentSnapshot")
      && !bootstrapEditorDocumentControllerSource.includes("async function loadFilePayload(")
      && !bootstrapEditorDocumentControllerSource.includes("async function ensureModel(")
      && !bootstrapMonacoRegistrationControllerSource.includes("editorDocument.captureDocumentSnapshot")
      && !bootstrapMonacoRegistrationControllerSource.includes("function getModelFileId("),
    "bootstrap-derived controllers must route model identity through model-registry, keep payload fallback in document-source, and keep live lifecycle in model-lifecycle",
  );
  assert(
    bootstrapSource.includes("runBootstrapStartupFlow(state")
      && bootstrapStartupFlowSource.includes("runBootstrapStartupFlow")
      && bootstrapStartupFlowSource.includes("initializeWorkers")
      && bootstrapStartupFlowSource.includes("registerWorkerListeners")
      && bootstrapStartupFlowSource.includes("configureEmptyProjectState")
      && bootstrapStartupFlowSource.includes("registerRuntime")
      && bootstrapStartupFlowSource.includes("scheduleProjectSymbolHydration")
      && !bootstrapSource.includes("const hasExplicitDeepLinkLocation =")
      && !bootstrapSource.includes("workbenchController.readSessionSnapshot")
      && !bootstrapSource.includes("highlightController.registerWorkerListeners()"),
    "bootstrap must hand off post-controller startup sequencing to startup-flow.ts instead of keeping inline restore/init/open logic",
  );
  assert(
    bootstrapSource.includes("createDocumentSourceController(state)")
      && bootstrapSource.includes("createModelLifecycleController(state")
      && bootstrapSource.includes("captureLiveModelSnapshot: (_state, fileId) => requireMountedModelLifecycleController().captureLiveModelSnapshot(fileId)")
      && bootstrapSource.includes("captureStaticDocumentSnapshot: (_state, fileId) => documentSourceController.captureStaticDocumentSnapshot(fileId)")
      && bootstrapSource.includes("loadFilePayload: (_state, fileId) => documentSourceController.loadFilePayload(fileId)")
      && bootstrapSource.includes("modelLifecycleController.registerEditorModelListeners();"),
    "bootstrap.ts must wire document-source and model-lifecycle controllers and register lifecycle listeners through the startup flow",
  );
  assert(
    bootstrapSource.includes("createProjectSymbolHydrationController(state")
      && bootstrapSource.includes("controller: \"project-symbol-hydration\"")
      && bootstrapProjectSymbolHydrationControllerSource.includes("project-symbol-hydration-start")
      && bootstrapProjectSymbolHydrationControllerSource.includes("project-symbol-load-failed")
      && bootstrapProjectSymbolHydrationControllerSource.includes("project-symbol-configure-failed")
      && bootstrapProjectSymbolHydrationControllerSource.includes("project-symbol-install-success")
      && bootstrapProjectSymbolHydrationControllerSource.includes("tryRestoreInstalledProjectSymbols")
      && bootstrapProjectSymbolHydrationControllerSource.includes("projectSymbolRefreshFailed")
      && bootstrapProjectSymbolHydrationControllerSource.includes("projectSymbolLastFailurePhase")
      && bootstrapProjectSymbolHydrationControllerSource.includes("projectSymbolLastFailureKind")
      && bootstrapProjectSymbolHydrationControllerSource.includes("servedTreeMismatch")
      && bootstrapProjectSymbolHydrationControllerSource.includes("projectSymbolLastFailureMessage")
      && bootstrapRuntimeStateSource.includes("projectSymbolRefreshFailed")
      && bootstrapRuntimeStateSource.includes("projectSymbolLastFailurePhase")
      && bootstrapRuntimeStateSource.includes("projectSymbolLastFailureKind")
      && bootstrapRuntimeStateSource.includes("projectSymbolLastFailureMessage")
      && !bootstrapSource.includes("async function hydrateProjectSymbolsInBackground(")
      && !bootstrapSource.includes("async function requestProjectSymbolHydration("),
    "project symbol hydration must live in its extracted controller, split load/configure/install phases, and preserve refresh-warning state plus structured load failure kinds",
  );
  assert(
    !bootstrapMonacoRegistrationControllerSource.includes("state.modelState.")
      && !bootstrapPreprocessControllerSource.includes("state.modelState.")
      && !bootstrapEditorDocumentControllerSource.includes("state.modelState.")
      && !bootstrapWorkspaceRuntimeSyncSource.includes("state.modelState."),
    "only runtime-state, model-registry, and model-lifecycle should touch state.modelState directly",
  );
  assertSourceOrder(
    bootstrapStartupFlowSource,
    [
      "await initializeWorkers();",
      "workbenchController.registerVirtualWorkspaceFiles();",
      "highlightController.registerWorkerListeners();",
      "await configureEmptyProjectState();",
      "await registerRuntime();",
      "scheduleProjectSymbolHydration();",
    ],
    "startup-flow.ts must keep worker init, restore, listener attach, runtime registration, and background hydration in the documented order",
  );
  assert(
    bootstrapHighlightControllerSource.includes("createHighlightPreprocessController")
      && bootstrapHighlightControllerSource.includes("registerWorkerListeners")
      && bootstrapHighlightControllerSource.includes("inferBridgeHostHighlightPresetId")
      && bootstrapHighlightControllerSource.includes("shouldAutoSyncBridgeHostPreset")
      && bootstrapHighlightControllerSource.includes("applyBridgeHostSelection")
      && bootstrapHighlightControllerSource.includes("clearProjectSymbolCachesFromUi")
      && bootstrapHighlightControllerSource.includes("resetDetailedSettingsToDefaults")
      && bootstrapHighlightControllerSource.includes("onRefreshAnalyzer")
      && bootstrapHighlightControllerSource.includes("onSwitchHighlightSettingsTab")
      && bootstrapHighlightControllerSource.includes("onSwitchHighlightSettingsMacroTab")
      && bootstrapHighlightControllerSource.includes("onClearProjectSymbolCaches")
      && bootstrapHighlightControllerSource.includes("onResetDetailedSettings")
      && bootstrapHighlightControllerSource.includes("addCustomHighlightMacro")
      && bootstrapHighlightControllerSource.includes("removeCustomHighlightMacro")
      && bootstrapHighlightControllerSource.includes("status.highlightSettings.macros.invalidName")
      && bootstrapHighlightControllerSource.includes("status.highlightSettings.macros.builtinConflict")
      && bootstrapHighlightControllerSource.includes("onSelectBridgeHost")
      && bootstrapHighlightControllerSource.includes("onSelectBridgeProgram")
      && bootstrapHighlightControllerSource.includes("onAddBridgeManualFile")
      && bootstrapHighlightControllerSource.includes("onRemoveBridgeManualFile")
      && bootstrapHighlightControllerSource.includes("onResetBridge")
      && bootstrapHighlightControllerSource.includes("getResolvedAnalysisBridgeState")
      && bootstrapHighlightControllerSource.includes("refreshAnalysisBridgeStateForFile")
      && bootstrapHighlightControllerSource.includes("applyAnalysisBridgeSettingsForFile")
      && bootstrapHighlightControllerSource.includes("handleActiveFileChanged")
      && bootstrapHighlightControllerSource.includes("beginProgressiveInteractiveAccuracy")
      && bootstrapHighlightControllerSource.includes("ensureRootPreciseReady")
      && bootstrapHighlightControllerSource.includes("ensureStrictInteractiveAccuracyReady")
      && bootstrapHighlightControllerSource.includes("ensureInteractiveAccuracyReady")
      && bootstrapHighlightControllerSource.includes("ensureNavigationReady")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsCloseEl.addEventListener")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsBackgroundPrepToggleEl.addEventListener")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsRangeToggleEl.addEventListener")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsClearSymbolCacheEl.addEventListener")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsResetSettingsEl.addEventListener")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsMacroTabPresetsEl.addEventListener")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsMacroTabIndividualEl.addEventListener")
      && bootstrapHighlightUiCompositeSource.includes("syncHighlightSettingsMacroTabs(state)")
      && bootstrapHighlightUiCompositeSource.includes("isDefaultBridgeSettings")
      && bootstrapHighlightUiCompositeSource.includes("renderAnalysisBridgeControls")
      && bootstrapHighlightUiCompositeSource.includes("ANALYSIS_BRIDGE_ALL_PROGRAMS_VALUE")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsTabAnalyzerEl")
      && bootstrapHighlightUiCompositeSource.includes("highlightSettingsPanelAnalyzerEl")
      && bootstrapHighlightUiCompositeSource.includes("onSelectBridgeHost")
      && bootstrapHighlightUiCompositeSource.includes("onSelectBridgeProgram")
      && bootstrapHighlightUiCompositeSource.includes("onAddBridgeManualFile")
      && bootstrapHighlightUiCompositeSource.includes("onAddCustomHighlightMacro")
      && bootstrapHighlightUiCompositeSource.includes("onRemoveCustomHighlightMacro")
      && bootstrapHighlightUiCompositeSource.includes("onResetBridge")
      && bootstrapHighlightUiCompositeSource.includes("layout.highlightSettings.sections.savedCustom.addPlaceholder")
      && bootstrapHighlightUiCompositeSource.includes("layout.highlightSettings.sections.savedCustom.remove")
      && bootstrapHighlightUiCompositeSource.includes("layout.highlightSettings.state.on")
      && bootstrapHighlightMacroStateSource.includes("getEnabledHighlightMacroList")
      && bootstrapHighlightMacroStateSource.includes("persistHighlightMacroSettings")
      && bootstrapHighlightMacroStateSource.includes("rememberSavedCustomHighlightMacros")
      && layoutSource.includes("data-svv2-highlight-settings-tab-analyzer")
      && layoutSource.includes("data-svv2-highlight-settings-panel-analyzer")
      && layoutSource.includes("data-svv2-highlight-settings-bridge-host")
      && layoutSource.includes("data-svv2-highlight-settings-bridge-manual-add")
      && bootstrapWorkerClientsSource.includes("setExternalMacros")
      && bootstrapWorkerClientsSource.includes("setHighlightAnalysisMode")
      && bootstrapSettingsSource.includes("resolvePreciseBranchTrackingEnabled")
      && bootstrapSettingsSource.includes("resolveInactiveBranchRangeDimmingEnabled")
      && bootstrapWorkerClientsSource.includes("setPreprocessSnapshotCacheDebugMode")
      && bootstrapInteractiveProgressiveSessionSource.includes("createInteractiveProgressiveSessionController")
      && bootstrapInteractiveStatusOverlaySource.includes("createInteractiveStatusOverlayController")
      && bootstrapInteractiveStatusOverlaySource.includes("interactive.progressive.status.precise")
      && i18nSource.includes("\"interactive.progressive.hover.pending\"")
      && i18nSource.includes("\"interactive.progressive.completion.pending\"")
      && i18nSource.includes("\"interactive.progressive.signature.pending\"")
      && i18nSource.includes("\"interactive.progressive.status.fast\"")
      && i18nSource.includes("\"interactive.progressive.status.precise\"")
      && i18nSource.includes("\"layout.highlightSettings.tabs.analyzer\"")
      && i18nSource.includes("\"layout.highlightSettings.symbolCacheClear.title\"")
      && i18nSource.includes("\"layout.highlightSettings.symbolCacheClear.button\"")
      && i18nSource.includes("\"layout.highlightSettings.reset.title\"")
      && i18nSource.includes("\"layout.highlightSettings.reset.button\"")
      && i18nSource.includes("\"layout.highlightSettings.macros.tabs.presets\"")
      && i18nSource.includes("\"layout.highlightSettings.macros.tabs.individual\"")
      && i18nSource.includes("\"layout.highlightSettings.macros.individual.description\"")
      && i18nSource.includes("\"layout.highlightSettings.analyzer.host.title\"")
      && i18nSource.includes("\"layout.highlightSettings.analyzer.program.all\"")
      && i18nSource.includes("\"layout.highlightSettings.analyzer.summary.boundAll\"")
      && bootstrapSource.includes("renderLoadingLabelContent")
      && bootstrapSource.includes("createHighlightPreprocessController")
      && bootstrapSource.includes("resolveBootstrapRouting")
      && bootstrapSource.includes("resolveBootstrapSettings")
      && bootstrapSource.includes("root.setAttribute(\"data-svv2-version-dir\", versionDir)")
      && bootstrapSource.includes("createRuntimeState")
      && bootstrapSource.includes("initializeWorkerClients")
      && bootstrapRuntimeStateSource.includes("createRuntimeState")
      && bootstrapRuntimeStateSource.includes("createMonacoEventEmitter")
      && bootstrapRuntimeStateSource.includes("semanticTokensDidChange")
      && bootstrapRuntimeStateSource.includes("highlightAnalysisQueuedPopupTimerId")
      && bootstrapRuntimeStateSource.includes("highlightAnalysisQueuedPopupTaskKey")
      && bootstrapRuntimeStateSource.includes("HighlightSettingsTabId")
      && bootstrapRuntimeStateSource.includes("AnalysisBridgeSettings")
      && bootstrapRuntimeStateSource.includes("analysisBridgeSettingsByFileId")
      && bootstrapRuntimeStateSource.includes("analysisBridgeResolvedStateByFileId")
      && bootstrapRuntimeStateSource.includes("highlightSettingsActiveTab")
      && bootstrapSettingsSource.includes("readStoredAnalysisBridgeSettings")
      && bootstrapSettingsSource.includes("persistAnalysisBridgeSettings")
      && bootstrapAnalysisBridgeSettingsSource.includes("DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID")
      && bootstrapSource.includes("storedAnalysisBridgeSettings: settings.storedAnalysisBridgeSettings")
      && bootstrapRuntimeStateSource.includes("progressiveInteractiveSessionByKind")
      && bootstrapRuntimeStateSource.includes("preciseActiveIncludeTargetsByFileId")
      && bootstrapRuntimeStateSource.includes("interactiveOverlayCoverageByFileId")
      && bootstrapRuntimeStateSource.includes("rootWarmupPlannerStateByFileId")
      && bootstrapRuntimeStateSource.includes("PreciseDemandCompletenessState")
      && bootstrapRuntimeStateSource.includes("preciseDemandCompletenessByFileId")
      && bootstrapRuntimeStateSource.includes("augmentTargetFileIds")
      && bootstrapEditorDocumentControllerSource.includes("semantic-tokens-provider-invalidate")
      && !bootstrapRuntimeStateSource.includes("interactiveOverlayAnalysisKeyByFileId")
      && !bootstrapSource.includes("prepareInteractiveFileRequest")
      && !bootstrapSource.includes("runWithHighlightAnalysisBusyUi")
      && !bootstrapSource.includes("ensurePreciseAnalysisReadyForNavigation")
      && !bootstrapSource.includes("refreshInactiveBranchRangeDecorationsForActiveFile")
      && !bootstrapSource.includes("highlightSettingsCloseEl.addEventListener")
      && macroControlsSource.includes("shader-viewer-v2.highlight.externalMacros.v1"),
    "bootstrap must split highlight precision mode, carry snapshots into interactive reads, drive the background precise worker, and expose preprocess-analysis busy handling",
  );
  assertSourceOrder(
    bootstrapHighlightUiCompositeSource,
    [
      '{ presetId: "baseline-none" as HighlightMacroPresetId',
      '{ presetId: "custom" as HighlightMacroPresetId',
      '{ presetId: "lit-default" as HighlightMacroPresetId',
    ],
    "macro preset picker must render visible presets in none -> custom -> lit order while keeping lit as the default selected preset",
  );
  assert(
    bootstrapPreprocessControllerSource.includes("createInteractiveAccuracyRouter")
      && bootstrapPreprocessControllerSource.includes("createPreciseSnapshotSyncController")
      && bootstrapPreprocessControllerSource.includes("createPreprocessTaskQueueController")
      && bootstrapPreprocessControllerSource.includes("runWithBusyUi")
      && bootstrapPreprocessControllerSource.includes("refreshAnalysisBridgeStateForFile")
      && bootstrapPreprocessControllerSource.includes("applyAnalysisBridgeSettingsForFile")
      && bootstrapPreprocessControllerSource.includes("setHighlightSettingsActiveTab")
      && !bootstrapPreprocessControllerSource.includes("buildPreciseInteractiveDecision")
      && !bootstrapPreprocessControllerSource.includes("buildRootPreciseDecision")
      && !bootstrapPreprocessControllerSource.includes("extractActiveIncludeTargetsFromSnapshot")
      && !bootstrapPreprocessControllerSource.includes("computePrecisePreprocessSnapshot")
      && !bootstrapPreprocessControllerSource.includes("applyPrecisePreprocessSnapshot"),
    "preprocess-analysis-controller.ts must be a thin composition facade over extracted accuracy, overlay, queue, and precise-sync modules",
  );
  assert(
    bootstrapAnalysisContextBridgeCompositeSource.includes("createDefaultAnalysisBridgeSettings")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("resolveAnalysisBridgeOverlay")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("resolveAnalysisBridgeOverlaySignature")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("isStrictAnalysisBridgeReady")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("refreshAnalysisBridgeState")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("collectRecursiveIncludeTargets")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("collectBridgeIncludeChains")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("collectCommonShortestAutoBridgeSignatures")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("selectAutoBridgeCandidates")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("buildCollapsedCommonBridgeIncludeChains")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("shortestChainSignatureKeys")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("hostProgramResolution = \"auto\"")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("strictReady = false")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("hostProgramResolution")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("includeAllHostPrograms")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("hostProgramBlockIds")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("manualExtraFileIds")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("bridgeIncludeChains")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("includeLine")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("hostContext: normalizeAnalysisBridgeHostContext({")
      && bootstrapAnalysisContextBridgeCompositeSource.includes("mode: \"host-bridge\""),
    "analysis-context-bridge.ts must own host/pass bridge derivation, overlay shaping, and persisted bridge-state resolution",
  );
  assert(
    analysisBridgeHostContextSource.includes("normalizeAnalysisBridgeHostContext")
      && analysisBridgeHostContextSource.includes("normalizeAnalysisBridgeIncludeChains")
      && analysisBridgeHostContextSource.includes("bridgeIncludeChains")
      && analysisBridgeHostContextSource.includes("includeLine"),
    "analysis-bridge-host-context.ts must own the shared bridge hostContext shape and normalization",
  );
  assert(
    i18nSource.includes("layout.highlightSettings.analyzer.summary.boundAutoShared")
      && i18nSource.includes("layout.highlightSettings.analyzer.program.autoValueShared")
      && bootstrapHighlightUiCompositeSource.includes("boundAutoShared")
      && bootstrapHighlightUiCompositeSource.includes("autoValueShared"),
    "analyzer bridge UI must expose shared auto-context copy when auto inference collapses equivalent host blocks",
  );
  assert(
    bootstrapPreprocessOverlayStateSource.includes("buildPreciseInteractiveDecision")
      && bootstrapPreprocessOverlayStateSource.includes("buildBestEffortPreciseAnalysisOverlay")
      && bootstrapPreprocessOverlayStateSource.includes("buildRootPreciseDecision")
      && bootstrapPreprocessOverlayStateSource.includes("buildStrictRootPreciseDecision")
      && bootstrapPreprocessOverlayStateSource.includes("resolveAnalysisBridgeOverlaySignature")
      && bootstrapPreprocessOverlayStateSource.includes("resolveAnalysisBridgeOverlay(state, fileId)")
      && bootstrapPreprocessOverlayStateSource.includes("isStrictAnalysisBridgeReady")
      && bootstrapPreprocessOverlayStateSource.includes("isStrictRootPreciseReadyForFile")
      && bootstrapPreprocessOverlayStateSource.includes("storePreciseDemandCompletenessState")
      && bootstrapPreprocessOverlayStateSource.includes("extractActiveIncludeTargetsFromSnapshot")
      && bootstrapPreprocessOverlayStateSource.includes("planRootWarmupTargets")
      && bootstrapPreprocessOverlayStateSource.includes("includeDirectives")
      && bootstrapPreprocessOverlayStateSource.includes("analysisOverlay: buildBestEffortPreciseAnalysisOverlay(")
      && bootstrapPreprocessOverlayStateSource.includes("interactiveOverlayCoverageByFileId")
      && bootstrapPreprocessOverlayStateSource.includes("rootWarmupPlannerStateByFileId")
      && bootstrapPreprocessOverlayStateSource.includes("resolveRootWarmupPlannerAugmentTargets")
      && bootstrapPreprocessOverlayStateSource.includes("storeRootWarmupPlannerAugmentTargets")
      && bootstrapPreprocessOverlayStateSource.includes("stickyAugmentTargetCount")
      && !bootstrapPreprocessOverlayStateSource.includes("sticky-fallback")
      && !bootstrapPreprocessOverlayStateSource.includes("mode: \"full-closure\"")
      && bootstrapPreprocessTaskQueueSource.includes("syncQueuedPreprocessTaskPopup")
      && bootstrapPreprocessTaskQueueSource.includes("popupPolicy: \"auto\"")
      && bootstrapPreprocessTaskQueueSource.includes("precise-include-source-prime")
      && bootstrapPreprocessTaskQueueSource.includes("demandCompleteness")
      && bootstrapPreprocessTaskQueueSource.includes("isStrictRootPreciseReadyForFile")
      && bootstrapPreprocessTaskQueueSource.includes("existing.demandCompleteness = \"strict-complete\"")
      && bootstrapPreprocessTaskQueueSource.includes("planRootWarmupTargets(state, fileId, analysisKey, 240)")
      && bootstrapPreprocessTaskQueueSource.includes("runPreciseIncludeSourcePrimeTask(fileId, analysisKey, targetFileId, priority)")
      && bootstrapPreprocessTaskQueueSource.includes("precise-warmup-plan")
      && bootstrapPreprocessTaskQueueSource.includes("plannerModeReason")
      && bootstrapPreprocessTaskQueueSource.includes("stickyAugmentTargetCount")
      && !bootstrapPreprocessTaskQueueSource.includes("collectTransitiveIncludeTargets(state.includeTargetsBySource, fileId, 240)")
      && bootstrapPreprocessTaskQueueSource.includes("strict-overlay-targets-requested")
      && bootstrapPreprocessTaskQueueSource.includes("targetFileId")
      && bootstrapInteractiveAccuracyRouterSource.includes("buildStrictRootPreciseDecision")
      && bootstrapInteractiveAccuracyRouterSource.includes("resolvePreciseDemandCompletenessState")
      && bootstrapInteractiveAccuracyRouterSource.includes("demandCompleteness: \"strict-complete\"")
      && bootstrapInteractiveAccuracyRouterSource.includes("strict-root-precise-ready")
      && bootstrapInteractiveAccuracyRouterSource.includes("strict-root-precise-incomplete")
      && bootstrapInteractiveAccuracyRouterSource.includes("proceed: false")
      && !bootstrapInteractiveAccuracyRouterSource.includes("buildRootPreciseDecision(")
      && bootstrapInteractiveAccuracyRouterSource.includes("strict-overlay-coverage-hit")
      && bootstrapInteractiveAccuracyRouterSource.includes("strict-overlay-coverage-miss")
      && bootstrapPreciseSnapshotSyncSource.includes("computePrecisePreprocessSnapshot")
      && bootstrapPreciseSnapshotSyncSource.includes("applyPrecisePreprocessSnapshot")
      && bootstrapPreciseSnapshotSyncSource.includes("highlight-macro-catalog")
      && bootstrapPreciseSnapshotSyncSource.includes("getInactiveBranchRanges")
      && bootstrapPreciseSnapshotSyncSource.includes("primeDocumentSourceCache")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-source-cache-primed")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-warmup-stage-a-complete")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-warmup-fallback-start")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-warmup-finalized")
      && bootstrapPreciseSnapshotSyncSource.includes("markPreciseAnalysisState")
      && bootstrapPreciseSnapshotSyncSource.includes("storeRootWarmupPlannerAugmentTargets")
      && bootstrapPreciseSnapshotSyncSource.includes("reachableSourceComplete")
      && bootstrapPreciseSnapshotSyncSource.includes("reachableSourceMissingCount")
      && bootstrapPreciseSnapshotSyncSource.includes("requiredSourceComplete")
      && bootstrapPreciseSnapshotSyncSource.includes("requiredSourceMissingCount")
      && bootstrapPreciseSnapshotSyncSource.includes("missingRequiredSourceFileIds")
      && bootstrapPreciseSnapshotSyncSource.includes("plannerModeReason")
      && bootstrapPreciseSnapshotSyncSource.includes("stickyAugmentTargetCount")
      && bootstrapPreciseSnapshotSyncSource.includes("fallbackStarted")
      && bootstrapPreciseSnapshotSyncSource.includes("MAX_PRECISE_WARMUP_EXACT_MISSING_ROUNDS")
      && bootstrapPreciseSnapshotSyncSource.includes("MAX_STRICT_COMPLETE_EXACT_MISSING_ROUNDS")
      && bootstrapPreciseSnapshotSyncSource.includes("exactMissingRoundCount")
      && bootstrapPreciseSnapshotSyncSource.includes("collectExactMissingTargets")
      && bootstrapPreciseSnapshotSyncSource.includes("resolveDemandCompleteness() === \"strict-complete\"")
      && bootstrapPreciseSnapshotSyncSource.includes("storePreciseDemandCompletenessState")
      && bootstrapPreciseSnapshotSyncSource.includes("stoppedByNoProgress")
      && bootstrapPreciseSnapshotSyncSource.includes("stoppedByRoundCap")
      && bootstrapPreciseSnapshotSyncSource.includes("round: exactMissingRoundCount")
      && bootstrapPreciseSnapshotSyncSource.includes("rootPreciseReadyElapsedMs")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-source-cache-prime-skip-noncurrent")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-warmup-abort-noncurrent")
      && bootstrapPreciseSnapshotSyncSource.includes("resolveDemandCompleteness() !== \"strict-complete\"")
      && bootstrapPreciseSnapshotSyncSource.includes("state.documentState.currentFileId !== fileId")
      && bootstrapPreciseSnapshotSyncSource.includes("applyMode =")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-snapshot-applied")
      && bootstrapPreciseSnapshotSyncSource.includes("precise-snapshot-apply-skipped")
      && bootstrapPreciseSnapshotSyncSource.includes("documentSnapshot")
      && !bootstrapPreciseSnapshotSyncSource.includes("fallbackTargetFileIds")
      && preprocessAnalysisRuntimeSource.includes("highlightAnalysisProgressToken")
      && preprocessAnalysisRuntimeSource.includes("backgroundPrecisePreparationEnabled")
      && preprocessAnalysisRuntimeSource.includes("requestPreciseAnalysisWarmupForFile")
      && preprocessAnalysisRuntimeSource.includes("requestPreciseInteractiveOverlayForFile")
      && preprocessAnalysisRuntimeSource.includes("ensureNavigationReady")
      && preprocessAnalysisRuntimeSource.includes("taskQueue.cancelQueuedPreprocessTasks((task) => {")
      && preprocessAnalysisRuntimeSource.includes("task.kind === \"interactive-include-preload\"")
      && preprocessAnalysisRuntimeSource.includes("task.kind === \"precise-include-source-prime\"")
      && preprocessAnalysisRuntimeSource.includes("task.kind === \"precise-preprocess\"")
      && preprocessAnalysisRuntimeSource.includes("task.priority < PREPROCESS_TASK_PRIORITY_USER_BLOCKING")
      && preprocessAnalysisRuntimeSource.includes("applyInactiveBranchRangeDimmingSetting")
      && preprocessAnalysisRuntimeSource.includes("refreshInactiveRangesForActiveFile")
      && preprocessAnalysisRuntimeSource.includes("loading.popup.preprocessAnalysisTitle")
      && preprocessAnalysisRuntimeSource.includes("loading.popup.highlightAnalysisProgress"),
    "preprocess analysis runtime must split overlay state, task queue, accuracy routing, and precise snapshot sync across dedicated modules",
  );
  assert(
    bootstrapMonacoRegistrationControllerSource.includes("createInteractiveRequestExecutor")
      && bootstrapMonacoRegistrationControllerSource.includes("createStrictNavigationController")
      && bootstrapMonacoRegistrationControllerSource.includes("createProgressiveInteractionController")
      && bootstrapMonacoRegistrationControllerSource.includes("createMonacoProviderRegistry")
      && bootstrapMonacoRegistrationControllerSource.includes("createMonacoEditorActions")
      && !bootstrapMonacoRegistrationControllerSource.includes("handleHoverPreciseUpgrade")
      && !bootstrapMonacoRegistrationControllerSource.includes("handleCompletionPreciseUpgrade")
      && !bootstrapMonacoRegistrationControllerSource.includes("handleSignaturePreciseUpgrade")
      && !bootstrapMonacoRegistrationControllerSource.includes("collectStrictDefinitionSeedFileIds")
      && !bootstrapMonacoRegistrationControllerSource.includes("resolveStrictNavigationAccuracy"),
    "monaco-registration-controller.ts must be a thin composition facade over request, navigation, progressive, provider, and editor-action modules",
  );
  assert(
    bootstrapInteractiveRequestExecutorSource.includes("resolveModelFileIdFromUri")
      && bootstrapInteractiveRequestExecutorSource.includes("captureLiveModelSnapshot")
      && bootstrapInteractiveRequestExecutorSource.includes("traceRuntime(\"monaco\", \"interactive-request-start\"")
      && bootstrapStrictNavigationControllerSource.includes("definition-resolved")
      && bootstrapStrictNavigationControllerSource.includes("definition-navigate")
      && bootstrapStrictNavigationControllerSource.includes("const first = locations[0];")
      && !bootstrapStrictNavigationControllerSource.includes("sort((a, b) => (b.score || 0) - (a.score || 0))")
      && bootstrapStrictNavigationControllerSource.includes("collectStrictDefinitionSeedFileIds")
      && bootstrapStrictNavigationControllerSource.includes("resolveStrictNavigationAccuracy")
      && bootstrapStrictNavigationControllerSource.includes("strict-seed-collected")
      && bootstrapStrictNavigationControllerSource.includes("strict-navigation-stages")
      && bootstrapStrictNavigationControllerSource.includes("rootReadyElapsedMs")
      && bootstrapStrictNavigationControllerSource.includes("seedElapsedMs")
      && bootstrapStrictNavigationControllerSource.includes("overlayElapsedMs")
      && bootstrapMonacoProviderRegistrySource.includes("onDidChange: state.semanticTokensDidChange.event")
      && bootstrapMonacoProviderRegistrySource.includes("semantic-tokens-provider-request")
      && bootstrapMonacoProviderRegistrySource.includes("beginProgressiveInteractiveAccuracy")
      && bootstrapMonacoProviderRegistrySource.includes("references-resolved")
      && bootstrapMonacoProviderRegistrySource.includes("totalElapsedMs")
      && bootstrapProgressiveInteractionControllerSource.includes("handleHoverPreciseUpgrade")
      && bootstrapProgressiveInteractionControllerSource.includes("handleCompletionPreciseUpgrade")
      && bootstrapProgressiveInteractionControllerSource.includes("handleSignaturePreciseUpgrade")
      && bootstrapProgressiveInteractionControllerSource.includes("editor.action.triggerParameterHints")
      && bootstrapProgressiveInteractionControllerSource.includes("editor.action.showHover"),
    "Monaco interactive runtime must split request execution, strict navigation, progressive replay, and provider registration across dedicated modules",
  );
  assert(
    generatorSource.includes("buildStableViewerV2PublishPaths")
      && generatorSource.includes("publishStableViewerV2Root")
      && generatorSource.includes("swapPublishedViewerV2Manifest")
      && generatorSource.includes("function buildDomainChunkPlan(versionDir, buildSegment, domain, symbols, references)")
      && generatorSource.includes('path.join("generated", versionDir, "viewer-v2", "builds", buildSegment, "domains", `${chunkKey}.json`)')
      && generatorSource.includes("viewer-v2.__staging__")
      && generatorSource.includes('path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment')
      && generatorSource.includes("await fs.cp(stagingBuildRoot, liveBuildRoot, { recursive: true, force: true });")
      && generatorSource.includes("const liveBuildsRoot = path.join(liveRoot, \"builds\");")
      && generatorSource.includes("return date.toISOString();"),
    "generator must publish viewer-v2 through a stable live root, build-specific subtrees, manifest-last swap, and a run-unique buildVersion",
  );
  assert(
    hoverResolverSource.includes("engine.resolvePrimaryTargetAtPosition(position, wordInfo?.word)")
      && !hoverResolverSource.includes("resolveCallAtIdentifier(position, wordInfo.word)")
      && !hoverResolverSource.includes("sortHoverFallbackCandidates")
      && !hoverResolverSource.includes("filterHoverCandidates")
      && definitionResolverSource.includes("engine.resolvePrimaryTargetAtPosition(position)")
      && referenceResolverSource.includes("engine.resolvePrimaryTargetAtPosition(position, engine.getWord(position)?.word)")
      && !referenceResolverSource.includes("resolveIdentifierCandidates(position, wordInfo?.word)[0]"),
    "hover, definition, and references must consume one worker-level primary-target selection path instead of per-feature callsite winner logic",
  );
  assert(
    referenceResolverSource.includes("const openDocuments = store.getOpenDocuments()")
      && referenceResolverSource.includes("otherOpenDocRefs")
      && referenceResolverSource.includes("overlayDocRefs")
      && referenceResolverSource.includes("getProjectReferencesBySymbolId"),
    "reference resolution must prefer current/open/overlay live refs before falling back to persisted project refs",
  );
  assert(
    bootstrapWorkbenchControllerSource.includes("createWorkbenchController")
      && bootstrapWorkbenchControllerSource.includes("registerVirtualWorkspaceFiles")
      && bootstrapWorkbenchControllerSource.includes("syncProjectSymbolUiState")
      && bootstrapWorkbenchControllerSource.includes("resolveSharedWorkspaceFileId")
      && bootstrapWorkbenchPagesControllerSource.includes("createWorkbenchPagesController")
      && bootstrapWorkbenchPagesControllerSource.includes("createWorkbenchPagesSessionController")
      && bootstrapWorkbenchPagesControllerSource.includes("createWorkbenchPagesSurfaceController")
      && bootstrapWorkbenchPagesControllerSource.includes("createWorkbenchPagesActionsController")
      && bootstrapWorkbenchPagesSessionSource.includes("persistSessionSnapshot")
      && bootstrapWorkbenchPagesSessionSource.includes("restoreSessionSnapshot")
      && bootstrapWorkbenchPagesSurfaceSource.includes("applyWorkbenchPageState")
      && bootstrapWorkbenchPagesSurfaceSource.includes("renderIndexPage")
      && bootstrapWorkbenchPagesSurfaceSource.includes("syncProjectSymbolUiState")
      && bootstrapWorkbenchPagesActionsSource.includes("activateQuickStartTab")
      && bootstrapWorkbenchPagesActionsSource.includes("closeFileTab")
      && bootstrapWorkbenchPagesActionsSource.includes("buildShareUrl")
      && bootstrapWorkbenchPagesActionsSource.includes("registerUiBindings")
      && bootstrapWorkspaceRuntimeControllerSource.includes("createWorkspaceRuntimeController")
      && bootstrapWorkspaceRuntimeControllerSource.includes("createWorkspaceRuntimeSelectionContextController")
      && bootstrapWorkspaceRuntimeControllerSource.includes("createWorkspaceRuntimeSyncController")
      && bootstrapWorkspaceRuntimeControllerSource.includes("createWorkspaceRuntimeTransferController")
      && bootstrapWorkspaceRuntimeControllerSource.includes("createWorkspaceRuntimeMutationsController")
      && bootstrapWorkspaceRuntimeSelectionContextSource.includes("renderWorkspaceFilesPanel")
      && bootstrapWorkspaceRuntimeSelectionContextSource.includes("showViewerFileContextMenu")
      && bootstrapWorkspaceRuntimeSyncSource.includes("syncVirtualWorkspaceRuntime")
      && bootstrapWorkspaceRuntimeSyncSource.includes("registerVirtualWorkspaceFiles")
      && bootstrapWorkspaceRuntimeSyncSource.includes("finalizeWorkspaceMutation")
      && bootstrapWorkspaceRuntimeTransferSource.includes("applyWorkspaceSharePayload")
      && bootstrapWorkspaceRuntimeTransferSource.includes("buildWorkspaceShareSnapshot")
      && bootstrapWorkspaceRuntimeTransferSource.includes("resolveSharedWorkspaceFileId")
      && bootstrapWorkspaceRuntimeTransferSource.includes("importWorkspaceZip")
      && bootstrapWorkspaceRuntimeMutationsSource.includes("createWorkspaceFolderAt")
      && bootstrapWorkspaceRuntimeMutationsSource.includes("createWorkspaceFileAt")
      && bootstrapWorkspaceRuntimeMutationsSource.includes("moveWorkspaceEntryByDrag")
      && bootstrapWorkspaceRuntimeMutationsSource.includes("runWorkspaceContextAction")
      && bootstrapSource.includes("createWorkbenchController")
      && bootstrapSource.includes("workbenchControllerByState")
      && bootstrapSource.includes("requireWorkbenchController")
      && bootstrapSource.includes("workbenchController.registerUiBindings()")
      && bootstrapStartupFlowSource.includes("workbenchController.registerVirtualWorkspaceFiles()")
      && bootstrapStartupFlowSource.includes("workbenchController.applyWorkspaceSharePayload")
      && bootstrapStartupFlowSource.includes("workbenchController.readSessionSnapshot")
      && bootstrapStartupFlowSource.includes("workbenchController.restoreSessionSnapshot")
      && bootstrapStartupFlowSource.includes("workbenchController.handleFileOpened")
      && bootstrapStartupFlowSource.includes("workbenchController.activateQuickStartTab")
      && bootstrapStartupFlowSource.includes("workbenchController.resolveSharedWorkspaceFileId")
      && !bootstrapSource.includes("function renderFilesList(")
      && !bootstrapSource.includes("function renderTabStrip(")
      && !bootstrapSource.includes("function renderIndexPage(")
      && !bootstrapSource.includes("function syncLanguageSelector(")
      && !bootstrapSource.includes("function closeFileTab(")
      && !bootstrapSource.includes("function registerUiBindings(")
      && !bootstrapSource.includes("function syncVirtualWorkspaceRuntime(")
      && !bootstrapSource.includes("function buildShareUrl("),
    "bootstrap must route workbench/page/workspace orchestration through extracted controllers instead of keeping local workbench helpers",
  );
  assert(
    !bootstrapWorkbenchPagesControllerSource.includes("function renderIndexPage(")
      && !bootstrapWorkbenchPagesControllerSource.includes("function buildShareUrl(")
      && !bootstrapWorkbenchPagesControllerSource.includes("function persistSessionSnapshot(")
      && !bootstrapWorkspaceRuntimeControllerSource.includes("async function syncVirtualWorkspaceRuntime(")
      && !bootstrapWorkspaceRuntimeControllerSource.includes("async function runWorkspaceContextAction(")
      && !bootstrapWorkspaceRuntimeControllerSource.includes("function showViewerFileContextMenu(")
      && !bootstrapWorkspaceRuntimeControllerSource.includes("function buildWorkspaceShareSnapshot("),
    "second-pass workbench/workspace controller split should leave the top-level controller files as thin orchestrators",
  );
  assert(
    bootstrapEditorDocumentControllerSource.includes("createEditorDocumentController")
      && bootstrapEditorDocumentControllerSource.includes("syncDocumentToWorkerTarget")
      && bootstrapEditorDocumentControllerSource.includes("handleLiveModelContentChanged")
      && bootstrapEditorDocumentControllerSource.includes("openFile")
      && bootstrapEditorDocumentControllerSource.includes("navigateToEntry")
      && bootstrapDocumentSourceControllerSource.includes("createDocumentSourceController")
      && bootstrapDocumentSourceControllerSource.includes("loadFilePayload")
      && bootstrapDocumentSourceControllerSource.includes("captureStaticDocumentSnapshot")
      && bootstrapModelLifecycleControllerSource.includes("createModelLifecycleController")
      && bootstrapModelLifecycleControllerSource.includes("captureLiveModelSnapshot")
      && bootstrapModelLifecycleControllerSource.includes("registerEditorModelListeners")
      && bootstrapMonacoRegistrationControllerSource.includes("createMonacoRegistrationController")
      && bootstrapMonacoRegistrationControllerSource.includes("requestInteractiveLs")
      && bootstrapMonacoRegistrationControllerSource.includes("registerProviders")
      && bootstrapMonacoRegistrationControllerSource.includes("registerEditorCommands")
      && bootstrapMonacoRegistrationControllerSource.includes("registerEditorZoomControls")
      && bootstrapSource.includes("createDocumentSourceController")
      && bootstrapSource.includes("createModelLifecycleController")
      && bootstrapSource.includes("createEditorDocumentController")
      && bootstrapSource.includes("createMonacoRegistrationController")
      && bootstrapSource.includes("editorDocumentControllerByState")
      && bootstrapSource.includes("requireEditorDocumentController")
      && bootstrapSource.includes("requireMountedModelLifecycleController")
      && bootstrapSource.includes("getLiveModelForFile")
      && bootstrapSource.includes("modelLifecycleController.registerEditorModelListeners()")
      && bootstrapSource.includes("monacoRegistrationController.registerProviders()")
      && bootstrapSource.includes("monacoRegistrationController.registerEditorCommands()")
      && !bootstrapSource.includes("function loadFilePayload(")
      && !bootstrapSource.includes("function ensureModel(")
      && !bootstrapSource.includes("function captureDocumentSnapshot(")
      && !bootstrapSource.includes("function syncDocumentToWorkerTarget(")
      && !bootstrapSource.includes("function openFile(")
      && !bootstrapSource.includes("function registerProviders(")
      && !bootstrapSource.includes("function registerEditorCommands(")
      && !bootstrapSource.includes("function registerModelSync(")
      && !bootstrapSource.includes("function registerEditorMetricsSync(")
      && !bootstrapSource.includes("function registerEditorZoomControls("),
    "bootstrap must route document-source, model-lifecycle, editor/document flow, and Monaco registration through extracted controllers instead of keeping local editor helpers",
  );
  assert(
    macroControlsSource.includes("_FORWARD_PLUS")
      && macroControlsSource.includes("_MAIN_LIGHT_SHADOWS_CASCADE")
      && macroControlsSource.includes("_NORMALMAP")
      && macroControlsSource.includes("_EMISSION")
      && macroControlsSource.includes("_OCCLUSIONMAP")
      && macroControlsSource.includes("_DETAIL_MULX2")
      && macroControlsSource.includes("_DBUFFER_MRT1")
      && macroControlsSource.includes("_REFLECTION_PROBE_ATLAS")
      && macroControlsSource.includes("_REFLECTION_PROBE_BLENDING")
      && macroControlsSource.includes("_CASTING_PUNCTUAL_LIGHT_SHADOW")
      && macroControlsSource.includes("_SPECGLOSSMAP")
      && macroControlsSource.includes("INSTANCING_ON")
      && macroControlsSource.includes("PROCEDURAL_INSTANCING_ON")
      && macroControlsSource.includes("DOTS_INSTANCING_ON")
      && macroControlsSource.includes("STEREO_INSTANCING_ON")
      && macroControlsSource.includes("STEREO_MULTIVIEW_ON")
      && macroControlsSource.includes("UNITY_SINGLE_PASS_STEREO")
      && macroControlsSource.includes("SHADER_API_MOBILE")
      && macroControlsSource.includes("SHADER_API_GLES30")
      && macroControlsSource.includes("default-engine")
      && macroControlsSource.includes("DEFAULT_HIGHLIGHT_MACRO_PRESET_ID = \"lit-default\"")
      && macroControlsSource.includes("UNITY_INSTANCING_ENABLED\", \"INSTANCING_ON")
      && macroControlsSource.includes("lit-deferred-decals")
      && macroControlsSource.includes("lit-reflection-probes")
      && macroControlsSource.includes("lit-dots-instanced")
      && macroControlsSource.includes("lit-motion-vectors"),
    "macro-control catalog must expose the expanded built-in macro and preset contract",
  );
  assert(
    macroControlsSource.includes("HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS")
      && interactiveWorkerSource.includes("getMacroControlCatalog"),
    "macro-control metadata must expose helper include mappings to the worker pipeline",
  );
  assert(
    semanticSource.includes("isConditionalPreprocessorLine")
      && macroControlsSource.includes("foveatedrenderingkeywords.hlsl"),
    "runtime sources must keep conditional macro highlight and helper-keyword coverage together",
  );
}

async function verifyVersion(generatedRoot, versionDir, repoRoot) {
  const manifestPath = path.join(generatedRoot, versionDir, "viewer-v2", "manifest.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  assert(manifest.schemaVersion === "4.0", `manifest schema must be 4.0 (${versionDir})`);
  for (const domain of DOMAIN_KINDS) {
    assert(manifest.domainIndexPaths?.[domain], `missing domain index path for ${domain} (${versionDir})`);
  }
  const publicRoot = path.resolve(generatedRoot, "..");

  const domainPayloads = Object.fromEntries(await Promise.all(
    DOMAIN_KINDS.map(async (domain) => [domain, await loadDomainPayload(publicRoot, manifest.domainIndexPaths[domain])]),
  ));
  const valueDomain = domainPayloads.value;
  const macroDomain = domainPayloads.macro;
  const allSymbols = Object.values(domainPayloads).flatMap((domain) => domain.symbols);
  const allReferences = Object.values(domainPayloads).flatMap((domain) => domain.references);
  const symbolById = new Map(allSymbols.map((symbol) => [symbol.symbolId, symbol]));

  const valueRefKinds = collectRefKindCounts(valueDomain.references);
  const macroRefKinds = collectRefKindCounts(macroDomain.references);
  assert(Number(valueRefKinds.get("call") || 0) > 0, `value domain must contain call references (${versionDir})`);
  assert(Number(valueRefKinds.get("read") || 0) > 0, `value domain must contain read references (${versionDir})`);
  assert(Number(valueRefKinds.get("write") || 0) > 0, `value domain must contain write references (${versionDir})`);
  assert(Number(macroRefKinds.get("include") || 0) > 0 || Number(macroRefKinds.get("call") || 0) > 0, `macro domain must contain include/call references (${versionDir})`);

  const functionSymbols = valueDomain.symbols.filter((symbol) => symbol.kind === "function");
  const builtinIntrinsics = valueDomain.symbols.filter(
    (symbol) => symbol.kind === "intrinsic" && symbol.fileId === "__builtin__",
  );
  assert(builtinIntrinsics.length > 0, `builtin intrinsic symbols are required (${versionDir})`);
  const overloadedByName = new Map();
  for (const symbol of functionSymbols) {
    const key = String(symbol.name || "");
    const signatures = overloadedByName.get(key) || new Set();
    signatures.add(String(symbol.signature || "").trim());
    overloadedByName.set(key, signatures);
  }
  const overloadNames = [...overloadedByName.entries()].filter(([, signatures]) => signatures.size > 1);
  assert(overloadNames.length > 0, `at least one overloaded function set is required (${versionDir})`);

  for (const domain of DOMAIN_KINDS) {
    const symbolKeyMissing = countMissing(domainPayloads[domain].symbols, "symbolKey");
    assert(symbolKeyMissing === 0, `all ${domain}-domain symbols must define symbolKey (${versionDir})`);
  }

  const callRefs = allReferences.filter((ref) => ref.refKind === "call");
  const missingTargetCallRefs = callRefs.filter((ref) => {
    const targetId = String(ref.resolvedSymbolId || ref.symbolId || "").trim();
    return !targetId || !symbolById.has(targetId);
  });
  assert(
    missingTargetCallRefs.length === 0,
    `call references must resolve to known symbols (${versionDir}) examples=${missingTargetCallRefs.slice(0, 5).map(formatReferenceExample).join(", ")}`,
  );

  const nonCallableCallRefs = [];
  const callableInvariantFailures = [];
  for (const ref of callRefs) {
    const targetId = String(ref.resolvedSymbolId || ref.symbolId || "").trim();
    const target = symbolById.get(targetId);
    if (!target) continue;
    if (!isCallableSymbolKind(target.kind)) {
      nonCallableCallRefs.push(ref);
      continue;
    }
    if (!ref.resolvedSymbolId) {
      callableInvariantFailures.push(`${formatReferenceExample(ref)} missing resolvedSymbolId`);
      continue;
    }
    if (!target.signatureHash) {
      callableInvariantFailures.push(`${formatReferenceExample(ref)} target missing signatureHash`);
      continue;
    }
    if (ref.resolvedOverloadKey !== target.signatureHash) {
      callableInvariantFailures.push(
        `${formatReferenceExample(ref)} overload=${String(ref.resolvedOverloadKey || "")} target=${target.signatureHash}`,
      );
    }
  }
  assert(
    nonCallableCallRefs.length === 0,
    `call references must not resolve to non-callable symbols (${versionDir}) examples=${nonCallableCallRefs.slice(0, 5).map(formatReferenceExample).join(", ")}`,
  );
  assert(
    callableInvariantFailures.length === 0,
    `callable call references must mirror target signatureHash (${versionDir}) examples=${callableInvariantFailures.slice(0, 5).join(", ")}`,
  );

  await verifyRuntimeSource(repoRoot);

  return {
    versionDir,
    symbols: allSymbols.length,
    references: allReferences.length,
    calls: callRefs.length,
    reads: Number(valueRefKinds.get("read") || 0),
    writes: Number(valueRefKinds.get("write") || 0),
    overloadedNames: overloadNames.length,
    manifestPath,
  };
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listViewerV2VersionDirs(generatedRoot);
  if (versionDirs.length === 0) {
    process.stdout.write("[check-intellisense-v2] skip: no viewer-v2 manifests\n");
    return;
  }

  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await verifyVersion(generatedRoot, versionDir, repoRoot);
    process.stdout.write(
      `[check-intellisense-v2] ok version=${result.versionDir} symbols=${result.symbols} refs=${result.references} `
      + `calls=${result.calls} reads=${result.reads} writes=${result.writes} overloadNames=${result.overloadedNames} `
      + `path=${toPosixPath(path.relative(repoRoot, result.manifestPath))}\n`,
    );
  }
}

main().catch((error) => {
  process.stderr.write(`[check-intellisense-v2] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});

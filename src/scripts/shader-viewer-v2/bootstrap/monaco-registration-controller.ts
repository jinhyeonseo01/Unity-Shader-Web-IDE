import type { ViewerV2InteractiveMeta, ViewerV2SemanticTokens } from "../types";
import type {
  DefinitionNavigationSource,
  MonacoLike,
  RuntimeState,
} from "./runtime-state";
import { traceRuntime } from "../runtime-trace";
import type { EditorDocumentController } from "./editor-document-controller";
import type { ModelLifecycleController } from "./model-lifecycle-controller";
import type {
  InteractiveAccuracyDecision,
  InteractiveAccuracyKind,
  MonacoCancellationTokenLike,
  ProgressiveInteractiveAccuracyKind,
  ProgressiveInteractiveAccuracyResult,
} from "./preprocess-analysis-types";
import { createInteractiveRequestExecutor } from "./interactive-request-executor";
import { createStrictNavigationController } from "./strict-navigation-controller";
import { createProgressiveInteractionController } from "./progressive-interaction-controller";
import { createMonacoProviderRegistry } from "./monaco-provider-registry";
import { createMonacoEditorActions } from "./monaco-editor-actions";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

export type MonacoRegistrationControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  editorDocument: Pick<
    EditorDocumentController,
    "flushPendingDocumentUpdate" | "navigateHistory" | "navigateToEntry" | "updateNavigationButtons"
  >;
  modelLifecycle: Pick<ModelLifecycleController, "captureLiveModelSnapshot" | "ensureModel">;
  highlight: {
    beginProgressiveInteractiveAccuracy: (
      fileId: string,
      interactionKind: ProgressiveInteractiveAccuracyKind,
      cancelToken: MonacoCancellationTokenLike | null | undefined,
    ) => Promise<ProgressiveInteractiveAccuracyResult>;
    ensureRootPreciseReady: (
      fileId: string,
      cancelToken: MonacoCancellationTokenLike | null | undefined,
    ) => Promise<InteractiveAccuracyDecision>;
    ensureStrictInteractiveAccuracyReady: (
      fileId: string,
      interactionKind: Extract<InteractiveAccuracyKind, "definition" | "references">,
      requestedOverlayTargets: readonly string[] | null | undefined,
      cancelToken: MonacoCancellationTokenLike | null | undefined,
    ) => Promise<InteractiveAccuracyDecision>;
    ensureInteractiveAccuracyReady: (
      fileId: string,
      interactionKind: InteractiveAccuracyKind,
      cancelToken: MonacoCancellationTokenLike | null | undefined,
    ) => Promise<InteractiveAccuracyDecision>;
    ensureNavigationReady: (
      fileId: string,
      cancelToken: MonacoCancellationTokenLike | null | undefined,
    ) => Promise<boolean>;
    awaitVisibleSemanticTokensForCurrentFile: (
      fileId: string,
      cancelToken: MonacoCancellationTokenLike | null | undefined,
    ) => Promise<ViewerV2SemanticTokens | null>;
    setPopoverOpen: (open: boolean) => void;
  };
  workbench: {
    isEditorEditableContext: () => boolean;
    focusFilesSearch: () => void;
    closeFileTab: (fileId: string) => Promise<void>;
  };
  isLsRequestCancelledError: (error: unknown) => boolean;
  scheduleActiveFileStatusRefresh: (delayMs: number) => void;
  setEditorZoomPercent: (nextPercent: number, options: { persist: boolean }) => void;
  syncEditorZoomUi: () => void;
};

export type MonacoRegistrationController = {
  registerProviders: () => Promise<void>;
  registerEditorCommands: () => void;
  registerEditorMetricsSync: () => void;
  registerEditorZoomControls: () => void;
};

function traceInteractiveAccuracy(
  method: "getCompletions" | "getHover" | "getDefinitions" | "getReferences" | "getSignatureHelp",
  stage: "decision" | "response" | "blocked",
  fileId: string,
  meta: ViewerV2InteractiveMeta,
  detail?: Record<string, unknown>,
): void {
  traceRuntime("monaco", `interactive-${stage}`, {
    method,
    fileId,
    analysisRoute: meta.analysisRoute,
    isFallback: meta.isFallback,
    fallbackReason: meta.fallbackReason || null,
    ...(detail || {}),
  });
}

export function createMonacoRegistrationController(
  state: RuntimeState,
  deps: MonacoRegistrationControllerDeps,
): MonacoRegistrationController {
  const requestExecutor = createInteractiveRequestExecutor(state, {
    modelLifecycle: deps.modelLifecycle,
    isLsRequestCancelledError: deps.isLsRequestCancelledError,
  });

  const strictNavigation = createStrictNavigationController(state, {
    highlight: deps.highlight,
    requestExecutor: {
      toWorkerPosition: requestExecutor.toWorkerPosition,
      isCancellationRequested: requestExecutor.isCancellationRequested,
      traceInteractiveAccuracy: (method, stage, fileId, meta, detail) =>
        traceInteractiveAccuracy(method, stage, fileId, meta, detail),
      requestInteractiveLs: requestExecutor.requestInteractiveLs,
    },
    editorDocument: deps.editorDocument,
    isLsRequestCancelledError: deps.isLsRequestCancelledError,
  });

  const progressive = createProgressiveInteractionController(state, {
    text: deps.text,
    requestExecutor,
    isLsRequestCancelledError: deps.isLsRequestCancelledError,
  });

  const providers = createMonacoProviderRegistry(state, {
    modelLifecycle: deps.modelLifecycle,
    highlight: deps.highlight,
    workbench: deps.workbench,
    requestExecutor: {
      ...requestExecutor,
      traceInteractiveAccuracy: (method, stage, fileId, meta, detail) =>
        traceInteractiveAccuracy(method, stage, fileId, meta, detail),
    },
    strictNavigation,
    progressive,
    isLsRequestCancelledError: deps.isLsRequestCancelledError,
  });

  const actions = createMonacoEditorActions(state, {
    editorDocument: deps.editorDocument,
    workbench: deps.workbench,
    highlight: deps.highlight,
    progressive,
    strictNavigation,
    text: deps.text,
    setStatus: deps.setStatus,
    scheduleActiveFileStatusRefresh: deps.scheduleActiveFileStatusRefresh,
    setEditorZoomPercent: deps.setEditorZoomPercent,
    syncEditorZoomUi: deps.syncEditorZoomUi,
  });

  return {
    registerProviders: providers.registerProviders,
    registerEditorCommands: actions.registerEditorCommands,
    registerEditorMetricsSync: actions.registerEditorMetricsSync,
    registerEditorZoomControls: actions.registerEditorZoomControls,
  };
}

export type { DefinitionNavigationSource, MonacoLike };

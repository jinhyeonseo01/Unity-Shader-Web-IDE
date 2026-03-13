import type { LSRequestMap } from "../ls/protocol";
import type {
  ViewerV2CompletionItem,
  ViewerV2CompletionsResult,
  ViewerV2HoverResult,
  ViewerV2SignatureHelpResult,
} from "../types";
import { createInteractiveProgressiveSessionController } from "./interactive-progressive-session";
import { createInteractiveStatusOverlayController } from "./interactive-status-overlay";
import type { MonacoLike, ProgressiveInteractiveKind, RuntimeState } from "./runtime-state";
import type {
  InteractiveAccuracyDecision,
  MonacoCancellationTokenLike,
  ProgressiveInteractiveAccuracyResult,
} from "./preprocess-analysis-types";

type ProgressiveInteractiveResponseByKind = {
  hover: ViewerV2HoverResult;
  completion: ViewerV2CompletionsResult;
  signature: ViewerV2SignatureHelpResult;
};

function buildInteractiveLaneRequestKey(
  kind: ProgressiveInteractiveKind,
  lane: "fast" | "precise",
  fileId: string,
): string {
  return `${kind}:${lane}:${fileId}`;
}

function computeProgressivePayloadKey(value: unknown): string {
  return JSON.stringify(value ?? null);
}

function mapCompletionKind(monaco: MonacoLike, kind: ViewerV2CompletionItem["kind"]): number {
  return kind === "function"
    ? monaco.languages.CompletionItemKind.Function
    : kind === "type"
      ? monaco.languages.CompletionItemKind.Struct
      : kind === "field"
        ? monaco.languages.CompletionItemKind.Field
        : kind === "property"
          ? monaco.languages.CompletionItemKind.Property
          : kind === "module"
            ? monaco.languages.CompletionItemKind.Module
            : kind === "snippet"
              ? monaco.languages.CompletionItemKind.Snippet
              : kind === "variable"
                ? monaco.languages.CompletionItemKind.Variable
                : monaco.languages.CompletionItemKind.Keyword;
}

function buildCompletionMergeKey(item: ViewerV2CompletionItem): string {
  const label = String(item.label || "");
  const insertText = String(item.insertText || label);
  return item.kind === "function"
    ? `${item.kind}:${insertText}:${label}`
    : `${item.kind}:${insertText}`;
}

function mergeCompletionItems(
  preciseItems: ViewerV2CompletionItem[],
  fastItems: ViewerV2CompletionItem[],
): ViewerV2CompletionItem[] {
  const preciseKeys = new Set<string>();
  const merged: ViewerV2CompletionItem[] = [];
  for (const item of preciseItems) {
    const key = buildCompletionMergeKey(item);
    preciseKeys.add(key);
    merged.push(item);
  }
  for (const item of fastItems) {
    const key = buildCompletionMergeKey(item);
    if (preciseKeys.has(key)) continue;
    merged.push(item);
  }
  return merged;
}

export function createProgressiveInteractionController(
  state: RuntimeState,
  deps: {
    text: (
      state: RuntimeState,
      key: string,
      params?: Record<string, string | number>,
    ) => string;
    requestExecutor: {
      toWorkerPosition: (position: { lineNumber: number; column: number }) => { line: number; col: number };
      requestInteractiveLs: <M extends "getHover" | "getCompletions" | "getSignatureHelp">(
        model: any,
        requestKey: string,
        method: M,
        payload: LSRequestMap[M]["payload"],
        token: MonacoCancellationTokenLike | null | undefined,
      ) => Promise<LSRequestMap[M]["result"] | null>;
    };
    isLsRequestCancelledError: (error: unknown) => boolean;
  },
) {
  const progressiveSessions = createInteractiveProgressiveSessionController(state);
  const statusOverlay = createInteractiveStatusOverlayController(state, {
    text: deps.text,
  });

  function toCompletionSuggestions(monaco: MonacoLike, items: ViewerV2CompletionItem[]) {
    return items.map((item) => ({
      label: item.labelDetails
        ? {
          label: item.label,
          detail: item.labelDetails.detail,
          description: item.labelDetails.description,
        }
        : item.label,
      kind: mapCompletionKind(monaco, item.kind),
      insertText: item.insertText || item.label,
      detail: item.detail,
      documentation: item.documentation,
      sortText: item.sortText,
    }));
  }

  function clearProgressiveKind(kind: ProgressiveInteractiveKind): void {
    progressiveSessions.clearKind(kind);
    statusOverlay.hide(kind);
  }

  function clearAllProgressive(): void {
    progressiveSessions.clearAll();
    statusOverlay.hideAll();
  }

  function triggerProgressiveRefresh(kind: ProgressiveInteractiveKind): void {
    if (kind === "completion") {
      state.editor.trigger("keyboard", "editor.action.triggerSuggest", {});
      return;
    }
    if (kind === "signature") {
      state.editor.trigger("keyboard", "editor.action.triggerParameterHints", {});
      return;
    }
    const hoverAction = state.editor.getAction?.("editor.action.showHover");
    if (typeof hoverAction?.run === "function") {
      void hoverAction.run();
      return;
    }
    state.editor.trigger("keyboard", "editor.action.showHover", {});
  }

  async function requestProgressiveInteractiveResponse<K extends ProgressiveInteractiveKind>(
    kind: K,
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    accuracy: InteractiveAccuracyDecision,
    token: MonacoCancellationTokenLike | null | undefined,
  ): Promise<ProgressiveInteractiveResponseByKind[K] | null> {
    const method = kind === "hover"
      ? "getHover"
      : kind === "completion"
        ? "getCompletions"
        : "getSignatureHelp";
    const lane = accuracy.meta.analysisRoute === "precise" ? "precise" : "fast";
    const requestKey = buildInteractiveLaneRequestKey(kind, lane, fileId);
    return deps.requestExecutor.requestInteractiveLs(
      model,
      requestKey,
      method,
      {
        fileId,
        position: deps.requestExecutor.toWorkerPosition(position),
        interactiveAccuracy: {
          ...accuracy.meta,
          analysisOverlay: accuracy.analysisOverlay || null,
        },
      } as LSRequestMap[typeof method]["payload"],
      token,
    ) as Promise<ProgressiveInteractiveResponseByKind[K] | null>;
  }

  async function requestPreparedOrProgressiveResponse<K extends ProgressiveInteractiveKind>(
    kind: K,
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    accuracy: InteractiveAccuracyDecision,
    token: MonacoCancellationTokenLike | null | undefined,
  ): Promise<{
    session: ReturnType<typeof progressiveSessions.beginSession> | null;
    response: ProgressiveInteractiveResponseByKind[K];
    payloadKey: string;
    reusedPreparedResult: boolean;
  } | null> {
    const prepared = progressiveSessions.getPreparedResult<ProgressiveInteractiveResponseByKind[K]>(
      kind,
      model,
      fileId,
      position,
    );
    if (prepared && accuracy.meta.analysisRoute === "precise") {
      progressiveSessions.setPhase(prepared.session, "precise-active", {
        lastPayloadKey: prepared.payloadKey,
      });
      statusOverlay.show(kind, position, "precise-active");
      return {
        session: prepared.session,
        response: prepared.response,
        payloadKey: prepared.payloadKey,
        reusedPreparedResult: true,
      };
    }

    const response = await requestProgressiveInteractiveResponse(kind, model, fileId, position, accuracy, token);
    if (!response) {
      return null;
    }
    return {
      session: null,
      response,
      payloadKey: computeProgressivePayloadKey(response),
      reusedPreparedResult: false,
    };
  }

  function settleProgressiveFastPhase(
    kind: ProgressiveInteractiveKind,
    session: ReturnType<typeof progressiveSessions.beginSession>,
    position: { lineNumber: number; column: number },
  ): void {
    if (!progressiveSessions.isCurrent(session)) return;
    progressiveSessions.setPhase(session, "fast-settled");
    statusOverlay.show(kind, position, "fast-settled");
  }

  function activateProgressivePrecisePhase(
    kind: ProgressiveInteractiveKind,
    session: ReturnType<typeof progressiveSessions.beginSession>,
    position: { lineNumber: number; column: number },
    payloadKey: string,
  ): void {
    if (!progressiveSessions.isCurrent(session)) return;
    progressiveSessions.setPhase(session, "precise-active", {
      lastPayloadKey: payloadKey,
    });
    statusOverlay.show(kind, position, "precise-active");
  }

  async function handleHoverPreciseUpgrade(
    session: ReturnType<typeof progressiveSessions.beginSession>,
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    start: ProgressiveInteractiveAccuracyResult,
  ): Promise<void> {
    if (!start.preciseUpgradePromise) {
      return;
    }
    statusOverlay.show("hover", position, "pending-precise");
    try {
      const preciseDecision = await start.preciseUpgradePromise;
      if (!progressiveSessions.isCurrent(session)) return;
      if (!preciseDecision || !preciseDecision.proceed || preciseDecision.meta.analysisRoute !== "precise") {
        settleProgressiveFastPhase("hover", session, position);
        return;
      }
      const preciseResponse = await requestProgressiveInteractiveResponse(
        "hover",
        model,
        fileId,
        position,
        preciseDecision,
        null,
      );
      if (!progressiveSessions.isCurrent(session) || !preciseResponse?.hover) {
        settleProgressiveFastPhase("hover", session, position);
        return;
      }
      const payloadKey = computeProgressivePayloadKey(preciseResponse);
      const lastPayloadKey = progressiveSessions.getLastPayloadKey(session);
      activateProgressivePrecisePhase("hover", session, position, payloadKey);
      if (payloadKey === lastPayloadKey) {
        return;
      }
      progressiveSessions.setPreparedResult(session, payloadKey, preciseResponse);
      triggerProgressiveRefresh("hover");
    } catch (error) {
      if (deps.isLsRequestCancelledError(error)) {
        return;
      }
      console.warn("[shader-viewer-v2] hover precise upgrade failed", { fileId, error });
      settleProgressiveFastPhase("hover", session, position);
    }
  }

  async function handleCompletionPreciseUpgrade(
    session: ReturnType<typeof progressiveSessions.beginSession>,
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    start: ProgressiveInteractiveAccuracyResult,
    fastResponse: ViewerV2CompletionsResult,
  ): Promise<void> {
    if (!start.preciseUpgradePromise) {
      return;
    }
    statusOverlay.show("completion", position, "pending-precise");
    try {
      const preciseDecision = await start.preciseUpgradePromise;
      if (!progressiveSessions.isCurrent(session)) return;
      if (!preciseDecision || !preciseDecision.proceed || preciseDecision.meta.analysisRoute !== "precise") {
        settleProgressiveFastPhase("completion", session, position);
        return;
      }
      const preciseResponse = await requestProgressiveInteractiveResponse(
        "completion",
        model,
        fileId,
        position,
        preciseDecision,
        null,
      );
      if (!progressiveSessions.isCurrent(session) || !preciseResponse) {
        settleProgressiveFastPhase("completion", session, position);
        return;
      }
      const merged: ViewerV2CompletionsResult = {
        items: mergeCompletionItems(preciseResponse.items, fastResponse.items),
        meta: preciseResponse.meta,
      };
      const payloadKey = computeProgressivePayloadKey(merged);
      const lastPayloadKey = progressiveSessions.getLastPayloadKey(session);
      activateProgressivePrecisePhase("completion", session, position, payloadKey);
      if (payloadKey === lastPayloadKey) {
        return;
      }
      progressiveSessions.setPreparedResult(session, payloadKey, merged);
      triggerProgressiveRefresh("completion");
    } catch (error) {
      if (deps.isLsRequestCancelledError(error)) {
        return;
      }
      console.warn("[shader-viewer-v2] completion precise upgrade failed", { fileId, error });
      settleProgressiveFastPhase("completion", session, position);
    }
  }

  async function handleSignaturePreciseUpgrade(
    session: ReturnType<typeof progressiveSessions.beginSession>,
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    start: ProgressiveInteractiveAccuracyResult,
  ): Promise<void> {
    if (!start.preciseUpgradePromise) {
      return;
    }
    statusOverlay.show("signature", position, "pending-precise");
    try {
      const preciseDecision = await start.preciseUpgradePromise;
      if (!progressiveSessions.isCurrent(session)) return;
      if (!preciseDecision || !preciseDecision.proceed || preciseDecision.meta.analysisRoute !== "precise") {
        settleProgressiveFastPhase("signature", session, position);
        return;
      }
      const preciseResponse = await requestProgressiveInteractiveResponse(
        "signature",
        model,
        fileId,
        position,
        preciseDecision,
        null,
      );
      if (!progressiveSessions.isCurrent(session) || !preciseResponse?.help) {
        settleProgressiveFastPhase("signature", session, position);
        return;
      }
      const payloadKey = computeProgressivePayloadKey(preciseResponse);
      const lastPayloadKey = progressiveSessions.getLastPayloadKey(session);
      activateProgressivePrecisePhase("signature", session, position, payloadKey);
      if (payloadKey === lastPayloadKey) {
        return;
      }
      progressiveSessions.setPreparedResult(session, payloadKey, preciseResponse);
      triggerProgressiveRefresh("signature");
    } catch (error) {
      if (deps.isLsRequestCancelledError(error)) {
        return;
      }
      console.warn("[shader-viewer-v2] signature precise upgrade failed", { fileId, error });
      settleProgressiveFastPhase("signature", session, position);
    }
  }

  return {
    toCompletionSuggestions,
    progressiveSessions,
    statusOverlay,
    clearProgressiveKind,
    clearAllProgressive,
    requestProgressiveInteractiveResponse,
    requestPreparedOrProgressiveResponse,
    handleHoverPreciseUpgrade,
    handleCompletionPreciseUpgrade,
    handleSignaturePreciseUpgrade,
    activateProgressivePrecisePhase,
    computeProgressivePayloadKey,
  };
}

export type ProgressiveInteractionController = ReturnType<typeof createProgressiveInteractionController>;

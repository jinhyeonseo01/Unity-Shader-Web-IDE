import type { LSRequestMap } from "../ls/protocol";
import { indexDefinition, indexReferences, workspaceDefinition, workspaceReferences } from "./index-v5-bridge";
import { traceRuntime } from "../runtime-trace";
import type { ViewerV2Location } from "../types";
import { getModelFileId } from "./model-registry";
import type {
  DefinitionNavigationSource,
  RuntimeState,
} from "./runtime-state";
import type {
  InteractiveAccuracyDecision,
  InteractiveAccuracyKind,
  MonacoCancellationTokenLike,
} from "./preprocess-analysis-types";
import {
  resolveBridgeAmbiguitySafeQueryPlan,
} from "./strict-navigation-readiness";

const STRICT_NAVIGATION_NOT_READY_REPLAY_DELAY_MS = 240;

export function createStrictNavigationController(
  state: RuntimeState,
  deps: {
    highlight: {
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
      setPopoverOpen: (open: boolean) => void;
    };
    requestExecutor: {
      toWorkerPosition: (position: { lineNumber: number; column: number }) => { line: number; col: number };
      isCancellationRequested: (token: MonacoCancellationTokenLike | null | undefined) => boolean;
      traceInteractiveAccuracy: (
        method: "getDefinitions" | "getReferences",
        stage: "decision" | "response" | "blocked",
        fileId: string,
        meta: InteractiveAccuracyDecision["meta"],
        detail?: Record<string, unknown>,
      ) => void;
      requestInteractiveLs: <M extends "getDefinitions" | "getReferences">(
        model: any,
        requestKey: string,
        method: M,
        payload: LSRequestMap[M]["payload"],
        token: MonacoCancellationTokenLike | null | undefined,
      ) => Promise<LSRequestMap[M]["result"] | null>;
    };
    editorDocument: {
      navigateToEntry: (
        entry: { fileId: string; line: number; col: number },
        options?: { trackHistory?: boolean; clearForward?: boolean },
      ) => Promise<void>;
    };
    isLsRequestCancelledError: (error: unknown) => boolean;
  },
) {
  function delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      window.setTimeout(resolve, Math.max(0, Math.floor(ms)));
    });
  }

  function buildPreciseSeedAccuracy(
    analysisOverlay: InteractiveAccuracyDecision["analysisOverlay"],
  ): InteractiveAccuracyDecision {
    return {
      proceed: true,
      meta: {
        analysisRoute: "precise",
        isFallback: false,
      },
      analysisOverlay: analysisOverlay || null,
    };
  }

  async function collectStrictDefinitionSeedFileIds(
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    token: MonacoCancellationTokenLike | null | undefined,
    requestKey: string,
    analysisOverlay: InteractiveAccuracyDecision["analysisOverlay"],
  ): Promise<string[]> {
    const response = await deps.requestExecutor.requestInteractiveLs(model, requestKey, "getDefinitions", {
      fileId,
      position: deps.requestExecutor.toWorkerPosition(position),
      interactiveAccuracy: {
        ...buildPreciseSeedAccuracy(analysisOverlay).meta,
        analysisOverlay: analysisOverlay || null,
      },
    }, token);
    if (!response) {
      return [];
    }
    const out: string[] = [];
    const seen = new Set<string>();
    for (const location of response.locations) {
      const nextFileId = String(location.fileId || "").trim();
      if (!nextFileId || seen.has(nextFileId)) {
        continue;
      }
      seen.add(nextFileId);
      out.push(nextFileId);
      if (out.length >= 8) {
        break;
      }
    }
    traceRuntime("monaco", "strict-seed-collected", {
      fileId,
      requestKey,
      line: position.lineNumber,
      col: position.column,
      locationCount: response.locations.length,
      requestedTargetCount: out.length,
    });
    return out;
  }

  async function resolveStrictRootDecisionWithReplay(
    kind: Extract<InteractiveAccuracyKind, "definition" | "references">,
    fileId: string,
    token: MonacoCancellationTokenLike | null | undefined,
    requestKey: string,
  ): Promise<{
    decision: InteractiveAccuracyDecision;
    rootReadyElapsedMs: number;
    rootAttemptCount: number;
  }> {
    const startedAt = performance.now();
    let attemptCount = 0;
    let decision = await deps.highlight.ensureRootPreciseReady(fileId, token);
    attemptCount += 1;
    while (
      !decision.proceed
      && decision.meta.fallbackReason === "not-ready"
      && !deps.requestExecutor.isCancellationRequested(token)
      && attemptCount < 2
    ) {
      traceRuntime("monaco", "strict-navigation-not-ready-replay", {
        kind,
        fileId,
        requestKey,
        nextAttempt: attemptCount + 1,
        delayMs: STRICT_NAVIGATION_NOT_READY_REPLAY_DELAY_MS,
      });
      await delay(STRICT_NAVIGATION_NOT_READY_REPLAY_DELAY_MS);
      decision = await deps.highlight.ensureRootPreciseReady(fileId, token);
      attemptCount += 1;
    }
    return {
      decision,
      rootReadyElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      rootAttemptCount: attemptCount,
    };
  }

  async function resolveStrictNavigationAccuracy(
    kind: Extract<InteractiveAccuracyKind, "definition" | "references">,
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    token: MonacoCancellationTokenLike | null | undefined,
    requestKey: string,
  ): Promise<InteractiveAccuracyDecision> {
    const startedAt = performance.now();
    const { decision: rootDecision, rootReadyElapsedMs, rootAttemptCount } =
      await resolveStrictRootDecisionWithReplay(kind, fileId, token, requestKey);
    if (!rootDecision.proceed || rootDecision.meta.analysisRoute !== "precise") {
      traceRuntime("monaco", "strict-navigation-stages", {
        kind,
        fileId,
        requestKey,
        blockedAt: "root-precise",
        rootAttemptCount,
        rootReadyElapsedMs,
        totalElapsedMs: rootReadyElapsedMs,
      });
      return rootDecision;
    }
    if (deps.requestExecutor.isCancellationRequested(token)) {
      return {
        proceed: false,
        meta: {
          analysisRoute: "fast",
          isFallback: true,
          fallbackReason: "cancelled",
        },
        analysisOverlay: null,
      };
    }
    const seedStartedAt = performance.now();
    const seedTargets = await collectStrictDefinitionSeedFileIds(
      model,
      fileId,
      position,
      token,
      `${requestKey}:strict-seed`,
      rootDecision.analysisOverlay || null,
    );
    const seedElapsedMs = Math.round((performance.now() - seedStartedAt) * 10) / 10;
    if (deps.requestExecutor.isCancellationRequested(token)) {
      return {
        proceed: false,
        meta: {
          analysisRoute: "fast",
          isFallback: true,
          fallbackReason: "cancelled",
        },
        analysisOverlay: null,
      };
    }
    const overlayStartedAt = performance.now();
    const decision = await deps.highlight.ensureStrictInteractiveAccuracyReady(fileId, kind, seedTargets, token);
    traceRuntime("monaco", "strict-navigation-stages", {
      kind,
      fileId,
      requestKey,
      rootAttemptCount,
      rootReadyElapsedMs,
      seedElapsedMs,
      requestedOverlayTargetCount: seedTargets.length,
      overlayElapsedMs: Math.round((performance.now() - overlayStartedAt) * 10) / 10,
      totalElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      proceed: decision.proceed,
      analysisRoute: decision.meta.analysisRoute,
      fallbackReason: decision.meta.fallbackReason || null,
    });
    return decision;
  }

  async function tryResolveLocationsUnderBridgeAmbiguity(
    kind: Extract<InteractiveAccuracyKind, "definition" | "references">,
    method: "getDefinitions" | "getReferences",
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    token: MonacoCancellationTokenLike | null | undefined,
    requestKey: string,
  ): Promise<ViewerV2Location[] | null> {
    const safeQueryPlan = resolveBridgeAmbiguitySafeQueryPlan(state, fileId, {
      cancelled: deps.requestExecutor.isCancellationRequested(token),
    });
    if (!safeQueryPlan.allowed) {
      return null;
    }
    const safeAccuracy = buildPreciseSeedAccuracy(safeQueryPlan.analysisOverlay);
    const safeRequestKey = `${requestKey}:bridge-safe`;
    deps.requestExecutor.traceInteractiveAccuracy(method, "decision", fileId, safeAccuracy.meta, {
      requestKey: safeRequestKey,
      safeBridgeQuery: true,
      bridgeReason: safeQueryPlan.bridgeVetoDetail,
    });
    const response = await deps.requestExecutor.requestInteractiveLs(model, safeRequestKey, method, {
      fileId,
      position: deps.requestExecutor.toWorkerPosition(position),
      interactiveAccuracy: {
        ...safeAccuracy.meta,
        analysisOverlay: safeQueryPlan.analysisOverlay || null,
        bridgeSafetyMode: "safe-under-bridge-ambiguity",
      },
    }, token);
    if (!response) {
      return null;
    }
    deps.requestExecutor.traceInteractiveAccuracy(method, "response", fileId, response.meta, {
      requestKey: safeRequestKey,
      count: response.locations.length,
      safeBridgeQuery: true,
      bridgeReason: safeQueryPlan.bridgeVetoDetail,
    });
    traceRuntime("monaco", "strict-navigation-safe-bridge-query", {
      kind,
      fileId,
      requestKey: safeRequestKey,
      line: position.lineNumber,
      col: position.column,
      count: response.locations.length,
      result: response.locations.length > 0 ? "ok" : "unsafe-result",
      bridgeReason: safeQueryPlan.bridgeVetoDetail,
      overlaySignature: safeQueryPlan.overlaySignature,
    });
    return response.locations;
  }

  async function resolveDefinitionLocationsAtPosition(
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    options?: {
      source?: DefinitionNavigationSource;
      cancelToken?: MonacoCancellationTokenLike | null;
      requestKey?: string;
    },
  ): Promise<ViewerV2Location[]> {
    // Package files: the Index v5 (new analysis core) answers first.
    const indexed = await indexDefinition(fileId, position.lineNumber, position.column);
    if (indexed.length > 0) return indexed;
    // Workspace files: new analysis core in the v5 worker.
    const workspace = await workspaceDefinition(fileId, String(model?.getValue?.() ?? ""), position.lineNumber, position.column);
    if (workspace.length > 0) return workspace;
    const startedAt = performance.now();
    const source = options?.source || "provider-definition";
    const cancelToken = options?.cancelToken || null;
    const requestKey = options?.requestKey || `definition:${fileId}`;
    const accuracy = await resolveStrictNavigationAccuracy(
      "definition",
      model,
      fileId,
      position,
      cancelToken,
      requestKey,
    );
    if (!accuracy.proceed) {
      const bridgeBypassLocations = await tryResolveLocationsUnderBridgeAmbiguity(
        "definition",
        "getDefinitions",
        model,
        fileId,
        position,
        cancelToken,
        requestKey,
      );
      if (bridgeBypassLocations) {
        traceRuntime("monaco", "definition-resolved", {
          source,
          fileId,
          line: position.lineNumber,
          col: position.column,
          count: bridgeBypassLocations.length,
          fallbackReason: accuracy.meta.fallbackReason || null,
          safeBridgeQuery: true,
          totalElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
        });
        return bridgeBypassLocations;
      }
      deps.requestExecutor.traceInteractiveAccuracy("getDefinitions", "blocked", fileId, accuracy.meta, {
        source,
        requestKey,
      });
      return [];
    }
    deps.requestExecutor.traceInteractiveAccuracy("getDefinitions", "decision", fileId, accuracy.meta, {
      source,
      requestKey,
    });
    const response = await deps.requestExecutor.requestInteractiveLs(model, requestKey, "getDefinitions", {
      fileId,
      position: deps.requestExecutor.toWorkerPosition(position),
      interactiveAccuracy: {
        ...accuracy.meta,
        analysisOverlay: accuracy.analysisOverlay || null,
      },
    }, cancelToken);
    if (!response) {
      return [];
    }
    deps.requestExecutor.traceInteractiveAccuracy("getDefinitions", "response", fileId, response.meta, {
      source,
      requestKey,
      count: response.locations.length,
    });
    traceRuntime("monaco", "definition-resolved", {
      source,
      fileId,
      line: position.lineNumber,
      col: position.column,
      count: response.locations.length,
      fallbackReason: response.meta.fallbackReason || null,
      safeBridgeQuery: false,
      totalElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
    });
    return response.locations;
  }

  async function resolveReferenceLocationsAtPosition(
    model: any,
    fileId: string,
    position: { lineNumber: number; column: number },
    options?: {
      cancelToken?: MonacoCancellationTokenLike | null;
      requestKey?: string;
    },
  ): Promise<ViewerV2Location[]> {
    const indexed = await indexReferences(fileId, position.lineNumber, position.column);
    if (indexed.length > 0) return indexed;
    const workspace = await workspaceReferences(fileId, String(model?.getValue?.() ?? ""), position.lineNumber, position.column);
    if (workspace.length > 0) return workspace;
    const startedAt = performance.now();
    const cancelToken = options?.cancelToken || null;
    const requestKey = options?.requestKey || `references:${fileId}`;
    const accuracy = await resolveStrictNavigationAccuracy(
      "references",
      model,
      fileId,
      position,
      cancelToken,
      requestKey,
    );
    if (!accuracy.proceed) {
      const bridgeBypassLocations = await tryResolveLocationsUnderBridgeAmbiguity(
        "references",
        "getReferences",
        model,
        fileId,
        position,
        cancelToken,
        requestKey,
      );
      if (bridgeBypassLocations) {
        traceRuntime("monaco", "references-resolved", {
          fileId,
          line: position.lineNumber,
          col: position.column,
          requestKey,
          count: bridgeBypassLocations.length,
          fallbackReason: accuracy.meta.fallbackReason || null,
          safeBridgeQuery: true,
          totalElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
        });
        return bridgeBypassLocations;
      }
      deps.requestExecutor.traceInteractiveAccuracy("getReferences", "blocked", fileId, accuracy.meta, {
        requestKey,
      });
      return [];
    }
    deps.requestExecutor.traceInteractiveAccuracy("getReferences", "decision", fileId, accuracy.meta, {
      requestKey,
    });
    const response = await deps.requestExecutor.requestInteractiveLs(model, requestKey, "getReferences", {
      fileId,
      position: deps.requestExecutor.toWorkerPosition(position),
      interactiveAccuracy: {
        ...accuracy.meta,
        analysisOverlay: accuracy.analysisOverlay || null,
      },
    }, cancelToken);
    if (!response) {
      return [];
    }
    deps.requestExecutor.traceInteractiveAccuracy("getReferences", "response", fileId, response.meta, {
      requestKey,
      count: response.locations.length,
    });
    traceRuntime("monaco", "references-resolved", {
      fileId,
      line: position.lineNumber,
      col: position.column,
      requestKey,
      count: response.locations.length,
      fallbackReason: response.meta.fallbackReason || null,
      safeBridgeQuery: false,
      totalElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
    });
    return response.locations;
  }

  async function maybeNavigateToLocation(
    locations: ViewerV2Location[],
    options?: { trackHistory?: boolean },
  ): Promise<void> {
    if (locations.length === 0) {
      traceRuntime("monaco", "definition-no-target");
      return;
    }
    const first = locations[0];
    traceRuntime("monaco", "definition-navigate", {
      targetFileId: first.fileId,
      line: first.range.start.line,
      col: first.range.start.col,
      score: first.score || 0,
      trackHistory: options?.trackHistory === true,
    });
    await deps.editorDocument.navigateToEntry(
      {
        fileId: first.fileId,
        line: Math.max(1, Math.floor(Number(first.range.start.line || 1))),
        col: Math.max(1, Math.floor(Number(first.range.start.col || 1))),
      },
      { trackHistory: options?.trackHistory === true, clearForward: true },
    );
  }

  async function runGoToDefinitionFromEditor(source: DefinitionNavigationSource): Promise<void> {
    traceRuntime("monaco", "go-to-definition-start", { source });
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    if (!model || !position) {
      return;
    }
    let fileId = "";
    try {
      fileId = getModelFileId(state, model);
    } catch {
      return;
    }
    try {
      const locations = await resolveDefinitionLocationsAtPosition(model, fileId, position, { source });
      await maybeNavigateToLocation(locations, { trackHistory: true });
    } catch (error) {
      console.warn("[shader-viewer-v2] go-to-definition failed", { source, fileId, error });
    }
  }

  return {
    collectStrictDefinitionSeedFileIds,
    resolveStrictNavigationAccuracy,
    resolveDefinitionLocationsAtPosition,
    resolveReferenceLocationsAtPosition,
    maybeNavigateToLocation,
    runGoToDefinitionFromEditor,
  };
}

import type {
  LSAnyRequest,
  LSInteractiveAccuracyHint,
  LSCancelRequest,
  LSErrorResponse,
  LSMapResponse,
  LSMethod,
  LSNotification,
  LSPosition,
  LSRequestMap,
  LSResponse,
} from "../ls/protocol";
import { setRuntimeTraceEnabled, traceRuntime } from "../runtime-trace";
import type {
  ViewerV2AnalysisContextOverlay,
  ViewerV2CompletionItem,
  ViewerV2Hover,
  ViewerV2InteractiveMeta,
  ViewerV2Location,
  ViewerV2OutlineItem,
  ViewerV2SemanticTokens,
  ViewerV2SignatureHelp,
} from "../types";
import { buildMacroControlCatalog } from "./macro-control-catalog";
import type { DiagnosticsController } from "./diagnostics-controller";
import type { DocumentStoreController } from "./document-store-controller";
import { IndexStore } from "./index-store";
import { provideCompletions } from "./providers/completion";
import { provideDefinitions } from "./providers/definition";
import { provideDocumentSymbols } from "./providers/document-symbols";
import { provideHover } from "./providers/hover";
import { mapEmbeddedToHost, mapHostToEmbedded } from "./providers/mapping";
import { provideReferences } from "./providers/references";
import { provideSemanticTokens } from "./providers/semantic-tokens";
import { provideSignatureHelp } from "./providers/signature";
import { createRequestControl, isRequestCancelledError, type RequestControl } from "./request-control";

type InteractiveProviderOptions = {
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
  bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
};

type InteractiveProviderDeps = {
  provideCompletions: (
    store: IndexStore,
    fileId: string,
    position: LSPosition,
    control?: RequestControl,
    options?: InteractiveProviderOptions,
  ) => Promise<ViewerV2CompletionItem[]>;
  provideHover: (
    store: IndexStore,
    fileId: string,
    position: LSPosition,
    control?: RequestControl,
    options?: InteractiveProviderOptions,
  ) => Promise<ViewerV2Hover | null>;
  provideDefinitions: (
    store: IndexStore,
    fileId: string,
    position: LSPosition,
    control?: RequestControl,
    options?: InteractiveProviderOptions,
  ) => Promise<ViewerV2Location[]>;
  provideReferences: (
    store: IndexStore,
    fileId: string,
    position: LSPosition,
    control?: RequestControl,
    options?: InteractiveProviderOptions,
  ) => Promise<ViewerV2Location[]>;
  provideSignatureHelp: (
    store: IndexStore,
    fileId: string,
    position: LSPosition,
    control?: RequestControl,
    options?: InteractiveProviderOptions,
  ) => Promise<ViewerV2SignatureHelp | null>;
  provideDocumentSymbols: (
    store: IndexStore,
    fileId: string,
  ) => ViewerV2OutlineItem[];
  provideSemanticTokens: (
    store: IndexStore,
    fileId: string,
    control?: RequestControl,
  ) => Promise<ViewerV2SemanticTokens>;
  buildMacroControlCatalog: (
    store: IndexStore,
    fileId: string,
  ) => LSRequestMap["getMacroControlCatalog"]["result"];
  mapHostToEmbedded: (
    store: IndexStore,
    fileId: string,
    position: LSPosition,
  ) => LSMapResponse | null;
  mapEmbeddedToHost: (
    store: IndexStore,
    fileId: string,
    position: LSPosition,
  ) => LSMapResponse | null;
};

export type LsWorkerRouterDeps = {
  store: IndexStore;
  documents: DocumentStoreController;
  diagnostics: DiagnosticsController;
  postMessage: (message: LSResponse | LSErrorResponse | LSNotification) => void;
  providers?: Partial<InteractiveProviderDeps>;
};

export type LsWorkerRouter = {
  handleRequest: (message: LSAnyRequest) => Promise<void>;
  cancelRequest: (message: LSCancelRequest) => void;
  handleWorkerMessage: (message: LSAnyRequest | LSCancelRequest) => void;
};

export function createLsWorkerRouter(
  deps: LsWorkerRouterDeps,
): LsWorkerRouter {
  const activeRequests = new Map<number, { canceled: boolean }>();
  const providers: InteractiveProviderDeps = {
    provideCompletions,
    provideHover,
    provideDefinitions,
    provideReferences,
    provideSignatureHelp,
    provideDocumentSymbols,
    provideSemanticTokens,
    buildMacroControlCatalog,
    mapHostToEmbedded,
    mapEmbeddedToHost,
    ...deps.providers,
  };

  function resolveInteractiveMeta(
    payload: { interactiveAccuracy?: { analysisRoute?: unknown; isFallback?: unknown; fallbackReason?: unknown } | null },
  ): ViewerV2InteractiveMeta {
    const meta = payload.interactiveAccuracy || null;
    if (!meta) {
      return {
        analysisRoute: "fast",
        isFallback: false,
      };
    }
    return meta.isFallback
      ? {
          analysisRoute: meta.analysisRoute === "precise" ? "precise" : "fast",
          isFallback: true,
          fallbackReason: meta.fallbackReason === "cancelled" || meta.fallbackReason === "not-ready" || meta.fallbackReason === "error"
            ? meta.fallbackReason
            : undefined,
        }
      : {
          analysisRoute: meta.analysisRoute === "precise" ? "precise" : "fast",
          isFallback: false,
        };
  }

  function resolveInteractiveProviderOptions(
    payload: { interactiveAccuracy?: LSInteractiveAccuracyHint | null },
  ): InteractiveProviderOptions {
    return {
      analysisOverlay: payload.interactiveAccuracy?.analysisOverlay || null,
      bridgeSafetyMode: payload.interactiveAccuracy?.bridgeSafetyMode === "safe-under-bridge-ambiguity"
        ? "safe-under-bridge-ambiguity"
        : null,
    };
  }

  function respondOk<M extends LSMethod>(id: number, result: LSResponse<M>["result"]): void {
    if (activeRequests.get(id)?.canceled) {
      return;
    }
    const message: LSResponse<M> = {
      id,
      ok: true,
      result,
    };
    deps.postMessage(message);
  }

  function respondError(id: number, error: unknown): void {
    if (activeRequests.get(id)?.canceled || isRequestCancelledError(error)) {
      return;
    }
    const message: LSErrorResponse = {
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
    deps.postMessage(message);
  }

  async function handleInteractiveRequest<M extends LSMethod>(
    message: Extract<LSAnyRequest, { method: M }>,
    run: (control: RequestControl) => Promise<LSResponse<M>["result"]>,
  ): Promise<void> {
    const traceableMethod = message.method === "getHover" || message.method === "getDefinitions";
    const payload = message.payload as {
      fileId?: unknown;
      position?: unknown;
      documentSnapshot?: { version?: unknown; source?: unknown } | null;
      interactiveAccuracy?: {
        analysisOverlay?: { extraReachableFileIds?: unknown[]; extraMacros?: unknown[] } | null;
        bridgeSafetyMode?: unknown;
      } | null;
    };
    const startTime = performance.now();
    activeRequests.set(message.id, { canceled: false });
    const control = createRequestControl(message.id, () => activeRequests.get(message.id)?.canceled === true);
    try {
      if (traceableMethod) {
        traceRuntime("ls-worker", "interactive-request-start", {
          id: message.id,
          method: message.method,
          fileId: payload.fileId ?? null,
          position: payload.position ?? null,
          documentVersion: payload.documentSnapshot?.version ?? null,
          documentSourceLength: String(payload.documentSnapshot?.source || "").length || null,
          overlayReachableCount: Array.isArray(payload.interactiveAccuracy?.analysisOverlay?.extraReachableFileIds)
            ? payload.interactiveAccuracy?.analysisOverlay?.extraReachableFileIds?.length || 0
            : 0,
          overlayMacroCount: Array.isArray(payload.interactiveAccuracy?.analysisOverlay?.extraMacros)
            ? payload.interactiveAccuracy?.analysisOverlay?.extraMacros?.length || 0
            : 0,
          bridgeSafetyMode: payload.interactiveAccuracy?.bridgeSafetyMode === "safe-under-bridge-ambiguity"
            ? "safe-under-bridge-ambiguity"
            : null,
        });
      }
      if ("documentSnapshot" in message.payload) {
        const snapshotStart = performance.now();
        await deps.documents.materializeDocumentSnapshot(
          String((message.payload as { fileId?: unknown }).fileId || ""),
          (message.payload as { documentSnapshot?: LSRequestMap["getHover"]["payload"]["documentSnapshot"] }).documentSnapshot || null,
        );
        if (traceableMethod) {
          traceRuntime("ls-worker", "interactive-request-phase", {
            id: message.id,
            method: message.method,
            phase: "materialize-document-snapshot",
            elapsedMs: Math.round((performance.now() - snapshotStart) * 100) / 100,
          });
        }
      }
      const runStart = performance.now();
      const result = await run(control);
      if (traceableMethod) {
        traceRuntime("ls-worker", "interactive-request-complete", {
          id: message.id,
          method: message.method,
          fileId: payload.fileId ?? null,
          providerElapsedMs: Math.round((performance.now() - runStart) * 100) / 100,
          totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
          hasHover: message.method === "getHover"
            ? !!(result as { hover?: unknown }).hover
            : undefined,
          locationCount: message.method === "getDefinitions"
            ? (Array.isArray((result as { locations?: unknown[] }).locations)
              ? (result as { locations?: unknown[] }).locations?.length || 0
              : 0)
            : undefined,
        });
      }
      respondOk(message.id, result);
    } catch (error) {
      if (isRequestCancelledError(error)) {
        return;
      }
      if (traceableMethod) {
        traceRuntime("ls-worker", "interactive-request-error", {
          id: message.id,
          method: message.method,
          fileId: payload.fileId ?? null,
          totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
          error,
        });
      }
      respondError(message.id, error);
    } finally {
      activeRequests.delete(message.id);
    }
  }

  function cancelRequest(message: LSCancelRequest): void {
    const request = activeRequests.get(message.requestId);
    if (!request) {
      return;
    }
    request.canceled = true;
  }

  async function handleRequest(message: LSAnyRequest): Promise<void> {
    try {
      switch (message.method) {
        case "configureProject": {
          deps.store.configure(message.payload);
          const reparsedFileIds = await deps.documents.reparseAllOpenDocuments({ analysisMode: "fast" });
          deps.diagnostics.handleProjectReparse(reparsedFileIds);
          respondOk(message.id, { ok: true });
          return;
        }
        case "setIncludeGraph": {
          deps.store.setIncludeGraph(message.payload.includeGraph);
          const reparsedFileIds = await deps.documents.reparseAllOpenDocuments({ analysisMode: "fast" });
          deps.diagnostics.handleProjectReparse(reparsedFileIds);
          respondOk(message.id, { ok: true });
          return;
        }
        case "setPreprocessSnapshotCacheDebugMode": {
          deps.documents.setPreprocessSnapshotCacheDebugMode({
            verifyPersistedPreciseSnapshots: !!message.payload.verifyPersistedPreciseSnapshots,
            disablePersistedPreciseSnapshots: !!message.payload.disablePersistedPreciseSnapshots,
          });
          respondOk(message.id, { ok: true });
          return;
        }
        case "setRuntimeTraceEnabled": {
          setRuntimeTraceEnabled(!!message.payload.enabled);
          respondOk(message.id, { ok: true });
          return;
        }
        case "clearHighlightAnalysisCaches": {
          await deps.documents.clearHighlightAnalysisCaches({
            clearPersistedSnapshots: message.payload.clearPersistedSnapshots !== false,
          });
          respondOk(message.id, { ok: true });
          return;
        }
        case "setExternalMacros": {
          const changed = deps.store.setExternalMacros(message.payload.enabledMacros);
          if (changed) {
            const openFileIds = await deps.documents.reparseAllOpenDocuments({ analysisMode: "fast" });
            deps.diagnostics.handleProjectReparse(openFileIds);
          }
          respondOk(message.id, { ok: true });
          return;
        }
        case "setHighlightAnalysisMode": {
          const changed = deps.documents.setHighlightAnalysisMode(!!message.payload.preciseBranchTracking);
          if (changed) {
            const openFileIds = await deps.documents.reparseAllOpenDocuments({ analysisMode: "fast" });
            deps.diagnostics.handleProjectReparse(openFileIds);
          }
          respondOk(message.id, { ok: true });
          return;
        }
        case "openDocument": {
          const result = await deps.documents.upsertDocument(message.payload);
          if (!result.ignored) {
            deps.diagnostics.handleDocumentReparsed(result.fileId, result.reparsedDependentFileIds);
          }
          respondOk(message.id, { ok: true });
          return;
        }
        case "updateDocument": {
          const result = await deps.documents.upsertDocument(message.payload);
          if (!result.ignored) {
            deps.diagnostics.handleDocumentReparsed(result.fileId, result.reparsedDependentFileIds);
          }
          respondOk(message.id, { ok: true });
          return;
        }
        case "closeDocument": {
          deps.documents.closeDocument(message.payload.fileId);
          deps.diagnostics.handleDocumentClosed(message.payload.fileId);
          respondOk(message.id, { ok: true });
          return;
        }
        case "primeDocumentSourceCache": {
          // Interactive worker has no separate raw-source cache; keep the protocol surface aligned.
          respondOk(message.id, { ok: true });
          return;
        }
        case "applyPrecisePreprocessSnapshot": {
          const startedAt = performance.now();
          const result = await deps.documents.applyPrecisePreprocessSnapshot(message.payload);
          if (result.applied && message.payload.applyMode !== "silent") {
            deps.diagnostics.handleDocumentReparsed(result.fileId);
          }
          traceRuntime("ls-worker", "apply-precise-preprocess-snapshot-complete", {
            fileId: result.fileId,
            applied: result.applied,
            applyMode: message.payload.applyMode || "full",
            diagnosticsPublished: result.applied && message.payload.applyMode !== "silent",
            totalElapsedMs: Math.round((performance.now() - startedAt) * 100) / 100,
          });
          respondOk(message.id, { ok: true, applied: result.applied });
          return;
        }
        case "refreshDocumentAnalysis": {
          const result = await deps.documents.refreshDocumentAnalysis(message.payload.fileId, message.payload.progressToken);
          if (!result.missing) {
            deps.diagnostics.handleDocumentReparsed(result.fileId);
          }
          respondOk(message.id, { ok: true });
          return;
        }
        case "getCompletions": {
          const payload = message.payload;
          await handleInteractiveRequest(message, async (control) => ({
            items: await providers.provideCompletions(
              deps.store,
              payload.fileId,
              payload.position,
              control,
              resolveInteractiveProviderOptions(payload),
            ),
            meta: resolveInteractiveMeta(payload),
          }));
          return;
        }
        case "getHover": {
          const payload = message.payload;
          await handleInteractiveRequest(message, async (control) => ({
            hover: await providers.provideHover(
              deps.store,
              payload.fileId,
              payload.position,
              control,
              resolveInteractiveProviderOptions(payload),
            ),
            meta: resolveInteractiveMeta(payload),
          }));
          return;
        }
        case "getDefinitions": {
          const payload = message.payload;
          await handleInteractiveRequest(message, async (control) => ({
            locations: await providers.provideDefinitions(
              deps.store,
              payload.fileId,
              payload.position,
              control,
              resolveInteractiveProviderOptions(payload),
            ),
            meta: resolveInteractiveMeta(payload),
          }));
          return;
        }
        case "getReferences": {
          const payload = message.payload;
          await handleInteractiveRequest(message, async (control) => ({
            locations: await providers.provideReferences(
              deps.store,
              payload.fileId,
              payload.position,
              control,
              resolveInteractiveProviderOptions(payload),
            ),
            meta: resolveInteractiveMeta(payload),
          }));
          return;
        }
        case "getSignatureHelp": {
          const payload = message.payload;
          await handleInteractiveRequest(message, async (control) => ({
            help: await providers.provideSignatureHelp(
              deps.store,
              payload.fileId,
              payload.position,
              control,
              resolveInteractiveProviderOptions(payload),
            ),
            meta: resolveInteractiveMeta(payload),
          }));
          return;
        }
        case "getDocumentSymbols": {
          respondOk(message.id, providers.provideDocumentSymbols(deps.store, message.payload.fileId));
          return;
        }
        case "getDiagnostics": {
          respondOk(message.id, deps.diagnostics.getDiagnosticsSnapshot(message.payload.fileId));
          return;
        }
        case "getInactiveBranchRanges": {
          respondOk(message.id, deps.diagnostics.collectInactiveBranchRanges(message.payload.fileId));
          return;
        }
        case "getSemanticTokens": {
          const payload = message.payload;
          await handleInteractiveRequest(message, (control) => providers.provideSemanticTokens(deps.store, payload.fileId, control));
          return;
        }
        case "getMacroControlCatalog": {
          respondOk(message.id, providers.buildMacroControlCatalog(deps.store, message.payload.fileId));
          return;
        }
        case "mapHostToEmbedded": {
          respondOk(message.id, providers.mapHostToEmbedded(deps.store, message.payload.fileId, message.payload.position));
          return;
        }
        case "mapEmbeddedToHost": {
          respondOk(message.id, providers.mapEmbeddedToHost(deps.store, message.payload.fileId, message.payload.position));
          return;
        }
        default: {
          const unknownMethod = (message as { method?: unknown }).method;
          respondError(0, `Unknown method: ${String(unknownMethod || "unknown")}`);
          return;
        }
      }
    } catch (error) {
      respondError(message.id, error);
    }
  }

  function handleWorkerMessage(message: LSAnyRequest | LSCancelRequest): void {
    if ("type" in message && message.type === "cancelRequest") {
      cancelRequest(message);
      return;
    }
    void handleRequest(message as LSAnyRequest);
  }

  return {
    handleRequest,
    cancelRequest,
    handleWorkerMessage,
  };
}
